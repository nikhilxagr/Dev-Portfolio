/* global process */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BLOG_LINKS, SIGNATURE_PROJECTS } from "../src/constants/siteData.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const distDir = path.resolve(__dirname, "../dist");
const siteUrlRaw =
  process.env.SITE_URL ||
  process.env.VITE_SITE_URL ||
  "https://nikhilxagr.vercel.app";
const SITE_URL = siteUrlRaw.replace(/\/+$/, "");
const SITE_NAME = "Nikhil Agrahari";
const DEFAULT_IMAGE = `${SITE_URL}/images/og-preview-card.png`;

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const toAbsoluteImage = (imgPath = "") => {
  if (!imgPath) return DEFAULT_IMAGE;
  if (/^https?:\/\//i.test(imgPath)) return imgPath;
  return `${SITE_URL}${imgPath.startsWith("/") ? imgPath : `/${imgPath}`}`;
};

const ROUTE_META = [
  {
    route: "/about",
    title: "About | Nikhil Agrahari",
    description:
      "About Nikhil Agrahari — 3rd-year BCA student at BBDU Lucknow, Full-Stack Developer & SOC Analyst specializing in MERN web applications and application security.",
    image: DEFAULT_IMAGE,
    imageAlt: "About Nikhil Agrahari — Full-Stack Developer & SOC Analyst",
  },
  {
    route: "/skills",
    title: "Skills | Nikhil Agrahari",
    description:
      "Core technical skills of Nikhil Agrahari across React, Node.js, Express, MongoDB, Python, OWASP Top 10 security, and SOC analyst tooling.",
    image: DEFAULT_IMAGE,
    imageAlt: "Nikhil Agrahari — Technical Skills & Applied Projects",
  },
  {
    route: "/projects",
    title: "Projects | Nikhil Agrahari",
    description:
      "Full-stack web, Python, and AI projects built by Nikhil Agrahari including WhatsApp Clone, VISTAGRAM, Kanoon-Mate, Smart LMS, SmartMess, and InTube.",
    image: DEFAULT_IMAGE,
    imageAlt: "Projects by Nikhil Agrahari",
  },
  {
    route: "/journey",
    title: "Professional Journey | Nikhil Agrahari",
    description:
      "Timeline of Nikhil Agrahari's internships, hackathons, workshops, certifications, open-source contributions, and software engineering milestones.",
    image: DEFAULT_IMAGE,
    imageAlt: "Professional Journey — Nikhil Agrahari",
  },
  {
    route: "/experiments",
    title: "Experiments & Security Labs | Nikhil Agrahari",
    description:
      "Interactive developer security labs, Dev Terminal CLI sandbox, DSA visualizers, system design breakdowns, and testing methodology by Nikhil Agrahari.",
    image: DEFAULT_IMAGE,
    imageAlt: "Experiments & Security Labs — Nikhil Agrahari",
  },
  {
    route: "/security",
    canonicalRoute: "/experiments/security-labs",
    title: "Security Engineering Practicals & Labs | Nikhil Agrahari",
    description:
      "Security engineering practicals by Nikhil Agrahari, including OWASP vulnerability labs, tooling notes, and defensive testing workflows.",
    image: DEFAULT_IMAGE,
    imageAlt: "Security Labs — Nikhil Agrahari",
  },
  {
    route: "/experiments/security-labs",
    title: "Security Engineering Practicals & Labs | Nikhil Agrahari",
    description:
      "Security engineering practicals by Nikhil Agrahari, including OWASP vulnerability labs, tooling notes, and defensive testing workflows.",
    image: DEFAULT_IMAGE,
    imageAlt: "Security Labs — Nikhil Agrahari",
  },
  {
    route: "/terminal",
    canonicalRoute: "/experiments/terminal",
    title: "Dev Terminal | Interactive CLI | Nikhil Agrahari",
    description:
      "Interactive developer terminal and security CLI for exploring Nikhil Agrahari's projects, stack, writing, and milestones.",
    image: DEFAULT_IMAGE,
    imageAlt: "Dev Terminal CLI — Nikhil Agrahari",
  },
  {
    route: "/experiments/terminal",
    title: "Dev Terminal | Interactive CLI | Nikhil Agrahari",
    description:
      "Interactive developer terminal and security CLI for exploring Nikhil Agrahari's projects, stack, writing, and milestones.",
    image: DEFAULT_IMAGE,
    imageAlt: "Dev Terminal CLI — Nikhil Agrahari",
  },
  {
    route: "/dsa-lab",
    canonicalRoute: "/experiments/dsa",
    title: "Data Structure & Algorithm Lab | Nikhil Agrahari",
    description:
      "Interactive data structure and algorithm visualizers including sorting, Dijkstra, BFS, DFS, AVL trees, dynamic programming, backtracking, and LRU cache.",
    image: DEFAULT_IMAGE,
    imageAlt: "DSA Lab Visualizers — Nikhil Agrahari",
  },
  {
    route: "/experiments/dsa",
    title: "Data Structure & Algorithm Lab | Nikhil Agrahari",
    description:
      "Interactive data structure and algorithm visualizers including sorting, Dijkstra, BFS, DFS, AVL trees, dynamic programming, backtracking, and LRU cache.",
    image: DEFAULT_IMAGE,
    imageAlt: "DSA Lab Visualizers — Nikhil Agrahari",
  },
  {
    route: "/cyber-tools",
    canonicalRoute: "/experiments/tools",
    title: "Cyber Security Tools & Diagnostics | Nikhil Agrahari",
    description:
      "Interactive cyber security utilities including breach checking, password entropy calculation, and HTTP security header analysis by Nikhil Agrahari.",
    image: DEFAULT_IMAGE,
    imageAlt: "Cyber Security Tools — Nikhil Agrahari",
  },
  {
    route: "/experiments/tools",
    title: "Cyber Security Tools & Diagnostics | Nikhil Agrahari",
    description:
      "Interactive cyber security utilities including breach checking, password entropy calculation, and HTTP security header analysis by Nikhil Agrahari.",
    image: DEFAULT_IMAGE,
    imageAlt: "Cyber Security Tools — Nikhil Agrahari",
  },
  {
    route: "/methodology",
    canonicalRoute: "/experiments/methodology",
    title: "Security & Testing Methodology | Nikhil Agrahari",
    description:
      "Engineering methodology covering OWASP Top 10 auditing, responsible disclosure ethics, local sandboxing, and defensive hardening.",
    image: DEFAULT_IMAGE,
    imageAlt: "Security & Testing Methodology — Nikhil Agrahari",
  },
  {
    route: "/experiments/methodology",
    title: "Security & Testing Methodology | Nikhil Agrahari",
    description:
      "Engineering methodology covering OWASP Top 10 auditing, responsible disclosure ethics, local sandboxing, and defensive hardening.",
    image: DEFAULT_IMAGE,
    imageAlt: "Security & Testing Methodology — Nikhil Agrahari",
  },
  {
    route: "/system-design",
    canonicalRoute: "/experiments/system-design",
    title: "System Design Analysis & Architecture Notes | Nikhil Agrahari",
    description:
      "Architectural breakdowns of distributed backends including Uber Ride-Sharing Dispatch and URL Shortener designs by Nikhil Agrahari.",
    image: `${SITE_URL}/images/system-design/uber-hld-services.webp`,
    imageAlt: "System Design Architecture Notes — Nikhil Agrahari",
  },
  {
    route: "/experiments/system-design",
    title: "System Design Analysis & Architecture Notes | Nikhil Agrahari",
    description:
      "Architectural breakdowns of distributed backends including Uber Ride-Sharing Dispatch and URL Shortener designs by Nikhil Agrahari.",
    image: `${SITE_URL}/images/system-design/uber-hld-services.webp`,
    imageAlt: "System Design Architecture Notes — Nikhil Agrahari",
  },
  {
    route: "/blog",
    title: "Engineering Docs | Technical Notes & System Design | Nikhil Agrahari",
    description:
      "Engineering documentation and technical notes by Nikhil Agrahari covering Uber & URL Shortener system design, distributed backends, cybersecurity, and web engineering.",
    image: DEFAULT_IMAGE,
    imageAlt: "Engineering Docs & Technical Notes — Nikhil Agrahari",
  },
  {
    route: "/how-i-build",
    title: "How I Build | Software Engineering Workflow | Nikhil Agrahari",
    description:
      "Architectural overview showing the end-to-end SDLC workflow, tech stack hierarchy, and system design behind Nikhil Agrahari's engineering builds.",
    image: DEFAULT_IMAGE,
    imageAlt: "How I Build — Nikhil Agrahari",
  },
  {
    route: "/services",
    title: "Services | Nikhil Agrahari",
    description:
      "Freelance frontend, backend, and full-stack MERN web development services by Nikhil Agrahari with transparent pricing and turnaround.",
    image: DEFAULT_IMAGE,
    imageAlt: "Development Services — Nikhil Agrahari",
  },
  {
    route: "/support",
    title: "Support Open-Source Work | Nikhil Agrahari",
    description:
      "Support Nikhil Agrahari's open-source projects and developer tools with Cashfree INR or PayPal USD contributions.",
    image: DEFAULT_IMAGE,
    imageAlt: "Support Open-Source Work — Nikhil Agrahari",
  },
  {
    route: "/contact",
    title: "Contact | Nikhil Agrahari",
    description:
      "Contact Nikhil Agrahari for internships, full-stack software development, SOC analyst roles, or technical collaboration.",
    image: DEFAULT_IMAGE,
    imageAlt: "Contact Nikhil Agrahari — Full-Stack Developer & SOC Analyst",
  },
  {
    route: "/refund-policy",
    title: "Refund Policy | Nikhil Agrahari",
    description: "Refund policy for booked development services and project engagement milestones.",
    image: DEFAULT_IMAGE,
    imageAlt: "Refund Policy — Nikhil Agrahari",
  },
  {
    route: "/privacy-policy",
    title: "Privacy Policy | Nikhil Agrahari",
    description: "Privacy policy covering contact inquiries, user authentication, and payment receipt handling.",
    image: DEFAULT_IMAGE,
    imageAlt: "Privacy Policy — Nikhil Agrahari",
  },
  {
    route: "/terms-and-conditions",
    title: "Terms and Conditions | Nikhil Agrahari",
    description: "Terms and conditions for website usage, service scope, billing, and delivery commitments.",
    image: DEFAULT_IMAGE,
    imageAlt: "Terms and Conditions — Nikhil Agrahari",
  },
  {
    route: "/cancellation-policy",
    title: "Cancellation Policy | Nikhil Agrahari",
    description: "Cancellation policy for booked services, review workflow, and communication timeline.",
    image: DEFAULT_IMAGE,
    imageAlt: "Cancellation Policy — Nikhil Agrahari",
  },
  {
    route: "/delivery-policy",
    title: "Delivery and Fulfillment | Nikhil Agrahari",
    description: "Delivery timelines, milestone handoff workflow, and digital fulfillment details.",
    image: DEFAULT_IMAGE,
    imageAlt: "Delivery and Fulfillment — Nikhil Agrahari",
  },
];

const buildDynamicRouteMeta = () => {
  const dynamicRoutes = [];

  for (const blog of BLOG_LINKS) {
    if (!blog?.slug) continue;
    dynamicRoutes.push({
      route: `/blog/${blog.slug}`,
      title: blog.title.includes(SITE_NAME) ? blog.title : `${blog.title} | ${SITE_NAME}`,
      description: blog.excerpt || blog.subtitle || blog.content || "",
      image: toAbsoluteImage(blog.imageUrl),
      imageAlt: `${blog.title} — ${SITE_NAME}`,
      type: "article",
    });
  }

  for (const slug of ["uber-system-design", "url-shortener"]) {
    const blog = BLOG_LINKS.find((b) => b.slug === slug);
    if (!blog) continue;
    dynamicRoutes.push({
      route: `/experiments/system-design/${slug}`,
      canonicalRoute: `/blog/${slug}`,
      title: `${blog.title} | ${SITE_NAME}`,
      description: blog.excerpt || blog.subtitle || blog.content || "",
      image: toAbsoluteImage(blog.imageUrl),
      imageAlt: `${blog.title} — ${SITE_NAME}`,
      type: "article",
    });
  }

  for (const project of SIGNATURE_PROJECTS) {
    if (!project?.slug) continue;
    dynamicRoutes.push({
      route: `/projects/${project.slug}`,
      title: `${project.title} — Case Study | ${SITE_NAME}`,
      description:
        project.description ||
        project.solutionSummary ||
        project.tagline ||
        `Architecture and implementation notes for ${project.title} by ${SITE_NAME}.`,
      image: toAbsoluteImage(project.imageUrl),
      imageAlt: `${project.title} — ${SITE_NAME}`,
      type: "article",
    });
  }

  return dynamicRoutes;
};

const replaceMetaTag = (html, attrType, attrName, content) => {
  const safeContent = escapeHtml(content);
  const regex = new RegExp(
    `(<meta\\s+${attrType}=["']${attrName}["']\\s+content=["'])[^"']*(["'][^>]*>)`,
    "i",
  );
  if (regex.test(html)) {
    return html.replace(regex, `$1${safeContent}$2`);
  }
  const reverseRegex = new RegExp(
    `(<meta\\s+content=["'])[^"']*(["']\\s+${attrType}=["']${attrName}["'][^>]*>)`,
    "i",
  );
  if (reverseRegex.test(html)) {
    return html.replace(reverseRegex, `$1${safeContent}$2`);
  }
  return html;
};

const renderRouteHtml = (baseHtml, entry) => {
  const canonicalUrl = `${SITE_URL}${entry.canonicalRoute || entry.route}`;
  const pageUrl = `${SITE_URL}${entry.route}`;
  const ogType = entry.type || "website";
  let html = baseHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(entry.title)}</title>`);
  html = html.replace(
    /<link\s+rel=["']canonical["']\s+href=["'][^"']*["']\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
  );

  html = replaceMetaTag(html, "name", "description", entry.description);
  html = replaceMetaTag(html, "property", "og:type", ogType);
  html = replaceMetaTag(html, "property", "og:site_name", SITE_NAME);
  html = replaceMetaTag(html, "property", "og:title", entry.title);
  html = replaceMetaTag(html, "property", "og:description", entry.description);
  html = replaceMetaTag(html, "property", "og:url", canonicalUrl);
  html = replaceMetaTag(html, "property", "og:image", entry.image);
  html = replaceMetaTag(html, "property", "og:image:secure_url", entry.image);
  html = replaceMetaTag(html, "property", "og:image:alt", entry.imageAlt);

  html = replaceMetaTag(html, "name", "twitter:url", pageUrl);
  html = replaceMetaTag(html, "name", "twitter:title", entry.title);
  html = replaceMetaTag(html, "name", "twitter:description", entry.description);
  html = replaceMetaTag(html, "name", "twitter:image", entry.image);
  html = replaceMetaTag(html, "name", "twitter:image:src", entry.image);
  html = replaceMetaTag(html, "name", "twitter:image:alt", entry.imageAlt);

  return html;
};

const run = async () => {
  const baseIndexPath = path.resolve(distDir, "index.html");
  const baseHtml = await readFile(baseIndexPath, "utf8");
  const entries = [...ROUTE_META, ...buildDynamicRouteMeta()];

  let count = 0;
  for (const entry of entries) {
    const relRoute = entry.route.replace(/^\/+/, "").replace(/\/+$/, "");
    if (!relRoute) continue;

    const targetPath = path.resolve(distDir, `${relRoute}.html`);
    await mkdir(path.dirname(targetPath), { recursive: true });
    await writeFile(targetPath, renderRouteHtml(baseHtml, entry), "utf8");
    count += 1;
  }

  console.log(`[seo] Generated ${count} static per-route HTML files in dist/.`);
};

run().catch((err) => {
  console.error("[seo] Failed to generate per-route HTML:", err);
  process.exit(1);
});
