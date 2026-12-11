import { memo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import LoadingState from "@/components/ui/LoadingState";
import EmptyState from "@/components/ui/EmptyState";
import SectionTitle from "@/components/ui/SectionTitle";
import FadeInUp from "@/components/animations/FadeInUp";
import { prefetchRoute } from "@/utils/prefetchRoute";

const formatReadTime = (value) => {
  if (!value) return null;
  const text = String(value).trim();
  if (/min/i.test(text)) {
    return text.toLowerCase();
  }
  return `${text} min read`;
};

const BlogsSection = ({ loadingLatestBlog, latestBlogError, latestBlogs }) => {
  return (
    <section className="section-wrap section-divider">
      <SectionTitle
        title="Blogs"
      />

      <div className="mt-5 sm:mt-6 grid gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
        {loadingLatestBlog && latestBlogs.length === 0 ? (
          <LoadingState message="Loading latest blogs..." cards={3} variant="blog" />
        ) : null}
        {!loadingLatestBlog && latestBlogError && latestBlogs.length === 0 ? (
          <EmptyState title="Latest blog unavailable" message={latestBlogError} />
        ) : null}
        {latestBlogs.length > 0
          ? latestBlogs.slice(0, 3).map((blog, index) => {
              const formattedDate =
                blog.publishedAt || blog.createdAt
                  ? new Date(blog.publishedAt || blog.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "2-digit",
                    })
                  : null;
              const readTimeLabel = formatReadTime(blog.readTime || blog.readingTime);

              return (
                <FadeInUp key={blog._id || blog.slug} delay={index * 0.06}>
                  <article className="group card-craft flex h-full flex-col overflow-hidden rounded-xl border border-black/[0.08] bg-white hover:border-emerald-600/35 dark:border-white/[0.08] dark:bg-[#11141c] dark:hover:border-emerald-500/35">
                    <div className="overflow-hidden border-b border-black/[0.06] bg-slate-50 dark:border-white/[0.08] dark:bg-[#0b0d14]">
                      <img
                        src={
                          blog.imageUrl ||
                          blog.coverImage ||
                          "/images/placeholders/content-placeholder.svg"
                        }
                        alt={blog.title || "Blog cover"}
                        className="aspect-[16/9] w-full object-contain transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                        width={640}
                        height={360}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex flex-wrap items-center gap-2 whitespace-nowrap font-mono text-xs text-slate-600 dark:text-[#8b93a7]">
                        {formattedDate ? <span>{formattedDate}</span> : null}
                        {formattedDate && readTimeLabel ? <span>·</span> : null}
                        {readTimeLabel ? <span>{readTimeLabel}</span> : null}
                      </div>
                      <h3 className="mt-2.5 font-display text-lg font-medium tracking-[-0.01em] text-slate-900 line-clamp-2 transition-colors duration-150 group-hover:text-emerald-700 dark:text-[#eef0f5] dark:group-hover:text-emerald-400">
                        {blog.title}
                      </h3>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-2 dark:text-[#a3a9b8]">
                        {blog.description || blog.excerpt}
                      </p>
                      {(blog.category || (blog.tags && blog.tags[0])) && (
                        <div className="mt-4">
                          <span className="inline-flex items-center rounded-md border border-black/[0.08] bg-slate-50 px-2.5 py-0.5 font-mono text-xs text-slate-700 dark:border-white/[0.08] dark:bg-[#1a1e28] dark:text-[#a3a9b8]">
                            {blog.category || blog.tags[0]}
                          </span>
                        </div>
                      )}
                      {blog.url ? (
                        <a
                          href={blog.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Read article: ${blog.title}`}
                          className="group/link mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 transition-colors duration-150 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
                        >
                          Read Article
                          <ArrowRight size={14} strokeWidth={1.5} className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/link:translate-x-0.5" />
                        </a>
                      ) : (
                        <Link
                          to={`/blog/${blog.slug}`}
                          onMouseEnter={() => prefetchRoute(`/blog/${blog.slug}`)}
                          onFocus={() => prefetchRoute(`/blog/${blog.slug}`)}
                          aria-label={`Read article: ${blog.title}`}
                          className="group/link mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 transition-colors duration-150 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
                        >
                          Read Article
                          <ArrowRight size={14} strokeWidth={1.5} className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/link:translate-x-0.5" />
                        </Link>
                      )}
                    </div>
                  </article>
                </FadeInUp>
              );
            })
          : null}
        {!loadingLatestBlog && !latestBlogError && latestBlogs.length === 0 ? (
          <EmptyState
            title="No blogs yet"
            message="Latest writing will appear here once published."
          />
        ) : null}
      </div>

      <FadeInUp delay={0.1}>
        <div className="mt-6 flex justify-center">
          <Link
            to="/blog"
            onMouseEnter={() => prefetchRoute("/blog")}
            onFocus={() => prefetchRoute("/blog")}
            className="group btn-craft-secondary inline-flex h-10 items-center gap-2 rounded-lg border border-black/[0.10] bg-white px-4 text-sm font-medium text-slate-800 hover:border-emerald-600/35 hover:text-emerald-700 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5] dark:hover:border-emerald-500/35 dark:hover:text-emerald-400"
          >
            Read all articles
            <ArrowRight size={15} strokeWidth={1.5} className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5" />
          </Link>
        </div>
      </FadeInUp>
    </section>
  );
};

const MemoizedBlogsSection = memo(BlogsSection);
MemoizedBlogsSection.displayName = "BlogsSection";

export default MemoizedBlogsSection;
