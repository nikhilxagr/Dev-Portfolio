import { SIGNATURE_PROJECTS } from "../data/projectsData.js";
import { BLOG_POSTS } from "../data/blogsData.js";

const norm = (value = "") =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

const EXTRA_PORTFOLIO_BUILDS = [
  {
    id: "build-dev-portfolio",
    title: "Developer Portfolio & Nikhil AI",
    subtitle: "MERN portfolio with Cashfree payments, Admin CMS & Nikhil AI",
    to: "/about",
    imageUrl: "/images/og-preview-card.png",
    badge: "Live",
    tags: [
      "JavaScript",
      "React.js",
      "Tailwind CSS",
      "Framer Motion",
      "Node.js",
      "Express.js",
      "REST APIs",
      "JWT & OAuth",
      "Cashfree & Razorpay",
      "MongoDB",
      "Mongoose",
      "OWASP Top 10",
      "Gemini API",
      "LLM Workflows",
      "Prompt Engineering",
      "Vercel",
      "Render",
    ],
  },
  {
    id: "build-uber-arch",
    title: "Uber System Design Architecture",
    subtitle: "S2 geo-sharding, DISCO dispatch, Kafka & OSRM architecture note",
    to: "/blog/uber-system-design",
    imageUrl: "/images/system-design/uber-hld-services.webp",
    badge: "System Design",
    tags: ["Node.js", "Socket.IO", "Redis", "PostgreSQL", "SQL", "REST APIs"],
  },
  {
    id: "build-url-shortener-arch",
    title: "URL Shortener System Design",
    subtitle: "Base62 encoding, KGS & Redis LRU caching architecture note",
    to: "/blog/url-shortener",
    imageUrl: "/images/system-design/url-shortener-hld.webp",
    badge: "System Design",
    tags: ["Redis", "PostgreSQL", "SQL", "REST APIs"],
  },
  {
    id: "build-vaultguard",
    title: "VaultGuard",
    subtitle: "Password vault with Argon2, AES-256-GCM & Chrome MV3 autofill",
    href: "https://vault-gaurd-credential-manager.vercel.app/",
    monoTag: "SEC",
    badge: "GitHub",
    tags: [
      "JavaScript",
      "React.js",
      "Node.js",
      "Express.js",
      "MongoDB",
      "JWT & OAuth",
      "Argon2 & AES-256",
      "OWASP Top 10",
      "Burp Suite",
      "Vercel",
    ],
  },
  {
    id: "build-uber-clone",
    title: "Uber Clone (MERN)",
    subtitle: "Live ride tracking APIs with JWT auth & Socket.IO updates",
    href: "https://github.com/nikhilxagr/Uber-Clone-with-MERN",
    monoTag: "MERN",
    badge: "GitHub",
    tags: [
      "JavaScript",
      "React.js",
      "Node.js",
      "Express.js",
      "MongoDB",
      "Mongoose",
      "Socket.IO",
      "JWT & OAuth",
      "REST APIs",
    ],
  },
  {
    id: "build-kiranasaathi",
    title: "KiranaSaathi (MLH HackFest)",
    subtitle: "Offline-first store inventory assistant in React & TypeScript",
    href: "https://github.com/nikhilxagr/KiranaSaathi-GDG-HACKFEST-MLH",
    monoTag: "TS",
    badge: "GitHub",
    tags: [
      "TypeScript",
      "React.js",
      "Tailwind CSS",
      "Express.js",
      "Gemini API",
      "LLM Workflows",
      "Prompt Engineering",
    ],
  },
  {
    id: "build-skilltwin",
    title: "SkillTwin",
    subtitle: "Career skill benchmark tracker built in TypeScript & Next.js",
    href: "https://github.com/nikhilxagr/SkillTwin",
    monoTag: "NX",
    badge: "GitHub",
    tags: ["TypeScript", "Next.js", "React.js"],
  },
  {
    id: "build-expensehub",
    title: "ExpenseHub",
    subtitle: "Hostel & monthly budget analytics app in TypeScript",
    href: "https://github.com/nikhilxagr/ExpenseHub",
    monoTag: "TS",
    badge: "GitHub",
    tags: ["TypeScript"],
  },
  {
    id: "build-fullstack-lab",
    title: "Full-Stack TypeScript Workspace",
    subtitle: "Next.js, Postgres, auth & payments full-stack builds",
    href: "https://github.com/nikhilxagr/Full-Stack-Development",
    monoTag: "FS",
    badge: "GitHub",
    tags: [
      "TypeScript",
      "Next.js",
      "Node.js",
      "MongoDB",
      "PostgreSQL",
      "Supabase",
      "SQL",
      "JWT & OAuth",
      "Cashfree & Razorpay",
      "Gemini API",
    ],
  },
  {
    id: "build-abtalks",
    title: "ABTalks Challenge Platform",
    subtitle: "60-day developer coding challenge tracker in TypeScript",
    href: "https://github.com/nikhilxagr/ABTalks-Coding-Challenge-Platform",
    monoTag: "TS",
    badge: "GitHub",
    tags: ["TypeScript"],
  },
  {
    id: "build-typescript-journey",
    title: "TypeScript Journey Labs",
    subtitle: "Type safety, generics & backend design pattern notes",
    href: "https://github.com/nikhilxagr/typescript-journey",
    monoTag: "TS",
    badge: "GitHub",
    tags: ["TypeScript"],
  },
  {
    id: "build-codementor",
    title: "CodeMentor AI",
    subtitle: "DSA complexity & walkthrough assistant using Gemini API",
    href: "https://github.com/nikhilxagr/Code-Mentor-AI",
    monoTag: "AI",
    badge: "GitHub",
    tags: [
      "JavaScript",
      "React.js",
      "Node.js",
      "Gemini API",
      "LLM Workflows",
      "Prompt Engineering",
    ],
  },
  {
    id: "build-medlens",
    title: "MedLens (RxLens)",
    subtitle: "Python & Gemma 4 OCR medicine search prototype (MLH)",
    href: "https://rxlens-glcb2gjndmdkzmrhsnczma.streamlit.app/",
    monoTag: "PY",
    badge: "Live",
    tags: ["Python", "Gemini API", "LLM Workflows", "Prompt Engineering"],
  },
  {
    id: "build-leetcode-log",
    title: "LeetCode Practice Log",
    subtitle: "150+ algorithm & data structure solutions in Python",
    href: "https://github.com/nikhilxagr/Leetcode-practice-log",
    monoTag: "PY",
    badge: "GitHub",
    tags: ["Python"],
  },
  {
    id: "build-gfg-160",
    title: "GFG 160 DSA Problems",
    subtitle: "Systematic DSA problem implementations in Python",
    href: "https://github.com/nikhilxagr/GFG-160-DSA-Problems",
    monoTag: "PY",
    badge: "GitHub",
    tags: ["Python"],
  },
  {
    id: "build-dsa-python",
    title: "DSA With Python",
    subtitle: "Trees, graphs, dynamic programming & sorting in Python",
    href: "https://github.com/nikhilxagr/DSA-With-Python",
    monoTag: "PY",
    badge: "GitHub",
    tags: ["Python"],
  },
  {
    id: "build-tryhackme-labs",
    title: "TryHackMe Security Labs (Top 1%)",
    subtitle: "275+ offensive & defensive labs across OWASP, Burp & Nmap",
    href: "https://tryhackme.com/p/nikhilxagr",
    imageUrl:
      BLOG_POSTS.find((b) => b.slug === "learning-cybersecurity-web-development-and-ai-together")
        ?.imageUrl || "/images/blogs/artmet03.webp",
    badge: "Top 1%",
    tags: ["OWASP Top 10", "Burp Suite", "Nmap"],
  },
  {
    id: "build-security-notes",
    title: "AppSec & Network Defense Notes",
    subtitle: "Cybersecurity learning path with Nmap, Burp Suite & OWASP",
    to: "/blog/learning-cybersecurity-web-development-and-ai-together",
    imageUrl: "/images/blogs/artmet03.webp",
    badge: "Notes",
    tags: ["OWASP Top 10", "Burp Suite", "Nmap"],
  },
];

