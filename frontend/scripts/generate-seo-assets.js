/* global process */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  SITE_URL,
  buildSitemapEntries,
  createSitemapXml,
} from "../lib/seoCore.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const publicDir = path.resolve(__dirname, "../public");
const sitemapPath = path.resolve(publicDir, "sitemap.xml");
const robotsPath = path.resolve(publicDir, "robots.txt");

const createRobotsTxt = () => {
  return [
    "User-agent: Twitterbot",
    "Allow: /",
    "Allow: /images/",
    "",
    "User-agent: facebookexternalhit",
    "Allow: /",
    "Allow: /images/",
    "",
    "User-agent: LinkedInBot",
    "Allow: /",
    "Allow: /images/",
    "",
    "User-agent: WhatsApp",
    "Allow: /",
    "Allow: /images/",
    "",
    "User-agent: *",
    "Allow: /",
    "Allow: /images/",
    "Disallow: /admin",
    "Disallow: /api",
    "Disallow: /auth",
    "Disallow: /login",
    "Disallow: /profile",
    "Disallow: /ai",
    "Disallow: /payment/success",
    "Disallow: /receipts",
    "",
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    "",
  ].join("\n");
};

const run = async () => {
  await mkdir(publicDir, { recursive: true });

  const entries = buildSitemapEntries();
  const sitemapXml = createSitemapXml(entries, SITE_URL);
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
