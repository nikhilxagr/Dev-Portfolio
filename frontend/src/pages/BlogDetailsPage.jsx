import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { handleBackToCollectionClick } from "../utils/navigationState";
import { ArrowLeft, ExternalLink } from "lucide-react";
import FadeInUp from "@/components/animations/FadeInUp";
import LoadingState from "@/components/ui/LoadingState";
import ErrorState from "@/components/ui/ErrorState";
import EmptyState from "@/components/ui/EmptyState";
import SeoHead from "@/components/seo/SeoHead";
import { getBlogBySlug } from "@/services/blogs.service";
import { getErrorMessage } from "@/services/api";
import { mergeStaticAndApiContent } from "@/services/contentMerge";
import { createBlogPostingSchema, createBreadcrumbSchema } from "@/utils/seo";
import { extractMarkdownHeadings } from "@/utils/slugify";
import { findCachedBlogBySlug } from "@/utils/clientCache";
import { lazyWithRetry } from "@/utils/lazyWithRetry";
import { BLOG_POSTS as BLOG_LINKS } from "@/data/blogsData";
import SystemDesignArticleView from "@/components/system-design/SystemDesignArticleView";
import UberSystemDesignView from "@/components/system-design/UberSystemDesignView";
import {
  SYSTEM_DESIGNS,
  getSystemDesignById,
  getSystemDesignArticleById,
} from "@/data/systemDesignData";

const ArticleMarkdownRenderer = lazyWithRetry(
  () => import("@/components/blog/ArticleMarkdownRenderer"),
);

const BlogDetailsPage = () => {
  const { slug } = useParams();

  const system = useMemo(() => {
    return getSystemDesignById(slug) || null;
  }, [slug]);

  if (system) {
    const article = getSystemDesignArticleById(system.id);
    const currentIndex = SYSTEM_DESIGNS.findIndex((s) => s.id === system.id);
    const prevSystem = currentIndex > 0 ? SYSTEM_DESIGNS[currentIndex - 1] : null;
    const nextSystem =
      currentIndex < SYSTEM_DESIGNS.length - 1
        ? SYSTEM_DESIGNS[currentIndex + 1]
        : null;

    if (article) {
      if (article.template === "uber") {
        return (
          <UberSystemDesignView
            system={system}
            prevSystem={prevSystem}
            nextSystem={nextSystem}
            backUrl="/blog"
            backLabel="Back to Engineering Docs"
            baseRoute="/blog"
          />
        );
      }

      return (
        <SystemDesignArticleView
          system={system}
          article={article}
          prevSystem={prevSystem}
          nextSystem={nextSystem}
          backUrl="/blog"
          backLabel="Back to Engineering Docs"
          baseRoute="/blog"
        />
      );
    }

    return <StandardBlogDetails slug={slug} />;
  }

  return <StandardBlogDetails slug={slug} />;
};

