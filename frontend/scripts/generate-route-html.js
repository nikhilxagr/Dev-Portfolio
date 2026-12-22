/* global process */

import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  ROUTE_META,
  buildDynamicRouteMeta,
  renderRouteHtml,
} from "../lib/seoCore.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, "../dist");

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

  // Ensure /sitemap.xml misses static CDN filesystem on Vercel so it routes to /api/sitemap
  await rm(path.resolve(distDir, "sitemap.xml"), { force: true });

  console.log(`[seo] Generated ${count} static per-route HTML files in dist/.`);
};

run().catch((err) => {
  console.error("[seo] Failed to generate per-route HTML:", err);
  process.exit(1);
});
