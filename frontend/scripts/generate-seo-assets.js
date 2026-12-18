/* global process */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BLOG_POSTS as BLOG_LINKS } from "../src/data/blogsData.js";
import { SIGNATURE_PROJECTS } from "../src/data/projectsData.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const siteUrlRaw =
  process.env.SITE_URL ||
  process.env.VITE_SITE_URL ||
  "https://nikhilxagr.vercel.app";
const siteUrl = siteUrlRaw.replace(/\/+$/, "");

const publicDir = path.resolve(__dirname, "../public");
const sitemapPath = path.resolve(publicDir, "sitemap.xml");
const robotsPath = path.resolve(publicDir, "robots.txt");

const staticPages = [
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
  {
    path: "/terms-and-conditions",
    changefreq: "yearly",
    priority: "0.2",
  },
  { path: "/cancellation-policy", changefreq: "yearly", priority: "0.2" },
  { path: "/delivery-policy", changefreq: "yearly", priority: "0.2" },
];

const escapeXml = (value = "") =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const withAbsoluteUrl = (pathname) =>
  `${siteUrl}${pathname === "/" ? "/" : pathname}`;

const buildSitemapEntries = () => {
  const today = new Date().toISOString();

  const blogEntries = BLOG_LINKS.filter((item) => item?.slug).map((blog) => ({
    path: `/blog/${blog.slug}`,
    changefreq: blog.source === "System Design" ? "weekly" : "monthly",
    priority: blog.source === "System Design" ? "0.85" : "0.65",
    lastmod: blog.updatedAt || blog.publishedAt || today,
  }));

  const projectEntries = SIGNATURE_PROJECTS.filter((item) => item?.slug).map(
    (project) => ({
      path: `/projects/${project.slug}`,
      changefreq: "monthly",
      priority: "0.6",
      lastmod: project.updatedAt || project.createdAt || today,
    }),
  );

  const staticEntries = staticPages.map((page) => ({
    ...page,
    lastmod: today,
  }));

  const deduped = new Map();

  [...staticEntries, ...blogEntries, ...projectEntries].forEach((entry) => {
    deduped.set(entry.path, entry);
  });

  return Array.from(deduped.values());
};

const createSitemapXml = (entries) => {
  const nodes = entries
    .map((entry) => {
      const loc = escapeXml(withAbsoluteUrl(entry.path));
      const lastmod = new Date(entry.lastmod).toISOString();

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

const createRobotsTxt = () => {
  return [
    "User-agent: Twitterbot",
    "Allow: /",
    "",
    "User-agent: *",
    "Allow: /",
    "Disallow: /admin",
    "Disallow: /api",
    "Disallow: /payment/success",
    "Disallow: /receipts",
    "",
    `Sitemap: ${siteUrl}/sitemap.xml`,
    "",
  ].join("\n");
};

const run = async () => {
  await mkdir(publicDir, { recursive: true });

  const entries = buildSitemapEntries();
  const sitemapXml = createSitemapXml(entries);
  const robotsTxt = createRobotsTxt();

  await Promise.all([
    writeFile(sitemapPath, sitemapXml, "utf8"),
    writeFile(robotsPath, robotsTxt, "utf8"),
  ]);

  console.log(`[seo] Generated sitemap with ${entries.length} URLs.`);
  console.log("[seo] Generated robots.txt.");
};

run().catch((error) => {
  console.error("[seo] Failed to generate SEO assets:", error);
  process.exit(1);
});
