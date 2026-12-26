/* global process */

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BLOG_POSTS } from "../src/data/blogsData.js";
import { SIGNATURE_PROJECTS } from "../src/data/projectsData.js";
import {
  SITE_URL,
  buildBlogEntry,
  buildProjectEntry,
  fetchBackendResource,
  getApiBaseUrl,
  renderNotFoundHtml,
  renderRouteHtml,
} from "../lib/seoCore.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let cachedBaseHtml = null;

const FALLBACK_SHELL_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Nikhil Agrahari | Full-Stack Developer &amp; SOC Analyst</title>
  <meta name="description" content="Portfolio of Nikhil Agrahari (@nikhilxagr)" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="${SITE_URL}/" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Nikhil Agrahari" />
  <meta property="og:title" content="Nikhil Agrahari | Full-Stack Developer &amp; SOC Analyst" />
  <meta property="og:description" content="Portfolio of Nikhil Agrahari (@nikhilxagr)" />
  <meta property="og:url" content="${SITE_URL}/" />
  <meta property="og:image" content="${SITE_URL}/images/og-home-preview.png" />
  <meta property="og:image:secure_url" content="${SITE_URL}/images/og-home-preview.png" />
  <meta property="og:image:type" content="image/png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="Nikhil Agrahari — Full-Stack Developer working with AI alongside SOC analysis" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:site" content="@nikhilxagr" />
  <meta name="twitter:creator" content="@nikhilxagr" />
  <meta name="twitter:url" content="${SITE_URL}/" />
  <meta name="twitter:title" content="Nikhil Agrahari | Full-Stack Developer &amp; SOC Analyst" />
  <meta name="twitter:description" content="Portfolio of Nikhil Agrahari (@nikhilxagr)" />
  <meta name="twitter:image" content="${SITE_URL}/images/og-home-preview.png" />
  <meta name="twitter:image:alt" content="Nikhil Agrahari — Full-Stack Developer working with AI alongside SOC analysis" />
</head>
<body>
  <div id="root"></div>
  <noscript>
    <header><a href="/">Nikhil Agrahari</a></header>
    <main>
      <h1>Nikhil Agrahari — Full-Stack Developer &amp; SOC Analyst</h1>
      <p>Portfolio of Nikhil Agrahari (@nikhilxagr).</p>
    </main>
  </noscript>
