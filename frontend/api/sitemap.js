import {
  SITE_URL,
  buildSitemapEntries,
  createSitemapXml,
  fetchBackendResource,
} from "../lib/seoCore.js";

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    res.status(405).send("Method Not Allowed");
    return;
  }

  const [blogsResult, projectsResult] = await Promise.all([
    fetchBackendResource("/blogs?limit=100", { timeoutMs: 4500 }),
    fetchBackendResource("/projects?limit=100", { timeoutMs: 4500 }),
  ]);

  const dynamicBlogs = Array.isArray(blogsResult.data) ? blogsResult.data : [];
  const dynamicProjects = Array.isArray(projectsResult.data) ? projectsResult.data : [];

  const entries = buildSitemapEntries({ dynamicBlogs, dynamicProjects });
  const xml = createSitemapXml(entries, SITE_URL);

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    "public, max-age=0, s-maxage=1800, stale-while-revalidate=86400",
  );

  if (req.method === "HEAD") {
    res.status(200).end();
    return;
  }

  res.status(200).send(xml);
}
