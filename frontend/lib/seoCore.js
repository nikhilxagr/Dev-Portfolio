/* global process */

import { BLOG_POSTS as BLOG_LINKS } from "../src/data/blogsData.js";
import { SIGNATURE_PROJECTS } from "../src/data/projectsData.js";
import { SYSTEM_DESIGN_ARTICLES } from "../src/data/systemDesignArticles.js";
import { UBER_ARTICLE_SECTIONS } from "../src/data/uberSystemDesignData.js";

const DEFAULT_SITE_URL = "https://nikhilxagr.vercel.app";

export const SITE_NAME = "Nikhil Agrahari";

export const getSiteUrl = () => {
  const raw =
    process.env.SITE_URL ||
    process.env.VITE_SITE_URL ||
    DEFAULT_SITE_URL;
  return String(raw || DEFAULT_SITE_URL).trim().replace(/\/+$/, "");
};

export const SITE_URL = getSiteUrl();
export const DEFAULT_IMAGE = `${SITE_URL}/images/og-preview-card.png`;

export const getApiBaseUrl = () => {
  const raw =
    process.env.API_BASE_URL ||
    process.env.BACKEND_API_URL ||
    process.env.VITE_API_BASE_URL ||
    "";
  const cleaned = String(raw || "").trim().replace(/\/+$/, "");
  if (!cleaned) return "";
  return cleaned.endsWith("/api") ? cleaned : `${cleaned}/api`;
};

export const STATIC_SITEMAP_PAGES = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/about", changefreq: "monthly", priority: "0.95" },
  { path: "/skills", changefreq: "monthly", priority: "0.95" },
  { path: "/projects", changefreq: "weekly", priority: "0.95" },
  { path: "/journey", changefreq: "weekly", priority: "0.95" },
  { path: "/services", changefreq: "monthly", priority: "0.95" },
  { path: "/contact", changefreq: "monthly", priority: "0.95" },
  { path: "/blog", changefreq: "weekly", priority: "0.75" },
  { path: "/experiments", changefreq: "monthly", priority: "0.5" },
  { path: "/experiments/security-labs", changefreq: "monthly", priority: "0.5" },
  { path: "/experiments/system-design", changefreq: "monthly", priority: "0.5" },
  { path: "/experiments/terminal", changefreq: "monthly", priority: "0.5" },
  { path: "/experiments/dsa", changefreq: "monthly", priority: "0.5" },
  { path: "/experiments/tools", changefreq: "monthly", priority: "0.5" },
  { path: "/experiments/methodology", changefreq: "monthly", priority: "0.5" },
  { path: "/support", changefreq: "monthly", priority: "0.5" },
  { path: "/refund-policy", changefreq: "yearly", priority: "0.2" },
  { path: "/privacy-policy", changefreq: "yearly", priority: "0.2" },
  { path: "/terms-and-conditions", changefreq: "yearly", priority: "0.2" },
  { path: "/cancellation-policy", changefreq: "yearly", priority: "0.2" },
  { path: "/delivery-policy", changefreq: "yearly", priority: "0.2" },
];