const SKILL_ALIASES = {
  javascript: ["javascript"],
  python: ["python"],
  typescript: ["typescript"],
  sql: ["sql", "mysql", "postgresql", "supabase"],
  reactjs: ["react", "react19", "reactjs"],
  nextjs: ["nextjs", "next"],
  tailwindcss: ["tailwindcss", "tailwind"],
  html5css3: ["html", "html5", "css", "css3"],
  framermotion: ["framermotion"],
  reduxtoolkit: ["reduxtoolkit"],
  nodejs: ["nodejs", "node"],
  expressjs: ["expressjs", "express", "express5"],
  restapis: ["restapi", "restapis"],
  jwtoauth: ["jwt", "oauth", "oauth20", "googleoauth20", "jwtoauth"],
  socketio: ["socketio"],
  cashfreerazorpay: ["razorpay", "cashfree", "cashfreerazorpay"],
  mongodb: ["mongodb", "mongodbatlas"],
  mongoose: ["mongoose"],
  redis: ["redis"],
  postgresql: ["postgresql", "postgres"],
  supabase: ["supabase"],
  owasptop10: ["owasp", "owasptop10"],
  burpsuite: ["burpsuite"],
  nmap: ["nmap"],
  argon2aes256: ["argon2", "aes256", "argon2aes256"],
  geminiapi: ["geminiapi", "googlegeminiapi", "aigemini", "gemini"],
  llmworkflows: ["llmworkflows", "geminiapi", "googlegeminiapi", "aigemini"],
  promptengineering: ["promptengineering", "geminiapi", "googlegeminiapi", "aigemini"],
  vercel: ["vercel"],
  render: ["render"],
  cloudinary: ["cloudinary"],
};

