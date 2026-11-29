import mongoose from "mongoose";
import Project from "../../models/Project.js";
import Blog from "../../models/Blog.js";
import JourneyEntry from "../../models/JourneyEntry.js";
import SiteContent from "../../models/SiteContent.js";

const CACHE_TTL_MS = 60 * 1000;
let cachedSnapshot = { expiresAt: 0, data: null };

const CASUAL_ONLY_RE =
  /^(hi+|hello+|hey+|hlo+|yo+|hola|namaste|good\s*(morning|afternoon|evening|night)|how\s+are\s+you(\s+doing)?|what'?s\s+up|sup|thanks?|thank\s+you|bye|goodbye|ok+|okay)$/i;

const fetchLiveSnapshot = async () => {
  if (mongoose.connection.readyState !== 1) return null;

  const now = Date.now();
  if (cachedSnapshot.data && cachedSnapshot.expiresAt > now) {
    return cachedSnapshot.data;
  }

  const [projects, blogs, journeys, siteDoc] = await Promise.all([
    Project.find({ isPublished: { $ne: false } })
      .select("title slug tagline status category techStack githubUrl liveDemoUrl apkUrl")
      .sort({ order: 1, createdAt: -1 })
      .limit(25)
      .maxTimeMS(800)
      .lean(),
    Blog.find({ isPublished: { $ne: false } })
      .select("title slug category readTime source url")
      .sort({ publishedAt: -1 })
      .limit(15)
      .maxTimeMS(800)
      .lean(),
    JourneyEntry.find({})
      .select("title organization year category mode")
      .sort({ year: -1, createdAt: -1 })
      .limit(25)
      .maxTimeMS(800)
      .lean(),
    SiteContent.findOne({ key: "main" })
      .select("sections.profile sections.metrics sections.services")
      .maxTimeMS(800)
      .lean(),
  ]);

  const data = { projects, blogs, journeys, siteSections: siteDoc?.sections || null };
  cachedSnapshot = { expiresAt: now + CACHE_TTL_MS, data };
  return data;
};

/**
 * Returns live Admin CMS records stored in MongoDB (safe no-op if DB is offline).
 */
export const getLivePortfolioContext = async (userMessage) => {
  const msg = String(userMessage || "").trim();
  if (!msg || CASUAL_ONLY_RE.test(msg)) return "";

  try {
    const snapshot = await fetchLiveSnapshot();
    if (!snapshot) return "";

    const parts = [];
    const lower = msg.toLowerCase();

    if (
      snapshot.projects?.length > 0 &&
      (/project|app|clone|whatsapp|vistagram|kanoon|smart|intube|snapurl|built|work|github|all|portfolio/.test(
        lower
      ) ||
        lower.length < 40)
    ) {
      const lines = snapshot.projects.map((p) => {
        const links = [
          p.liveDemoUrl ? `Live: ${p.liveDemoUrl}` : null,
          p.githubUrl ? `GitHub: ${p.githubUrl}` : null,
          p.apkUrl ? `APK: ${p.apkUrl}` : null,
        ]
          .filter(Boolean)
          .join(" | ");
        const stack = Array.isArray(p.techStack) && p.techStack.length ? ` [${p.techStack.join(", ")}]` : "";
        return `- **${p.title}** (${p.status || p.category})${stack}: ${p.tagline || ""}${links ? ` (${links})` : ""}`;
      });
      parts.push(`### Live Database Projects (${lines.length})\n${lines.join("\n")}`);
    }

    if (snapshot.blogs?.length > 0 && /blog|article|post|write|writing/.test(lower)) {
      const lines = snapshot.blogs.map(
        (b) => `- **${b.title}** (${b.category}, ${b.readTime})${b.url ? ` — ${b.url}` : ""}`
      );
      parts.push(`### Live Database Blogs (${lines.length})\n${lines.join("\n")}`);
    }

    if (snapshot.journeys?.length > 0 && /journey|hackathon|cert|intern|workshop|timeline|event/.test(lower)) {
      const lines = snapshot.journeys.map(
        (j) => `- **${j.title}** — ${j.organization} (${j.year}, ${j.category})`
      );
      parts.push(`### Live Database Journey (${lines.length})\n${lines.join("\n")}`);
    }

    return parts.join("\n\n");
  } catch (err) {
    console.warn("[LiveContextService] Skipping DB context:", err.message);
    return "";
  }
};