export const ROUTE_META = [
  {
    route: "/about",
    heading: "About Nikhil Agrahari",
    breadcrumbName: "About",
    schemaType: "ProfilePage",
    title: "About | Nikhil Agrahari",
    description:
      "About Nikhil Agrahari — 3rd-year BCA student at BBDU Lucknow, Full-Stack Developer & SOC Analyst specializing in MERN web applications and application security.",
    image: DEFAULT_IMAGE,
    imageAlt: "About Nikhil Agrahari — Full-Stack Developer & SOC Analyst",
  },
  {
    route: "/skills",
    heading: "Technical Skills & Applied Projects",
    breadcrumbName: "Skills",
    schemaType: "CollectionPage",
    title: "Skills | Nikhil Agrahari",
    description:
      "Core technical skills of Nikhil Agrahari across React, Node.js, Express, MongoDB, Python, OWASP Top 10 security, and SOC analyst tooling.",
    image: DEFAULT_IMAGE,
    imageAlt: "Nikhil Agrahari — Technical Skills & Applied Projects",
  },
  {
    route: "/projects",
    heading: "Projects by Nikhil Agrahari",
    breadcrumbName: "Projects",
    schemaType: "CollectionPage",
    title: "Projects | Nikhil Agrahari",
    description:
      "Full-stack web, Python, and AI projects built by Nikhil Agrahari including WhatsApp Clone, VISTAGRAM, Kanoon-Mate, Smart LMS, SmartMess, and InTube.",
    image: DEFAULT_IMAGE,
    imageAlt: "Projects by Nikhil Agrahari",
  },
  {
    route: "/journey",
    heading: "Professional Journey & Milestones",
    breadcrumbName: "Journey",
    schemaType: "WebPage",
    title: "Professional Journey | Nikhil Agrahari",
    description:
      "Timeline of Nikhil Agrahari's internships, hackathons, workshops, certifications, open-source contributions, and software engineering milestones.",
    image: DEFAULT_IMAGE,
    imageAlt: "Professional Journey — Nikhil Agrahari",
  },
  {
    route: "/experiments",
    heading: "Experiments & Security Labs",
    breadcrumbName: "Experiments",
    schemaType: "CollectionPage",
    title: "Experiments & Security Labs | Nikhil Agrahari",
    description:
      "Interactive developer security labs, Dev Terminal CLI sandbox, DSA visualizers, system design breakdowns, and testing methodology by Nikhil Agrahari.",
    image: DEFAULT_IMAGE,
    imageAlt: "Experiments & Security Labs — Nikhil Agrahari",
  },
  {
    route: "/experiments/security-labs",
    heading: "Security Engineering Practicals & Labs",
    breadcrumbName: "Security Labs",
    schemaType: "CollectionPage",
    title: "Security Engineering Practicals & Labs | Nikhil Agrahari",
    description:
      "Security engineering practicals by Nikhil Agrahari, including OWASP vulnerability labs, tooling notes, and defensive testing workflows.",
    image: DEFAULT_IMAGE,
    imageAlt: "Security Labs — Nikhil Agrahari",
  },
  {
    route: "/experiments/terminal",
    heading: "Dev Terminal — Interactive Developer CLI",
    breadcrumbName: "Dev Terminal",
    schemaType: "WebApplication",
    title: "Dev Terminal | Interactive CLI | Nikhil Agrahari",
    description:
      "Interactive developer terminal and security CLI for exploring Nikhil Agrahari's projects, stack, writing, and milestones.",
    image: DEFAULT_IMAGE,
    imageAlt: "Dev Terminal CLI — Nikhil Agrahari",
  },
  {
    route: "/experiments/dsa",
    heading: "Data Structure & Algorithm Lab",
    breadcrumbName: "DSA Lab",
    schemaType: "WebApplication",
    title: "Data Structure & Algorithm Lab | Nikhil Agrahari",
    description:
      "Interactive data structure and algorithm visualizers including sorting, Dijkstra, BFS, DFS, AVL trees, dynamic programming, backtracking, and LRU cache.",
    image: DEFAULT_IMAGE,
    imageAlt: "DSA Lab Visualizers — Nikhil Agrahari",
  },
  {
    route: "/experiments/tools",
    heading: "Cyber Security Tools & Diagnostics",
    breadcrumbName: "Security Tools",
    schemaType: "WebApplication",
    title: "Cyber Security Tools & Diagnostics | Nikhil Agrahari",
    description:
      "Interactive cyber security utilities including breach checking, password entropy calculation, and HTTP security header analysis by Nikhil Agrahari.",
    image: DEFAULT_IMAGE,
    imageAlt: "Cyber Security Tools — Nikhil Agrahari",
  },
  {
    route: "/experiments/methodology",
    heading: "Security & Testing Methodology",
    breadcrumbName: "Methodology",
    schemaType: "TechArticle",
    title: "Security & Testing Methodology | Nikhil Agrahari",
    description:
      "Engineering methodology covering OWASP Top 10 auditing, responsible disclosure ethics, local sandboxing, and defensive hardening.",
    image: DEFAULT_IMAGE,
    imageAlt: "Security & Testing Methodology — Nikhil Agrahari",
  },
  {
    route: "/experiments/system-design",
    heading: "System Design Analysis & Architecture Notes",
    breadcrumbName: "System Design",
    schemaType: "CollectionPage",
    title: "System Design Analysis & Architecture Notes | Nikhil Agrahari",
    description:
      "Architectural breakdowns of distributed backends including Uber Ride-Sharing Dispatch and URL Shortener designs by Nikhil Agrahari.",
    image: `${SITE_URL}/images/system-design/uber-hld-services.webp`,
    imageAlt: "System Design Architecture Notes — Nikhil Agrahari",
  },
  {
    route: "/blog",
    heading: "Engineering Docs & Technical Notes",
    breadcrumbName: "Blog",
    schemaType: "Blog",
    title: "Engineering Docs | Technical Notes & System Design | Nikhil Agrahari",
    description:
      "Engineering documentation and technical notes by Nikhil Agrahari covering Uber & URL Shortener system design, distributed backends, cybersecurity, and web engineering.",
    image: DEFAULT_IMAGE,
    imageAlt: "Engineering Docs & Technical Notes — Nikhil Agrahari",
  },
  {
    route: "/services",
    heading: "Full-Stack Web Development Services",
    breadcrumbName: "Services",
    schemaType: "WebPage",
    title: "Services | Nikhil Agrahari",
    description:
      "Freelance frontend, backend, and full-stack MERN web development services by Nikhil Agrahari with transparent pricing and turnaround.",
    image: DEFAULT_IMAGE,
    imageAlt: "Development Services — Nikhil Agrahari",
  },
  {
    route: "/support",
    heading: "Support Open-Source Work",
    breadcrumbName: "Support",
    schemaType: "WebPage",
    title: "Support Open-Source Work | Nikhil Agrahari",
    description:
      "Support Nikhil Agrahari's open-source projects and developer tools with Cashfree INR or PayPal USD contributions.",
    image: DEFAULT_IMAGE,
    imageAlt: "Support Open-Source Work — Nikhil Agrahari",
  },
  {
    route: "/contact",
    heading: "Contact Nikhil Agrahari",
    breadcrumbName: "Contact",
    schemaType: "ContactPage",
    title: "Contact | Nikhil Agrahari",
    description:
      "Contact Nikhil Agrahari for internships, full-stack software development, SOC analyst roles, or technical collaboration.",
    image: DEFAULT_IMAGE,
    imageAlt: "Contact Nikhil Agrahari — Full-Stack Developer & SOC Analyst",
  },
  {
    route: "/refund-policy",
    heading: "Refund Policy",
    breadcrumbName: "Refund Policy",
    schemaType: "WebPage",
    title: "Refund Policy | Nikhil Agrahari",
    description: "Refund policy for booked development services and project engagement milestones.",
    image: DEFAULT_IMAGE,
    imageAlt: "Refund Policy — Nikhil Agrahari",
  },
  {
    route: "/privacy-policy",
    heading: "Privacy Policy",
    breadcrumbName: "Privacy Policy",
    schemaType: "WebPage",
    title: "Privacy Policy | Nikhil Agrahari",
    description: "Privacy policy covering contact inquiries, user authentication, and payment receipt handling.",
    image: DEFAULT_IMAGE,
    imageAlt: "Privacy Policy — Nikhil Agrahari",
  },
  {
    route: "/terms-and-conditions",
    heading: "Terms and Conditions",
    breadcrumbName: "Terms and Conditions",
    schemaType: "WebPage",
    title: "Terms and Conditions | Nikhil Agrahari",
    description: "Terms and conditions for website usage, service scope, billing, and delivery commitments.",
    image: DEFAULT_IMAGE,
    imageAlt: "Terms and Conditions — Nikhil Agrahari",
  },
  {
    route: "/cancellation-policy",
    heading: "Cancellation Policy",
    breadcrumbName: "Cancellation Policy",
    schemaType: "WebPage",
    title: "Cancellation Policy | Nikhil Agrahari",
    description: "Cancellation policy for booked services, review workflow, and communication timeline.",
    image: DEFAULT_IMAGE,
    imageAlt: "Cancellation Policy — Nikhil Agrahari",
  },
  {
    route: "/delivery-policy",
    heading: "Delivery and Fulfillment Policy",
    breadcrumbName: "Delivery and Fulfillment",
    schemaType: "WebPage",
    title: "Delivery and Fulfillment | Nikhil Agrahari",
    description: "Delivery timelines, milestone handoff workflow, and digital fulfillment details.",
    image: DEFAULT_IMAGE,
    imageAlt: "Delivery and Fulfillment — Nikhil Agrahari",
  },
];