const CATALOG_PROJECT_EXTRA_TOKENS = {
  "whatsapp-fullstack-clone": ["JavaScript", "REST APIs", "Vercel"],
  vistagram: ["JavaScript", "REST APIs", "Vercel", "Render"],
  "kanoon-mate": ["JavaScript", "REST APIs", "LLM Workflows", "Prompt Engineering", "Vercel"],
  "smart-lms": ["JavaScript", "REST APIs", "LLM Workflows", "Prompt Engineering"],
  smartmess: ["JavaScript", "REST APIs"],
  intube: ["JavaScript", "Render"],
  snapurl: ["JavaScript", "REST APIs", "Mongoose", "Vercel"],
  "ai-powered-code-reviewer": ["JavaScript", "REST APIs", "Gemini API", "LLM Workflows", "Prompt Engineering"],
};

const PREFERRED_LEAD_BY_SKILL = {
  javascript: ["whatsapp-fullstack-clone", "vistagram"],
  typescript: ["build-kiranasaathi", "build-skilltwin"],
  python: ["upi-qrcode-generator", "tic-tac-toe"],
  sql: ["build-url-shortener-arch", "build-uber-arch"],
  reactjs: ["vistagram", "ai-powered-code-reviewer"],
  nextjs: ["build-skilltwin", "build-fullstack-lab"],
  tailwindcss: ["build-dev-portfolio", "vistagram"],
  nodejs: ["smart-lms", "whatsapp-fullstack-clone"],
  expressjs: ["snapurl", "smart-lms"],
  restapis: ["snapurl", "kanoon-mate"],
  socketio: ["whatsapp-fullstack-clone", "build-uber-arch"],
  mongodb: ["smart-lms", "vistagram"],
  redis: ["snapurl", "build-url-shortener-arch"],
  postgresql: ["build-uber-arch", "build-url-shortener-arch"],
  owasptop10: ["build-dev-portfolio", "build-tryhackme-labs"],
  burpsuite: ["build-tryhackme-labs", "build-security-notes"],
  geminiapi: ["kanoon-mate", "smart-lms"],
  llmworkflows: ["ai-powered-code-reviewer", "kanoon-mate"],
};

function getCatalogSearchTokens(project) {
  const groupedValues = Object.values(project?.techStackGrouped || {}).flat();
  const extras = CATALOG_PROJECT_EXTRA_TOKENS[project?.slug] || [];
  return [
    ...(project?.techStack || []),
    ...(project?.tags || []),
    ...groupedValues,
    ...extras,
    project?.status || "",
  ]
    .map(norm)
    .filter(Boolean);
}

export function doesCatalogProjectMatchSkill(project, skillName) {
  const key = norm(skillName);
  if (!key) return false;
  const accepted = SKILL_ALIASES[key] || [key];
  const tokens = getCatalogSearchTokens(project);

  return accepted.some((alias) =>
    tokens.some((token) => token === alias || (alias.length >= 4 && token.includes(alias))),
  );
}

export function getProjectsForSkill(skillName) {
  const key = norm(skillName);
  if (!key) {
    return {
      matches: [],
      catalogMatches: [],
      totalCount: 0,
      catalogCount: 0,
    };
  }

  const catalogMatches = SIGNATURE_PROJECTS.filter((project) =>
    doesCatalogProjectMatchSkill(project, skillName),
  ).map((project) => ({
    id: `catalog-${project.slug}`,
    slug: project.slug,
    title: project.title,
    subtitle: project.subtitle || project.tagline || project.category,
    imageUrl: project.imageUrl,
    to: `/projects/${project.slug}`,
    isCatalog: true,
    isFeatured: Boolean(project.featured),
  }));

  const accepted = SKILL_ALIASES[key] || [key];
  const extraMatches = EXTRA_PORTFOLIO_BUILDS.filter((item) => {
    const itemTokens = (item.tags || []).map(norm);
    return accepted.some((alias) => itemTokens.includes(alias));
  }).map((item) => ({
    ...item,
    isCatalog: false,
    isFeatured: Boolean(item.imageUrl),
  }));

  // Prioritize a distinct authentic lead project per skill, then other screenshot-backed items
  const combined = [...catalogMatches, ...extraMatches];
  const preferredOrder = PREFERRED_LEAD_BY_SKILL[key] || [];
  const matches = combined.sort((a, b) => {
    const aSlug = a.slug || a.id;
    const bSlug = b.slug || b.id;
    const aPref = preferredOrder.indexOf(aSlug);
    const bPref = preferredOrder.indexOf(bSlug);
    if (aPref !== -1 || bPref !== -1) {
      if (aPref === -1) return 1;
      if (bPref === -1) return -1;
      return aPref - bPref;
    }
    const aHasImg = a.imageUrl ? 1 : 0;
    const bHasImg = b.imageUrl ? 1 : 0;
    if (aHasImg !== bHasImg) return bHasImg - aHasImg;
    return (b.isCatalog ? 1 : 0) - (a.isCatalog ? 1 : 0);
  });

  return {
    matches,
    catalogMatches,
    totalCount: matches.length,
    catalogCount: catalogMatches.length,
  };
}
