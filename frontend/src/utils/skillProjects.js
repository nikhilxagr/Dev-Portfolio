import { SIGNATURE_PROJECTS } from "@/data/projectsData";

const normalizeToken = (value = "") =>
  String(value)
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "");

const SKILL_ALIASES = {
  javascript: ["javascript"],
  python: ["python"],
  typescript: ["typescript"],
  sql: ["sql", "mysql", "postgresql", "supabase"],
  reactjs: ["react", "react19", "reactjs"],
  nextjs: ["nextjs"],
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

// Extra stack tokens verified against each catalog project's actual architecture
const CATALOG_PROJECT_EXTRA_TOKENS = {
  "whatsapp-fullstack-clone": [
    "javascript",
    "html5",
    "css3",
    "restapi",
    "mongoose",
    "framermotion",
    "vercel",
    "render",
  ],
  vistagram: [
    "javascript",
    "html5",
    "css3",
    "restapi",
    "mongoose",
    "framermotion",
    "vercel",
    "render",
  ],
  "kanoon-mate": [
    "javascript",
    "html5",
    "css3",
    "geminiapi",
    "llmworkflows",
    "promptengineering",
    "restapi",
    "mongoose",
    "framermotion",
    "vercel",
    "render",
  ],
  "smart-lms": [
    "javascript",
    "html5",
    "css3",
    "jwt",
    "geminiapi",
    "llmworkflows",
    "promptengineering",
    "restapi",
    "vercel",
    "render",
  ],
  smartmess: ["javascript", "html5", "css3", "restapi", "mongoose", "render"],
  intube: ["javascript", "html5", "css3", "restapi", "vercel"],
  snapurl: ["javascript", "html5", "css3", "restapi", "mongoose", "vercel"],
  "ai-powered-code-reviewer": [
    "javascript",
    "tailwindcss",
    "html5",
    "css3",
    "geminiapi",
    "llmworkflows",
    "promptengineering",
    "restapi",
  ],
  "notes-app": ["html5", "css3", "javascript", "vercel"],
  "qrcode-generator": ["html5", "css3", "javascript", "vercel"],
  "weather-app": ["html5", "css3", "javascript", "restapi", "vercel"],
  "todo-list-app": ["html5", "css3", "javascript", "vercel"],
  "age-calculator": ["html5", "css3", "javascript", "vercel"],
  "text-to-speech": ["html5", "css3", "javascript", "vercel"],
  "music-player": ["html5", "css3", "javascript", "vercel"],
  "mini-calendar": ["html5", "css3", "javascript", "vercel"],
  "upi-qrcode-generator": ["python"],
  "tic-tac-toe-python": ["python"],
};

// Portfolio-only entries (blogs, system design studies, and verified journey milestones)
// Every entry MUST have a verified internal `to` route and a unique `imageUrl` (no external GitHub links).
const EXTRA_PORTFOLIO_BUILDS = [
  {
    id: "dev-portfolio",
    title: "Nikhil Portfolio & CMS",
    subtitle: "React 19, Tailwind, Express CMS, Cashfree payments & Gemini AI",
    kind: "Case study",
    to: "/about",
    imageUrl: "/images/og-preview-card.png",
    tags: [
      "React.js",
      "Tailwind CSS",
      "Framer Motion",
      "Node.js",
      "Express.js",
      "REST APIs",
      "JWT & OAuth",
      "MongoDB",
      "Mongoose",
      "Cashfree & Razorpay",
      "Gemini API",
      "LLM Workflows",
      "Prompt Engineering",
      "Vercel",
      "Render",
    ],
  },
  {
    id: "blog-uber-architecture",
    title: "Uber System Design",
    subtitle: "DISCO geo-sharding, Node.js, Socket.IO & Redis dispatch",
    kind: "Architecture",
    to: "/blog/uber-system-design",
    imageUrl: "/images/system-design/uber-hld-services.webp",
    tags: ["SQL", "PostgreSQL", "Node.js", "Socket.IO", "Redis", "REST APIs"],
  },
  {
    id: "blog-url-shortener",
    title: "URL Shortener System Design",
    subtitle: "Base62 encoding, Redis LRU cache & PostgreSQL persistence",
    kind: "Architecture",
    to: "/blog/url-shortener",
    imageUrl: "/images/system-design/url-shortener-hld.webp",
    tags: ["Redis", "PostgreSQL", "SQL", "REST APIs"],
  },
  {
    id: "blog-security-web-ai",
    title: "Security, Web & AI Roadmap",
    subtitle: "OWASP checks, full-stack defense and AI engineering notes",
    kind: "Article",
    to: "/blog/learning-cybersecurity-web-development-and-ai-together",
    imageUrl: "/images/blogs/artmet03.webp",
    tags: ["OWASP Top 10", "Burp Suite", "Nmap", "Gemini API"],
  },
  {
    id: "journey-bca-bbd",
    title: "BCA CS & DBMS Track",
    subtitle: "SQL database modeling, Python DSA and web foundations",
    kind: "Milestone",
    to: "/journey?selected=bca-bbd-2024",
    imageUrl: "/images/journey/bbdu.jpg",
    tags: ["SQL", "Python", "JavaScript", "React.js", "Node.js", "MongoDB"],
  },
  {
    id: "journey-tryhackme",
    title: "TryHackMe Security Labs",
    subtitle: "Hands-on OWASP web exploitation, recon and forensics",
    kind: "Security Lab",
    to: "/journey?selected=started-cybersecurity-journey-2025",
    imageUrl: "/images/journey/tryhackme.png",
    tags: ["OWASP Top 10", "Burp Suite", "Nmap"],
  },
  {
    id: "journey-top1-thm",
    title: "Top 1% on TryHackMe",
    subtitle: "Top 1% global rank across web & network security challenges",
    kind: "Security Lab",
    to: "/journey?selected=top-1-percent-tryhackme-2026",
    imageUrl: "/images/journey/top1-thm.png",
    tags: ["OWASP Top 10", "Burp Suite", "Nmap"],
  },
  {
    id: "journey-cisco-eh",
    title: "Cisco Ethical Hacker",
    subtitle: "Nmap scanning, vulnerability assessment & security hardening",
    kind: "Certification",
    to: "/journey?selected=cisco-ethical-hacker-2025",
    imageUrl: "/journey/cisco-ethical-hacker-cert.jpg",
    tags: ["OWASP Top 10", "Nmap"],
  },
  {
    id: "journey-hackwithsmile",
    title: "HackWithSmile CTF",
    subtitle: "CTF web exploitation, Burp request inspection & forensics",
    kind: "CTF",
    to: "/journey?selected=hackwithsmile-ctf-2026",
    imageUrl: "/journey/hackwithsmile-ctf-cert.png",
    tags: ["Burp Suite", "OWASP Top 10"],
  },
  {
    id: "journey-advent-cyber",
    title: "THM Advent of Cyber 2025",
    subtitle: "Web exploitation, telemetry triage & defensive security labs",
    kind: "Security Lab",
    to: "/journey?selected=tryhackme-advent-cyber-2025",
    imageUrl: "/journey/tryhackme-advent-cyber-cert.jpg",
    tags: ["OWASP Top 10", "Burp Suite"],
  },
  {
    id: "journey-digital-domination",
    title: "Digital Domination 2.0",
    subtitle: "LLM security, mobile hardening & risk mitigation seminar",
    kind: "Seminar",
    to: "/journey?selected=digital-domination-2-cic-2026",
    imageUrl: "/images/journey/Digital_Domination-1.jpg",
    tags: ["OWASP Top 10", "LLM Workflows"],
  },
  {
    id: "journey-hackfest-ai",
    title: "Hackfest Lucknow AI",
    subtitle: "Python OCR pipeline and Gemini generative AI prototype",
    kind: "Hackathon",
    to: "/journey?selected=hackfest-lucknow-hacktoberfest-2026",
    imageUrl: "/images/journey/Hacktober-fest-1.jpeg",
    tags: ["Python", "Gemini API", "LLM Workflows", "Prompt Engineering"],
  },
  {
    id: "journey-hackerrank-ai",
    title: "HackerRank Orchestrate AI",
    subtitle: "Structured agentic LLM reasoning & privacy workflows",
    kind: "AI Track",
    to: "/journey?selected=hackerrank-orchestrate-october-2026",
    imageUrl: "/images/journey/HackerRank-1.jpg",
    tags: ["Gemini API", "LLM Workflows", "Prompt Engineering"],
  },
  {
    id: "journey-nerds-hack-days",
    title: "Nerds Hack Days Prototype",
    subtitle: "Rapid React, Node.js & AI LegalTech hackathon build",
    kind: "Hackathon",
    to: "/journey?selected=nerds-hack-days-lucknow-2026",
    imageUrl: "/images/journey/Nerd1.jpg",
    tags: ["React.js", "Node.js", "MongoDB", "Gemini API", "LLM Workflows"],
  },
  {
    id: "journey-techx26",
    title: "TechX26 Hackathon",
    subtitle: "React, Node.js, MongoDB & REST API sprint prototype",
    kind: "Hackathon",
    to: "/journey?selected=techx26-hackathon-2026",
    imageUrl: "/images/journey/techx1.jpeg",
    tags: ["React.js", "Node.js", "MongoDB", "REST APIs"],
  },
  {
    id: "journey-product-day",
    title: "Product Builder's Day",
    subtitle: "Gemini Code Assist, AI workflows & product architecture",
    kind: "Event",
    to: "/journey?selected=product-builders-day-2026",
    imageUrl: "/images/journey/Product1.jpeg",
    tags: ["Gemini API", "LLM Workflows", "Prompt Engineering"],
  },
];

const PREFERRED_LEAD_BY_SKILL = {
  javascript: [
    "whatsapp-fullstack-clone",
    "vistagram",
    "kanoon-mate",
    "smart-lms",
    "snapurl",
    "ai-powered-code-reviewer",
  ],
  python: [
    "upi-qrcode-generator",
    "tic-tac-toe-python",
    "journey-hackfest-ai",
    "journey-bca-bbd",
  ],
  sql: ["blog-url-shortener", "blog-uber-architecture", "journey-bca-bbd"],
  reactjs: [
    "whatsapp-fullstack-clone",
    "vistagram",
    "smart-lms",
    "kanoon-mate",
    "snapurl",
    "ai-powered-code-reviewer",
  ],
  tailwindcss: [
    "whatsapp-fullstack-clone",
    "vistagram",
    "kanoon-mate",
    "smart-lms",
    "smartmess",
    "intube",
    "snapurl",
  ],
  html5css3: [
    "whatsapp-fullstack-clone",
    "vistagram",
    "kanoon-mate",
    "notes-app",
    "weather-app",
    "music-player",
  ],
  nodejs: [
    "whatsapp-fullstack-clone",
    "vistagram",
    "smart-lms",
    "snapurl",
    "kanoon-mate",
    "smartmess",
  ],
  expressjs: [
    "smart-lms",
    "snapurl",
    "whatsapp-fullstack-clone",
    "vistagram",
    "kanoon-mate",
    "ai-powered-code-reviewer",
  ],
  restapis: [
    "snapurl",
    "smart-lms",
    "smartmess",
    "whatsapp-fullstack-clone",
    "weather-app",
  ],
  socketio: ["whatsapp-fullstack-clone", "vistagram", "blog-uber-architecture"],
  mongodb: [
    "whatsapp-fullstack-clone",
    "vistagram",
    "smart-lms",
    "smartmess",
    "snapurl",
    "kanoon-mate",
  ],
  redis: ["snapurl", "blog-url-shortener", "blog-uber-architecture"],
  postgresql: ["blog-url-shortener", "blog-uber-architecture"],
  owasptop10: [
    "journey-tryhackme",
    "journey-top1-thm",
    "blog-security-web-ai",
    "journey-cisco-eh",
    "journey-hackwithsmile",
    "journey-advent-cyber",
    "journey-digital-domination",
  ],
  burpsuite: [
    "journey-hackwithsmile",
    "journey-tryhackme",
    "journey-top1-thm",
    "journey-advent-cyber",
    "blog-security-web-ai",
  ],
  nmap: [
    "journey-cisco-eh",
    "journey-tryhackme",
    "journey-top1-thm",
    "blog-security-web-ai",
  ],
  geminiapi: [
    "kanoon-mate",
    "smart-lms",
    "ai-powered-code-reviewer",
    "dev-portfolio",
    "journey-hackfest-ai",
    "journey-hackerrank-ai",
  ],
  llmworkflows: [
    "kanoon-mate",
    "ai-powered-code-reviewer",
    "smart-lms",
    "dev-portfolio",
    "journey-hackerrank-ai",
    "journey-hackfest-ai",
  ],
};

function getAliasesForSkill(skillName) {
  const key = normalizeToken(skillName);
  const baseAliases = SKILL_ALIASES[key] || [key];
  return new Set([key, ...baseAliases.map(normalizeToken)].filter(Boolean));
}

function getTokensForCatalogProject(project) {
  const tokens = new Set();
  (project.techStack || []).forEach((tech) => {
    const normalized = normalizeToken(tech);
    if (normalized) tokens.add(normalized);
  });
  (CATALOG_PROJECT_EXTRA_TOKENS[project.slug] || []).forEach((tok) => {
    tokens.add(normalizeToken(tok));
  });
  return tokens;
}

export function doesCatalogProjectMatchSkill(project, skillName) {
  if (!project || !skillName) return false;
  const aliases = getAliasesForSkill(skillName);
  const projectTokens = getTokensForCatalogProject(project);
  for (const alias of aliases) {
    if (projectTokens.has(alias)) return true;
  }
  return false;
}

function sortBySkillPriority(list, skillKey) {
  const preferredOrder = PREFERRED_LEAD_BY_SKILL[skillKey];
  if (!Array.isArray(preferredOrder) || preferredOrder.length === 0) return list;

  return [...list].sort((a, b) => {
    const idxA = preferredOrder.indexOf(a.id);
    const idxB = preferredOrder.indexOf(b.id);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    if (a.isCatalog !== b.isCatalog) return a.isCatalog ? -1 : 1;
    return 0;
  });
}

/**
 * Returns unique portfolio matches (case studies, system design posts, and verified milestones)
 * for a given skill pill. Every returned item has an internal portfolio route (`to`) and a
 * deduplicated `imageUrl` so no image repeats and no link redirects outside the portfolio.
 */
export function getProjectsForSkill(skillName) {
  if (!skillName) {
    return { catalogCount: 0, totalCount: 0, matches: [] };
  }

  const skillKey = normalizeToken(skillName);
  const aliases = getAliasesForSkill(skillName);

  const catalogMatches = SIGNATURE_PROJECTS.filter(
    (project) =>
      Boolean(project?.imageUrl) &&
      Boolean(project?.slug) &&
      doesCatalogProjectMatchSkill(project, skillName),
  ).map((project) => ({
    id: project.slug,
    slug: project.slug,
    title: project.title,
    subtitle: project.subtitle,
    kind: "Case study",
    imageUrl: project.imageUrl,
    to: `/projects/${project.slug}`,
    isCatalog: true,
  }));

  const extraMatches = EXTRA_PORTFOLIO_BUILDS.filter((item) => {
    if (!item?.imageUrl || !item?.to?.startsWith("/")) return false;
    const itemTokens = new Set((item.tags || []).map(normalizeToken));
    for (const alias of aliases) {
      if (itemTokens.has(alias)) return true;
    }
    return false;
  }).map((item) => ({
    id: item.id,
    slug: item.id,
    title: item.title,
    subtitle: item.subtitle,
    kind: item.kind || "Portfolio",
    imageUrl: item.imageUrl,
    to: item.to,
    isCatalog: false,
  }));

  const sorted = sortBySkillPriority([...catalogMatches, ...extraMatches], skillKey);

  // Deduplicate strictly by both item id/route AND imageUrl so no duplicate thumbnails appear
  const uniqueMatches = [];
  const seenIds = new Set();
  const seenImages = new Set();
  sorted.forEach((item) => {
    const normalizedImage = String(item.imageUrl || "").trim().toLowerCase();
    if (!normalizedImage) return;
    if (seenIds.has(item.id) || seenImages.has(normalizedImage)) return;
    seenIds.add(item.id);
    seenImages.add(normalizedImage);
    uniqueMatches.push(item);
  });

  const catalogCount = uniqueMatches.filter((m) => m.isCatalog).length;
  return {
    catalogCount,
    totalCount: uniqueMatches.length,
    matches: uniqueMatches,
  };
}