export const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const escapeXml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

export const toAbsoluteImage = (imgPath = "", siteUrl = SITE_URL) => {
  if (!imgPath) return `${siteUrl}/images/og-preview-card.png`;
  if (/^https?:\/\//i.test(imgPath)) return imgPath;
  return `${siteUrl}${imgPath.startsWith("/") ? imgPath : `/${imgPath}`}`;
};

export const getImageMimeType = (imageUrl = "") => {
  const cleanUrl = String(imageUrl).split("?")[0].split("#")[0].toLowerCase();
  if (cleanUrl.endsWith(".webp")) return "image/webp";
  if (cleanUrl.endsWith(".png")) return "image/png";
  if (cleanUrl.endsWith(".jpg") || cleanUrl.endsWith(".jpeg")) return "image/jpeg";
  if (cleanUrl.endsWith(".svg")) return "image/svg+xml";
  return null;
};

export const replaceMetaTag = (html, attrType, attrName, content) => {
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

export const removeMetaTag = (html, attrName, attrValue) => {
  const escapedAttrValue = attrValue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(
    `\\s*<meta\\s+[^>]*${attrName}=["']${escapedAttrValue}["'][^>]*\\/?>`,
    "gi",
  );
  return html.replace(pattern, "");
};

export const serializeJsonLd = (id, schema) => {
  const json = JSON.stringify(schema).replace(/</g, "\\u003c");
  return `  <script id="${escapeHtml(id)}" type="application/ld+json">${json}</script>`;
};

const PERSON_REF = {
  "@type": "Person",
  name: SITE_NAME,
  url: SITE_URL,
  sameAs: [
    "https://github.com/nikhilxagr",
    "https://www.linkedin.com/in/nikhilxagr/",
  ],
};

const cleanPlainSummary = (value = "", maxLen = 165) =>
  String(value || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_`[\]()]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);

export const buildBlogEntry = (blog, siteUrl = SITE_URL) => {
  if (!blog?.slug) return null;
  const resolvedTitle =
    blog.seoTitle ||
    (String(blog.title || "").includes(SITE_NAME) ? blog.title : `${blog.title} | ${SITE_NAME}`);
  const resolvedDesc =
    blog.metaDescription ||
    blog.excerpt ||
    blog.subtitle ||
    cleanPlainSummary(blog.content);

  return {
    kind: "blog",
    blog,
    route: `/blog/${blog.slug}`,
    heading: blog.title,
    breadcrumbName: blog.title,
    title: resolvedTitle,
    description: resolvedDesc,
    image: toAbsoluteImage(blog.imageUrl, siteUrl),
    imageAlt: `${blog.title} — ${SITE_NAME}`,
    type: "article",
  };
};

export const buildProjectEntry = (project, siteUrl = SITE_URL) => {
  if (!project?.slug) return null;
  const resolvedTitle =
    project.seoTitle || `${project.title} — Case Study | ${SITE_NAME}`;
  const resolvedDesc =
    project.metaDescription ||
    project.description ||
    project.solutionSummary ||
    project.tagline ||
    `Architecture and implementation notes for ${project.title} by ${SITE_NAME}.`;

  return {
    kind: "project",
    project,
    route: `/projects/${project.slug}`,
    heading: project.title,
    breadcrumbName: project.title,
    title: resolvedTitle,
    description: resolvedDesc,
    image: toAbsoluteImage(project.imageUrl, siteUrl),
    imageAlt: `${project.title} — ${SITE_NAME}`,
    type: "article",
  };
};

export const buildDynamicRouteMeta = (siteUrl = SITE_URL) => {
  const dynamicRoutes = [];

  for (const blog of BLOG_LINKS) {
    const entry = buildBlogEntry(blog, siteUrl);
    if (entry) dynamicRoutes.push(entry);
  }

  for (const project of SIGNATURE_PROJECTS) {
    const entry = buildProjectEntry(project, siteUrl);
    if (entry) dynamicRoutes.push(entry);
  }

  return dynamicRoutes;
};

const buildBreadcrumbItems = (entry, canonicalUrl) => {
  const items = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: `${SITE_URL}/`,
    },
  ];

  if (entry.route.startsWith("/blog/")) {
    items.push({
      "@type": "ListItem",
      position: 2,
      name: "Blog",
      item: `${SITE_URL}/blog`,
    });
    items.push({
      "@type": "ListItem",
      position: 3,
      name: entry.breadcrumbName || entry.heading || entry.title,
      item: canonicalUrl,
    });
    return items;
  }

  if (entry.route.startsWith("/projects/")) {
    items.push({
      "@type": "ListItem",
      position: 2,
      name: "Projects",
      item: `${SITE_URL}/projects`,
    });
    items.push({
      "@type": "ListItem",
      position: 3,
      name: entry.breadcrumbName || entry.heading || entry.title,
      item: canonicalUrl,
    });
    return items;
  }

  if (entry.route.startsWith("/experiments/")) {
    items.push({
      "@type": "ListItem",
      position: 2,
      name: "Experiments",
      item: `${SITE_URL}/experiments`,
    });
    items.push({
      "@type": "ListItem",
      position: 3,
      name: entry.breadcrumbName || entry.heading || entry.title,
      item: canonicalUrl,
    });
    return items;
  }

  items.push({
    "@type": "ListItem",
    position: 2,
    name: entry.breadcrumbName || entry.heading || entry.title,
    item: canonicalUrl,
  });
  return items;
};

const buildRouteSchemas = (entry, canonicalUrl) => {
  const scripts = [];

  scripts.push({
    id: "route-breadcrumb-jsonld",
    schema: {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: buildBreadcrumbItems(entry, canonicalUrl),
    },
  });

  if (entry.kind === "blog" && entry.blog) {
    const { blog } = entry;
    const isSystemDesign =
      blog.source === "System Design" || blog.category === "System Design";
    const articleSchema = {
      "@context": "https://schema.org",
      "@type": isSystemDesign ? "TechArticle" : "BlogPosting",
      "@id": `${canonicalUrl}#article`,
      headline: blog.title,
      description: entry.description,
      image: [entry.image],
      url: canonicalUrl,
      inLanguage: "en",
      author: PERSON_REF,
      publisher: PERSON_REF,
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": canonicalUrl,
      },
      articleSection: blog.category || blog.source || "Engineering",
    };

    if (blog.subtitle) articleSchema.alternativeHeadline = blog.subtitle;
    const publishedIso = blog.publishedAt || blog.createdAt;
    const modifiedIso = blog.updatedAt || publishedIso;
    if (publishedIso) articleSchema.datePublished = new Date(publishedIso).toISOString();
    if (modifiedIso) articleSchema.dateModified = new Date(modifiedIso).toISOString();
    if (Array.isArray(blog.tags) && blog.tags.length > 0) {
      articleSchema.keywords = blog.tags.join(", ");
    }

    scripts.push({ id: "route-primary-jsonld", schema: articleSchema });

    const deepArticle = SYSTEM_DESIGN_ARTICLES?.[blog.slug];
    if (Array.isArray(deepArticle?.faqs) && deepArticle.faqs.length > 0) {
      scripts.push({
        id: "route-faq-jsonld",
        schema: {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: deepArticle.faqs
            .filter((item) => item?.question && item?.answer)
            .map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: {
                "@type": "Answer",
                text: item.answer,
              },
            })),
        },
      });
    }

    return scripts;
  }

  if (entry.kind === "project" && entry.project) {
    const { project } = entry;
    const keywords = [
      project.category,
      ...(Array.isArray(project.tags) ? project.tags : []),
      ...(Array.isArray(project.techStack) ? project.techStack : []),
    ]
      .filter(Boolean)
      .filter((value, index, array) => array.indexOf(value) === index);

    const projectSchema = {
      "@context": "https://schema.org",
      "@type": "SoftwareSourceCode",
      "@id": `${canonicalUrl}#project`,
      name: project.title,
      description: entry.description,
      image: [entry.image],
      url: canonicalUrl,
      author: PERSON_REF,
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": canonicalUrl,
      },
    };

    if (project.subtitle) projectSchema.alternativeHeadline = project.subtitle;
    if (Array.isArray(project.techStack) && project.techStack.length > 0) {
      projectSchema.programmingLanguage = project.techStack;
    }
    if (keywords.length > 0) projectSchema.keywords = keywords.join(", ");
    if (project.githubUrl) projectSchema.codeRepository = project.githubUrl;
    if (project.liveDemoUrl) projectSchema.sameAs = [project.liveDemoUrl];

    scripts.push({ id: "route-primary-jsonld", schema: projectSchema });
    return scripts;
  }

  if (entry.route === "/projects") {
    const validProjects = SIGNATURE_PROJECTS.filter((project) => project?.slug);
    scripts.push({
      id: "route-primary-jsonld",
      schema: {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "@id": `${canonicalUrl}#webpage`,
        name: entry.heading || entry.title,
        description: entry.description,
        url: canonicalUrl,
        about: PERSON_REF,
        mainEntity: {
          "@type": "ItemList",
          name: "Projects by Nikhil Agrahari",
          numberOfItems: validProjects.length,
          itemListElement: validProjects.map((project, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: project.title,
            url: `${SITE_URL}/projects/${project.slug}`,
          })),
        },
      },
    });
    return scripts;
  }

  if (entry.route === "/blog") {
    const validBlogs = BLOG_LINKS.filter((blog) => blog?.slug);
    scripts.push({
      id: "route-primary-jsonld",
      schema: {
        "@context": "https://schema.org",
        "@type": "Blog",
        "@id": `${canonicalUrl}#webpage`,
        name: entry.heading || entry.title,
        description: entry.description,
        url: canonicalUrl,
        author: PERSON_REF,
        mainEntity: {
          "@type": "ItemList",
          name: "Engineering Docs & Technical Notes",
          numberOfItems: validBlogs.length,
          itemListElement: validBlogs.map((blog, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: blog.title,
            url: `${SITE_URL}/blog/${blog.slug}`,
          })),
        },
      },
    });
    return scripts;
  }

  if (entry.route === "/experiments/system-design") {
    const systemBlogs = BLOG_LINKS.filter(
      (blog) => blog?.source === "System Design" && blog?.slug,
    );
    scripts.push({
      id: "route-primary-jsonld",
      schema: {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "@id": `${canonicalUrl}#webpage`,
        name: entry.heading || entry.title,
        description: entry.description,
        url: canonicalUrl,
        about: PERSON_REF,
        mainEntity: {
          "@type": "ItemList",
          name: "System Design Analysis & Architecture Notes",
          numberOfItems: systemBlogs.length,
          itemListElement: systemBlogs.map((blog, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: blog.title,
            url: `${SITE_URL}/blog/${blog.slug}`,
          })),
        },
      },
    });
    return scripts;
  }

  scripts.push({
    id: "route-primary-jsonld",
    schema: {
      "@context": "https://schema.org",
      "@type": entry.schemaType || "WebPage",
      "@id": `${canonicalUrl}#webpage`,
      name: entry.heading || entry.title,
      description: entry.description,
      url: canonicalUrl,
      about: PERSON_REF,
    },
  });

  return scripts;
};

