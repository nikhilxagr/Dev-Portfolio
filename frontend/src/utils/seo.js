import { PERSON_ENTITY, SEO_DEFAULTS } from "@/constants/seoConfig";

const trimTrailingSlash = (value = "") => value.replace(/\/+$/, "");

const normalizePath = (pathname = "/") => {
  if (!pathname) {
    return "/";
  }

  return pathname.startsWith("/") ? pathname : `/${pathname}`;
};

const toSchemaArray = (value) => {
  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }

  return value ? [value] : [];
};

export const getSiteUrl = () => {
  const runtimeSiteUrl =
    import.meta.env.VITE_SITE_URL ||
    import.meta.env.SITE_URL ||
    SEO_DEFAULTS.siteUrl;
  return trimTrailingSlash(runtimeSiteUrl);
};

export const buildCanonicalUrl = (pathname = "/") => {
  const siteUrl = getSiteUrl();
  const normalizedPath = normalizePath(pathname);
  const cleanedPath =
    normalizedPath === "/" ? "/" : trimTrailingSlash(normalizedPath);
  return `${siteUrl}${cleanedPath}`;
};

export const toAbsoluteUrl = (pathOrUrl = "") => {
  if (!pathOrUrl) {
    return buildCanonicalUrl("/");
  }

  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }

  return `${getSiteUrl()}${normalizePath(pathOrUrl)}`;
};

export const toMetaDescription = (
  text,
  fallback = SEO_DEFAULTS.defaultDescription,
) => {
  const source = (text || fallback || "").replace(/\s+/g, " ").trim();
  return source.slice(0, 160);
};

const toIsoDate = (value) => {
  if (!value) {
    return undefined;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return undefined;
  }

  return parsed.toISOString();
};

export const createPersonSchema = () => {
  const siteUrl = getSiteUrl();

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${siteUrl}/#person`,
    name: PERSON_ENTITY.name,
    alternateName: Array.from(
      new Set([
        ...(Array.isArray(PERSON_ENTITY.alternateName)
          ? PERSON_ENTITY.alternateName
          : [PERSON_ENTITY.alternateName]),
        "Nikhil Agrahari Lucknow",
        "Nikhil Agrahari Prayagraj",
      ].filter(Boolean)),
    ),
    jobTitle: PERSON_ENTITY.jobTitle,
    description: PERSON_ENTITY.description,
    email: PERSON_ENTITY.email,
    telephone: PERSON_ENTITY.telephone,
    url: siteUrl,
    image: toAbsoluteUrl(SEO_DEFAULTS.defaultImage),
    areaServed: [
      { "@type": "AdministrativeArea", name: "Lucknow" },
      { "@type": "AdministrativeArea", name: "Prayagraj" },
      { "@type": "AdministrativeArea", name: "Uttar Pradesh" },
      { "@type": "Country", name: "India" },
    ],
    knowsAbout: [
      "Full Stack Web Development",
      "MERN Stack (MongoDB, Express, React, Node.js)",
      "Database Design (MongoDB & SQL)",
      "Software Testing & System Design",
      "Application Security & AppSec",
      "Secure Coding & Penetration Testing",
      "AI Web Integration & Automation",
      "RESTful API & GraphQL Design",
      "Tailwind CSS & Modern UI/UX",
    ],
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: PERSON_ENTITY.alumniOf,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Lucknow",
        addressRegion: "Uttar Pradesh",
        addressCountry: "India",
      },
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: PERSON_ENTITY.addressLocality,
      addressRegion: PERSON_ENTITY.addressRegion,
      addressCountry: PERSON_ENTITY.addressCountry,
    },
    sameAs: PERSON_ENTITY.sameAs,
  };
};

export const createProfessionalServiceSchema = () => {
  const siteUrl = getSiteUrl();

  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "Nikhil Agrahari — Full-Stack & AppSec Engineering",
    image: toAbsoluteUrl(SEO_DEFAULTS.defaultImage),
    url: siteUrl,
    telephone: PERSON_ENTITY.telephone,
    email: PERSON_ENTITY.email,
    priceRange: "$$",
    description:
      "Full-stack web development using React, Node.js, Express, and MongoDB, REST API architecture, and application security assessments in Lucknow and Prayagraj.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Lucknow",
      addressRegion: "Uttar Pradesh",
      addressCountry: "India",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 26.8467,
      longitude: 80.9462,
    },
    areaServed: [
      { "@type": "City", name: "Lucknow" },
      { "@type": "City", name: "Prayagraj" },
      { "@type": "State", name: "Uttar Pradesh" },
      { "@type": "Country", name: "India" },
    ],
    knowsLanguage: ["English", "Hindi"],
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "09:00",
      closes: "21:00",
    },
  };
};