</body>
</html>`;

const loadBaseHtml = async () => {
  if (cachedBaseHtml) return cachedBaseHtml;

  const candidatePaths = [
    path.resolve(__dirname, "../dist/index.html"),
    path.resolve(process.cwd(), "dist/index.html"),
  ];

  for (const filePath of candidatePaths) {
    try {
      const content = await readFile(filePath, "utf8");
      if (content && content.includes('id="root"')) {
        cachedBaseHtml = content;
        return cachedBaseHtml;
      }
    } catch {
      // Try next candidate
    }
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    try {
      const res = await fetch(`${SITE_URL}/index.html`, {
        signal: controller.signal,
        headers: { Accept: "text/html" },
      });
      if (res.ok) {
        const fetchedHtml = await res.text();
        if (fetchedHtml && fetchedHtml.includes('id="root"')) {
          cachedBaseHtml = fetchedHtml;
          return cachedBaseHtml;
        }
      }
    } finally {
      clearTimeout(timer);
    }
  } catch {
    // Fall back to minimal HTML shell
  }

  return FALLBACK_SHELL_HTML;
};

const parseRouteTarget = (req) => {
  const queryType = String(req.query?.type || "").trim().toLowerCase();
  const querySlug = String(req.query?.slug || "").replace(/\/+$/, "").trim();

  if ((queryType === "blog" || queryType === "project") && querySlug) {
    return { type: queryType, slug: querySlug };
  }

  const cleanUrlPath = String(req.url || "").split("?")[0].replace(/\/+$/, "");
  const blogMatch = cleanUrlPath.match(/^\/blog\/([^/]+)$/i);
  if (blogMatch) return { type: "blog", slug: decodeURIComponent(blogMatch[1]) };

  const projectMatch = cleanUrlPath.match(/^\/projects\/([^/]+)$/i);
  if (projectMatch) return { type: "project", slug: decodeURIComponent(projectMatch[1]) };

  return { type: queryType, slug: querySlug };
};

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    res.status(405).send("Method Not Allowed");
    return;
  }

  const { type, slug } = parseRouteTarget(req);
  const baseHtml = await loadBaseHtml();

  if (type === "gone") {
    const gonePath = String(req.query?.path || req.url || "/").split("?")[0];
    const goneHtml = renderNotFoundHtml(baseHtml, gonePath, { isGone: true });
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.setHeader(
      "Cache-Control",
      "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    );
    if (req.method === "HEAD") {
      res.status(410).end();
      return;
    }
    res.status(410).send(goneHtml);
    return;
  }

  if (!slug || (type !== "blog" && type !== "project")) {
    const html = renderNotFoundHtml(baseHtml, req.url || "/");
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60");
    if (req.method === "HEAD") {
      res.status(404).end();
      return;
    }
    res.status(404).send(html);
    return;
  }

  const normalizedSlug = slug.toLowerCase();
  if (type === "project" && normalizedSlug === "fast-feast") {
    const goneHtml = renderNotFoundHtml(baseHtml, "/projects/fast-feast", { isGone: true });
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.setHeader(
      "Cache-Control",
      "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    );
    if (req.method === "HEAD") {
      res.status(410).end();
      return;
    }
    res.status(410).send(goneHtml);
    return;
  }
  const apiEndpoint =
    type === "blog"
      ? `/blogs/${encodeURIComponent(normalizedSlug)}`
      : `/projects/${encodeURIComponent(normalizedSlug)}`;

  const staticFallback =
    type === "blog"
      ? BLOG_POSTS.find((item) => item.slug === normalizedSlug) || null
      : SIGNATURE_PROJECTS.find((item) => item.slug === normalizedSlug) || null;

  const hasApiBase = Boolean(getApiBaseUrl());
  const apiResult = hasApiBase
    ? await fetchBackendResource(apiEndpoint, { timeoutMs: 4500 })
    : { status: 0, ok: false, data: null };

  const resolvedItem =
    apiResult.ok && apiResult.data && apiResult.data.status !== "draft"
      ? staticFallback
        ? { ...staticFallback, ...apiResult.data }
        : apiResult.data
      : staticFallback;

  if (resolvedItem) {
    const entry =
      type === "blog"
        ? buildBlogEntry(resolvedItem, SITE_URL)
        : buildProjectEntry(resolvedItem, SITE_URL);

    const html = renderRouteHtml(baseHtml, entry);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader(
      "Cache-Control",
      "public, max-age=0, s-maxage=300, stale-while-revalidate=3600",
    );
    if (req.method === "HEAD") {
      res.status(200).end();
      return;
    }
    res.status(200).send(html);
    return;
  }

  // Backend temporarily unreachable/timed out on an unknown slug: let React shell load without caching a false 404
  if (hasApiBase && (apiResult.status === 0 || apiResult.status >= 500)) {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("X-Robots-Tag", "noindex");
    res.setHeader("Cache-Control", "no-store");
    if (req.method === "HEAD") {
      res.status(200).end();
      return;
    }
    res.status(200).send(baseHtml);
    return;
  }

  const reqPath = `/${type === "blog" ? "blog" : "projects"}/${normalizedSlug}`;
  const notFoundHtml = renderNotFoundHtml(baseHtml, reqPath);
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  res.setHeader(
    "Cache-Control",
    "public, max-age=0, s-maxage=60, stale-while-revalidate=300",
  );
  if (req.method === "HEAD") {
    res.status(404).end();
    return;
  }
  res.status(404).send(notFoundHtml);
}