const renderNavLinks = () =>
  [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/projects", label: "Projects" },
    { href: "/blog", label: "Blog" },
    { href: "/experiments/system-design", label: "System Design" },
    { href: "/services", label: "Services" },
    { href: "/contact", label: "Contact" },
  ]
    .map((item) => `<a href="${item.href}">${escapeHtml(item.label)}</a>`)
    .join(" · ");

const formatArticleBodyParagraphs = (rawContent = "") => {
  const normalized = String(rawContent || "").trim();
  if (!normalized) return [];
  const truncated = normalized.length > 4500 ? `${normalized.slice(0, 4500)}...` : normalized;
  return truncated
    .split(/\n{2,}/)
    .map((part) => part.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .slice(0, 12);
};

const buildNoscriptHtml = (entry) => {
  const nav = `<header><nav aria-label="Primary">${renderNavLinks()}</nav></header>`;

  if (entry.kind === "blog" && entry.blog) {
    const { blog } = entry;
    const deepArticle = SYSTEM_DESIGN_ARTICLES?.[blog.slug];
    const metaParts = [
      `By ${SITE_NAME}`,
      blog.category || blog.source,
      blog.readTime,
      blog.publishedAt || blog.createdAt
        ? String(blog.publishedAt || blog.createdAt).slice(0, 10)
        : null,
    ].filter(Boolean);

    const sections =
      blog.slug === "uber-system-design"
        ? UBER_ARTICLE_SECTIONS
        : Array.isArray(deepArticle?.tableOfContents)
          ? deepArticle.tableOfContents
          : [];

    const bodyParagraphs = formatArticleBodyParagraphs(
      blog.content || blog.excerpt || entry.description,
    );

    const extraParagraphs = [];
    if (deepArticle?.overview?.lead) {
      extraParagraphs.push(`<p>${escapeHtml(deepArticle.overview.lead)}</p>`);
    } else if (Array.isArray(deepArticle?.overview?.paragraphs)) {
      for (const p of deepArticle.overview.paragraphs) {
        extraParagraphs.push(`<p>${escapeHtml(p)}</p>`);
      }
    }

    const sectionsList =
      sections.length > 0
        ? `<section><h2>Article Outline</h2><ul>${sections
            .map((sec) => `<li>${escapeHtml(sec.label)}</li>`)
            .join("")}</ul></section>`
        : "";

    const faqList =
      Array.isArray(deepArticle?.faqs) && deepArticle.faqs.length > 0
        ? `<section><h2>Frequently Asked Questions</h2><ul>${deepArticle.faqs
            .map(
              (faq) =>
                `<li><strong>${escapeHtml(faq.question)}</strong>: ${escapeHtml(faq.answer)}</li>`,
            )
            .join("")}</ul></section>`
        : "";

    const tagsBlock =
      Array.isArray(blog.tags) && blog.tags.length > 0
        ? `<p>Topics: ${escapeHtml(blog.tags.join(", "))}</p>`
        : "";

    const externalLink = blog.url
      ? ` · <a href="${escapeHtml(blog.url)}">Original source (${escapeHtml(blog.source || "Article")})</a>`
      : "";

    return `  <noscript>
    ${nav}
    <main>
      <article>
        <h1>${escapeHtml(blog.title)}</h1>
        ${blog.subtitle ? `<p>${escapeHtml(blog.subtitle)}</p>` : ""}
        <p>${escapeHtml(metaParts.join(" · "))}</p>
        ${bodyParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("\n        ")}
        ${extraParagraphs.join("\n        ")}
        ${sectionsList}
        ${faqList}
        ${tagsBlock}
        <p><a href="/blog">All Engineering Docs</a>${externalLink}</p>
      </article>
    </main>
  </noscript>`;
  }

  if (entry.kind === "project" && entry.project) {
    const { project } = entry;
    const headingText = project.subtitle
      ? `${project.title} — ${project.subtitle}`
      : project.title;

    const highlightsList =
      Array.isArray(project.highlights) && project.highlights.length > 0
        ? `<section><h2>Key Highlights</h2><ul>${project.highlights
            .slice(0, 6)
            .map((item) => `<li>${escapeHtml(item)}</li>`)
            .join("")}</ul></section>`
        : "";

    const techBlock =
      Array.isArray(project.techStack) && project.techStack.length > 0
        ? `<p>Tech Stack: ${escapeHtml(project.techStack.join(", "))}</p>`
        : "";

    const links = [
      `<a href="/projects">All Projects</a>`,
      project.githubUrl ? `<a href="${escapeHtml(project.githubUrl)}">GitHub Repository</a>` : null,
      project.liveDemoUrl ? `<a href="${escapeHtml(project.liveDemoUrl)}">Live Demo</a>` : null,
    ]
      .filter(Boolean)
      .join(" · ");

    return `  <noscript>
    ${nav}
    <main>
      <article>
        <h1>${escapeHtml(headingText)}</h1>
        <p>${escapeHtml(project.overview || project.description || entry.description)}</p>
        ${project.problemStatement ? `<p>${escapeHtml(project.problemStatement)}</p>` : ""}
        ${project.solutionSummary ? `<p>${escapeHtml(project.solutionSummary)}</p>` : ""}
        ${highlightsList}
        ${techBlock}
        <p>${links}</p>
      </article>
    </main>
  </noscript>`;
  }

  if (entry.route === "/projects") {
    const items = SIGNATURE_PROJECTS.filter((p) => p?.slug)
      .map(
        (p) =>
          `<li><a href="/projects/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a> — ${escapeHtml(
            p.subtitle || p.description || "",
          )}</li>`,
      )
      .join("");
    return `  <noscript>
    ${nav}
    <main>
      <h1>${escapeHtml(entry.heading)}</h1>
      <p>${escapeHtml(entry.description)}</p>
      <section><h2>Featured &amp; Full-Stack Case Studies</h2><ul>${items}</ul></section>
    </main>
  </noscript>`;
  }

  if (entry.route === "/blog") {
    const items = BLOG_LINKS.filter((b) => b?.slug)
      .map(
        (b) =>
          `<li><a href="/blog/${escapeHtml(b.slug)}">${escapeHtml(b.title)}</a> — ${escapeHtml(
            b.excerpt || b.subtitle || "",
          )}</li>`,
      )
      .join("");
    return `  <noscript>
    ${nav}
    <main>
      <h1>${escapeHtml(entry.heading)}</h1>
      <p>${escapeHtml(entry.description)}</p>
      <section><h2>Published Guides &amp; Technical Notes</h2><ul>${items}</ul></section>
    </main>
  </noscript>`;
  }

  if (entry.route === "/experiments/system-design") {
    const items = BLOG_LINKS.filter((b) => b?.source === "System Design" && b?.slug)
      .map(
        (b) =>
          `<li><a href="/blog/${escapeHtml(b.slug)}">${escapeHtml(b.title)}</a> — ${escapeHtml(
            b.excerpt || b.subtitle || "",
          )}</li>`,
      )
      .join("");
    return `  <noscript>
    ${nav}
    <main>
      <h1>${escapeHtml(entry.heading)}</h1>
      <p>${escapeHtml(entry.description)}</p>
      <section><h2>Architecture Case Studies</h2><ul>${items}</ul></section>
    </main>
  </noscript>`;
  }

  return `  <noscript>
    ${nav}
    <main>
      <h1>${escapeHtml(entry.heading || entry.title)}</h1>
      <p>${escapeHtml(entry.description)}</p>
    </main>
  </noscript>`;
};

export const stripRootJsonLd = (html) =>
  html
    .replace(/\s*<script\s+id=["']root-website-jsonld["'][\s\S]*?<\/script>/i, "")
    .replace(/\s*<script\s+id=["']root-home-jsonld["'][\s\S]*?<\/script>/i, "");

const replaceBodyNoscript = (html, noscriptHtml) => {
  const bodyNoscriptPattern = /\s*<noscript>\s*<header>[\s\S]*?<\/noscript>/i;
  if (bodyNoscriptPattern.test(html)) {
    return html.replace(bodyNoscriptPattern, `\n${noscriptHtml}`);
  }
  return html.replace(
    /<div\s+id=["']root["']\s*><\/div>/i,
    (match) => `${match}\n${noscriptHtml}`,
  );
};

export const renderRouteHtml = (baseHtml, entry) => {
  const canonicalUrl = `${SITE_URL}${entry.canonicalRoute || entry.route}`;
  const ogType = entry.type || "website";
  const imageMimeType = getImageMimeType(entry.image);
  let html = stripRootJsonLd(baseHtml);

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

  if (imageMimeType) {
    html = replaceMetaTag(html, "property", "og:image:type", imageMimeType);
  } else {
    html = removeMetaTag(html, "property", "og:image:type");
  }

  if (entry.image !== DEFAULT_IMAGE) {
    html = removeMetaTag(html, "property", "og:image:width");
    html = removeMetaTag(html, "property", "og:image:height");
  }

  html = replaceMetaTag(html, "name", "twitter:url", canonicalUrl);
  html = replaceMetaTag(html, "name", "twitter:title", entry.title);
  html = replaceMetaTag(html, "name", "twitter:description", entry.description);
  html = replaceMetaTag(html, "name", "twitter:image", entry.image);
  html = replaceMetaTag(html, "name", "twitter:image:src", entry.image);
  html = replaceMetaTag(html, "name", "twitter:image:alt", entry.imageAlt);

  const schemaScripts = buildRouteSchemas(entry, canonicalUrl)
    .map(({ id, schema }) => serializeJsonLd(id, schema))
    .join("\n");

  if (schemaScripts) {
    html = html.replace(/<\/head>/i, `${schemaScripts}\n</head>`);
  }

  const noscriptHtml = buildNoscriptHtml(entry);
  html = replaceBodyNoscript(html, noscriptHtml);

  return html;
};

export const renderNotFoundHtml = (baseHtml, reqPath = "/") => {
  let html = stripRootJsonLd(baseHtml);
  const title = `Page Not Found | ${SITE_NAME}`;
  const description = "The requested page could not be found.";

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(/\s*<link\s+rel=["']canonical["']\s+href=["'][^"']*["']\s*\/?>/i, "");
  html = replaceMetaTag(html, "name", "robots", "noindex, nofollow");
  html = replaceMetaTag(html, "name", "description", description);
  html = replaceMetaTag(html, "property", "og:title", title);
  html = replaceMetaTag(html, "property", "og:description", description);

  const noscriptHtml = `  <noscript>
    <header><nav aria-label="Primary">${renderNavLinks()}</nav></header>
    <main>
      <h1>404 — Page Not Found</h1>
      <p>No published article or project matched ${escapeHtml(reqPath)}.</p>
      <p><a href="/">Go Home</a> · <a href="/blog">Browse Engineering Docs</a> · <a href="/projects">Browse Projects</a></p>
    </main>
  </noscript>`;

  return replaceBodyNoscript(html, noscriptHtml);
};

const normalizeIsoTimestamp = (value, fallback) => {
  if (!value) return fallback;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : date.toISOString();
};

export const buildSitemapEntries = ({
  dynamicBlogs = [],
  dynamicProjects = [],
} = {}) => {
  const nowIso = new Date().toISOString();
  const deduped = new Map();

  for (const page of STATIC_SITEMAP_PAGES) {
    deduped.set(page.path, {
      ...page,
      lastmod: nowIso,
    });
  }

  for (const blog of [...BLOG_LINKS, ...dynamicBlogs]) {
    if (!blog?.slug || blog.status === "draft") continue;
    const isSystemDesign =
      blog.source === "System Design" || blog.category === "System Design";
    deduped.set(`/blog/${blog.slug}`, {
      path: `/blog/${blog.slug}`,
      changefreq: isSystemDesign ? "weekly" : "monthly",
      priority: isSystemDesign ? "0.85" : "0.65",
      lastmod: normalizeIsoTimestamp(
        blog.updatedAt || blog.publishedAt || blog.createdAt,
        nowIso,
      ),
    });
  }

  for (const project of [...SIGNATURE_PROJECTS, ...dynamicProjects]) {
    if (!project?.slug || project.status === "draft") continue;
    deduped.set(`/projects/${project.slug}`, {
      path: `/projects/${project.slug}`,
      changefreq: "monthly",
      priority: "0.6",
      lastmod: normalizeIsoTimestamp(
        project.updatedAt || project.createdAt,
        nowIso,
      ),
    });
  }

  return Array.from(deduped.values());
};

export const createSitemapXml = (entries, siteUrl = SITE_URL) => {
  const nodes = entries
    .map((entry) => {
      const cleanPath = entry.path === "/" ? "/" : entry.path;
      const loc = escapeXml(`${siteUrl}${cleanPath}`);
      const lastmod = normalizeIsoTimestamp(entry.lastmod, new Date().toISOString());

      return [
        "  <url>",
        `    <loc>${loc}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
        `    <changefreq>${entry.changefreq}</changefreq>`,
        `    <priority>${entry.priority}</priority>`,
        "  </url>",
      ].join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    nodes,
    "</urlset>",
    "",
  ].join("\n");
};

export const fetchBackendResource = async (endpointPath, { timeoutMs = 4500 } = {}) => {
  const apiBase = getApiBaseUrl();
  if (!apiBase) {
    return { status: 0, ok: false, data: null };
  }

  const normalizedPath = endpointPath.startsWith("/") ? endpointPath : `/${endpointPath}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${apiBase}${normalizedPath}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });

    if (!response.ok) {
      return { status: response.status, ok: false, data: null };
    }

    const payload = await response.json();
    return {
      status: response.status,
      ok: true,
      data: payload?.data ?? payload ?? null,
    };
  } catch {
    return { status: 0, ok: false, data: null };
  } finally {
    clearTimeout(timer);
  }
};