export const createWebSiteSchema = () => {
  const siteUrl = getSiteUrl();

  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: SEO_DEFAULTS.brandName,
    alternateName: ["nikhilxagr", "Nikhil Agrahari Portfolio"],
    url: `${siteUrl}/`,
    inLanguage: "en-IN",
    publisher: {
      "@id": `${siteUrl}/#person`,
    },
  };
};

export const createSiteNavigationSchema = () => {
  const siteUrl = getSiteUrl();

  const navItems = [
    {
      name: "About",
      url: `${siteUrl}/about`,
      description: "About Nikhil Agrahari — 3rd-year BCA student at BBDU Lucknow, full-stack MERN developer, and application security practitioner.",
    },
    {
      name: "Skills",
      url: `${siteUrl}/skills`,
      description: "Core technical skills across React, Node.js, Express, MongoDB, Python, OWASP Top 10 security, and system tooling.",
    },
    {
      name: "Projects",
      url: `${siteUrl}/projects`,
      description: "Full-stack web and AI projects including WhatsApp Clone, VISTAGRAM, Kanoon-Mate, Smart LMS, SmartMess, and InTube.",
    },
    {
      name: "Journey",
      url: `${siteUrl}/journey`,
      description: "Milestones, internships, hackathons, certifications, open-source contributions, and workshops.",
    },
    {
      name: "Services",
      url: `${siteUrl}/services`,
      description: "Freelance frontend, backend, and full-stack MERN web development services with transparent pricing and turnaround.",
    },
    {
      name: "Contact",
      url: `${siteUrl}/contact`,
      description: "Get in touch for software engineering internships, freelance web builds, or technical collaboration.",
    },
  ];

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Site Navigation Elements",
    description: "Main site navigation sections for Nikhil Agrahari",
    itemListElement: navItems.map((item, index) => ({
      "@type": "SiteNavigationElement",
      position: index + 1,
      name: item.name,
      description: item.description,
      url: item.url,
    })),
  };
};

export const createBreadcrumbSchema = (items = []) => {
  const cleanedItems = items.filter((item) => item?.name && item?.path);

  if (cleanedItems.length === 0) {
    return null;
  }

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: cleanedItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path),
    })),
  };
};

export const createItemListSchema = ({
  name,
  description,
  path,
  items = [],
}) => {
  const entries = items
    .filter((item) => item?.name && item?.path)
    .map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: buildCanonicalUrl(item.path),
    }));

  if (entries.length === 0) {
    return null;
  }

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    description,
    url: buildCanonicalUrl(path),
    itemListElement: entries,
  };
};

export const createBlogPostingSchema = (blog, pathname) => {
  if (!blog?.title) {
    return null;
  }

  const isSystemDesign =
    blog.category === "System Design" || blog.source === "System Design";
  const canonicalUrl = buildCanonicalUrl(pathname);

  return {
    "@context": "https://schema.org",
    "@type": isSystemDesign ? "TechArticle" : "BlogPosting",
    headline: blog.title,
    description: toMetaDescription(
      blog.metaDescription || blog.excerpt || blog.subtitle || blog.content,
    ),
    image: [toAbsoluteUrl(blog.imageUrl || SEO_DEFAULTS.defaultImage)],
    url: canonicalUrl,
    inLanguage: "en",
    articleSection: blog.category || blog.source || "Engineering",
    datePublished: toIsoDate(blog.publishedAt || blog.createdAt),
    dateModified: toIsoDate(
      blog.updatedAt || blog.publishedAt || blog.createdAt,
    ),
    author: {
      "@type": "Person",
      name: PERSON_ENTITY.name,
      url: getSiteUrl(),
    },
    publisher: {
      "@type": "Person",
      name: PERSON_ENTITY.name,
      logo: {
        "@type": "ImageObject",
        url: toAbsoluteUrl(SEO_DEFAULTS.defaultImage),
      },
    },
    keywords: Array.isArray(blog.tags) ? blog.tags.join(", ") : undefined,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
  };
};

export const createProjectSchema = (project, pathname) => {
  if (!project?.title) {
    return null;
  }

  const schemaType = project.githubUrl ? "SoftwareSourceCode" : "CreativeWork";

  return {
    "@context": "https://schema.org",
    "@type": schemaType,
    name: project.title,
    description: toMetaDescription(
      project.metaDescription || project.description || project.solutionSummary,
    ),
    image: toAbsoluteUrl(project.imageUrl || SEO_DEFAULTS.defaultImage),
    url: buildCanonicalUrl(pathname),
    keywords: Array.isArray(project.techStack)
      ? project.techStack.join(", ")
      : undefined,
    programmingLanguage: Array.isArray(project.techStack)
      ? project.techStack.slice(0, 8)
      : undefined,
    codeRepository: project.githubUrl || undefined,
    creator: {
      "@type": "Person",
      name: PERSON_ENTITY.name,
    },
  };
};

export const normalizeJsonLd = (jsonLd) => toSchemaArray(jsonLd);