const StandardBlogDetails = ({ slug }) => {
  const staticBlog = useMemo(
    () => BLOG_LINKS.find((item) => item.slug === slug) || null,
    [slug],
  );
  const initialBlog = useMemo(() => {
    const cached = findCachedBlogBySlug(slug);
    if (cached) {
      return mergeStaticAndApiContent(staticBlog, cached);
    }
    return staticBlog;
  }, [slug, staticBlog]);
  const [blog, setBlog] = useState(initialBlog);
  const [loading, setLoading] = useState(!initialBlog);
  const [error, setError] = useState("");
  const fallbackImage = "/images/placeholders/content-placeholder.svg";
  const previewImage = blog?.imageUrl || fallbackImage;
  const localWebpImage =
    previewImage.startsWith("/images/") && previewImage.endsWith(".png")
      ? previewImage.replace(/\.png$/i, ".webp")
      : "";

  const navigate = useNavigate();
  const location = useLocation();

  const handleImageError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = fallbackImage;
  };

  const loadBlog = useCallback(
    async (withSkeleton = false) => {
      if (withSkeleton) {
        setLoading(true);
      }

      setError("");

      try {
        const response = await getBlogBySlug(slug);
        const mergedBlog = response.data
          ? mergeStaticAndApiContent(staticBlog, response.data)
          : initialBlog || null;
        setBlog(mergedBlog);
      } catch (requestError) {
        if (initialBlog) {
          setBlog(initialBlog);
        } else {
          setError(
            getErrorMessage(requestError, "Unable to load this article."),
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [initialBlog, slug, staticBlog],
  );

  useEffect(() => {
    setBlog(initialBlog);
    setError("");
    setLoading(!initialBlog);
    loadBlog(false).catch(() => undefined);

    const refresh = () => loadBlog(false).catch(() => undefined);
    window.addEventListener("portfolio:cms-updated", refresh);
    window.addEventListener("online", refresh);
    let channel = null;
    if ("BroadcastChannel" in window) {
      try {
        channel = new BroadcastChannel("portfolio_cms_sync");
        channel.onmessage = refresh;
      } catch {
        channel = null;
      }
    }
    return () => {
      window.removeEventListener("portfolio:cms-updated", refresh);
      window.removeEventListener("online", refresh);
      if (channel) channel.close();
    };
  }, [initialBlog, loadBlog]);

  const rawDate = blog?.publishedAt || blog?.createdAt || "";
  const modifiedDate = blog?.updatedAt || rawDate;
  const parsedDate = rawDate ? new Date(rawDate) : null;
  const formattedDate =
    parsedDate && !Number.isNaN(parsedDate.getTime())
      ? parsedDate.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "Published";
  const readTime = blog?.readTime || "";
  const canonicalPath = `/blog/${blog?.slug || slug || ""}`;
  const publishedTime =
    rawDate && !Number.isNaN(new Date(rawDate).getTime())
      ? new Date(rawDate).toISOString()
      : undefined;
  const modifiedTime =
    modifiedDate && !Number.isNaN(new Date(modifiedDate).getTime())
      ? new Date(modifiedDate).toISOString()
      : undefined;
  const blogSchema = blog ? createBlogPostingSchema(blog, canonicalPath) : null;
  const tocItems = useMemo(
    () => extractMarkdownHeadings(blog?.content || ""),
    [blog?.content],
  );

  return (
    <section className="section-wrap pt-6 sm:pt-8 pb-16">
      <div className="w-full">
        {loading ? (
          <LoadingState
            message="Loading article..."
            cards={1}
            variant="details"
          />
        ) : null}
        {!loading && error ? (
          <ErrorState message={error} onRetry={() => loadBlog(true)} />
        ) : null}
        {!loading && !error && !blog ? (
          <EmptyState
            title="Article not found"
            message="The requested article does not exist."
          />
        ) : null}

        {!loading && !error && blog ? (
          <>
            <SeoHead
              title={blog.seoTitle || blog.title}
              description={
                blog.metaDescription || blog.excerpt || blog.subtitle || blog.content
              }
              pathname={canonicalPath}
              image={previewImage}
              imageAlt={`${blog.title} cover`}
              type="article"
              publishedTime={publishedTime}
              modifiedTime={modifiedTime}
              keywords={[
                ...(Array.isArray(blog.tags) ? blog.tags : []),
                "Nikhil blog",
                "Nikhil portfolio",
              ]}
              jsonLd={[
                createBreadcrumbSchema([
                  { name: "Home", path: "/" },
                  { name: "Blog", path: "/blog" },
                  { name: blog.title, path: canonicalPath },
                ]),
                blogSchema,
              ]}
            />

            <div className="mb-6 flex items-center justify-between gap-3">
              <Link
                to="/blog"
                onClick={(event) =>
                  handleBackToCollectionClick(
                    event,
                    navigate,
                    location.pathname,
                    "/blog",
                    "/blog",
                  )
                }
                className="group btn-craft-secondary inline-flex items-center gap-2 rounded-lg border border-black/[0.08] bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:border-emerald-600/35 hover:text-slate-950 sm:text-sm dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-emerald-500/35 dark:hover:text-[#eef0f5]"
              >
                <ArrowLeft size={16} strokeWidth={1.5} className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-0.5" />
                Back to Blog
              </Link>

              <span className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                {blog.source || "Notes"}
              </span>
            </div>

            <article className="space-y-6">
              <header className="rounded-2xl border border-black/[0.08] bg-white p-6 sm:p-8 dark:border-white/[0.08] dark:bg-[#11141c]">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                    <span className="font-medium text-emerald-700 dark:text-emerald-400">
                      {blog.source || "Portfolio"}
                    </span>
                    <span>·</span>
                    <span>{formattedDate}</span>
                    {readTime ? (
                      <>
                        <span>·</span>
                        <span>{readTime}</span>
                      </>
                    ) : null}
                  </div>

                  <h1 className="mt-3 font-serif text-3xl font-normal tracking-[0.01em] leading-[1.14] text-slate-900 sm:text-4xl lg:text-[2.65rem] dark:text-[#eef0f5]">
                    {blog.title}
                  </h1>

                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-[#a3a9b8]">
                    {blog.subtitle ||
                      blog.excerpt ||
                      "Technical notes and implementation lessons from recent builds."}
                  </p>

                  {blog.subtitle && blog.excerpt && blog.excerpt !== blog.subtitle ? (
                    <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-[#7a8296]">
                      {blog.excerpt}
                    </p>
                  ) : null}

                  {blog.tags?.length ? (
                    <div className="mt-5 flex flex-wrap gap-1.5 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
                      {blog.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-black/[0.08] bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-700 dark:border-white/[0.08] dark:bg-[#1a1e28] dark:text-[#a3a9b8]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  {blog.url ? (
                    <a
                      href={blog.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group btn-craft-primary mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-medium text-white hover:bg-emerald-800 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                    >
                      Read Original Article
                      <ExternalLink size={15} strokeWidth={1.5} className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  ) : null}
                </header>

              <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-slate-100 dark:border-white/[0.08] dark:bg-[#0b0d14]">
                  <picture>
                    {localWebpImage ? (
                      <source srcSet={localWebpImage} type="image/webp" />
                    ) : null}
                    <img
                      src={previewImage}
                      alt={`${blog.title} cover`}
                      className="max-h-[460px] w-full object-contain"
                      width={1280}
                      height={720}
                      loading="eager"
                      decoding="async"
                      fetchPriority="high"
                      onError={handleImageError}
                    />
                  </picture>
                </div>

              <FadeInUp delay={0.08}>
                {tocItems.length >= 2 ? (
                  <nav
                    aria-label="Table of contents"
                    className="mb-6 rounded-2xl border border-black/[0.08] bg-white p-5 sm:p-6 dark:border-white/[0.08] dark:bg-[#11141c]"
                  >
                    <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-[#eef0f5]">
                      On this page
                    </h2>
                    <ul className="mt-3 space-y-1.5">
                      {tocItems.map((item) => (
                        <li
                          key={item.id}
                          className={item.level === 3 ? "pl-4" : ""}
                        >
                          <a
                            href={`#${item.id}`}
                            className="inline-block text-sm text-slate-600 transition-colors hover:text-emerald-700 dark:text-[#a3a9b8] dark:hover:text-emerald-400"
                          >
                            {item.text}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                ) : null}

                <div className="rounded-2xl border border-black/[0.08] bg-white p-6 sm:p-8 dark:border-white/[0.08] dark:bg-[#11141c]">
                  {blog.content ? (
                    <Suspense
                      fallback={
                        <p className="whitespace-pre-line text-sm leading-7 text-slate-700 sm:text-base sm:leading-8 dark:text-[#d1d5df]">
                          {blog.content}
                        </p>
                      }
                    >
                      <ArticleMarkdownRenderer content={blog.content} />
                    </Suspense>
                  ) : (
                    <p className="text-sm leading-7 text-slate-700 sm:text-base sm:leading-8 dark:text-[#d1d5df]">
                      Detailed notes will be added soon for this article.
                    </p>
                  )}
                </div>
              </FadeInUp>
            </article>
          </>
        ) : null}
      </div>
    </section>
  );
};

export default BlogDetailsPage;
