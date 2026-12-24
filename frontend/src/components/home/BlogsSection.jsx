import { memo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import LoadingState from "@/components/ui/LoadingState";
import EmptyState from "@/components/ui/EmptyState";
import EditorialThumbnail from "@/components/ui/EditorialThumbnail";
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

const BlogsSection = ({ loadingLatestBlog, latestBlogError, latestBlogs = [] }) => {
  const displayedBlogs = latestBlogs.slice(0, 3);

  return (
    <section
      aria-labelledby="home-writing-heading"
      className="mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6 sm:pb-12 lg:px-10"
    >
      {/* Editorial Section Bar */}
      <div className="flex items-center justify-between border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
        <h2
          id="home-writing-heading"
          className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]"
        >
          Writing
        </h2>

        <Link
          to="/blog"
          onMouseEnter={() => prefetchRoute("/blog")}
          onFocus={() => prefetchRoute("/blog")}
          className="group inline-flex items-center gap-1.5 rounded px-1 py-0.5 font-mono text-xs text-slate-600 transition-colors duration-150 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 sm:text-sm dark:text-[#a3a9b8] dark:hover:text-[#eef0f5]"
        >
          <span>All articles</span>
          <ArrowRight size={14} strokeWidth={1.5} className="btn-icon-right" />
        </Link>
      </div>

      <div className="mt-2">
        {loadingLatestBlog && latestBlogs.length === 0 ? (
          <LoadingState message="Loading latest blogs..." cards={3} variant="blog" />
        ) : null}

        {!loadingLatestBlog && latestBlogError && latestBlogs.length === 0 ? (
          <div className="py-6">
            <EmptyState title="Latest blog unavailable" message={latestBlogError} />
          </div>
        ) : null}

        {displayedBlogs.length > 0 ? (
          <div className="divide-y divide-dashed divide-black/[0.10] dark:divide-white/[0.12]">
            {displayedBlogs.map((blog, index) => {
              const indexLabel = String(index + 1).padStart(2, "0");
              const categoryLabel =
                (Array.isArray(blog.tags) && blog.tags[0]) ||
                blog.category ||
                blog.source ||
                "Article";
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
                <FadeInUp key={blog._id || blog.slug} delay={index * 0.04}>
                  <Link
                    to={`/blog/${blog.slug}`}
                    onMouseEnter={() => prefetchRoute(`/blog/${blog.slug}`)}
                    onFocus={() => prefetchRoute(`/blog/${blog.slug}`)}
                    className="group block py-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  >
                    <div className="flex items-start justify-between gap-4 sm:gap-6">
                      {/* Left Text Column (compact BlogCard reference) */}
                      <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-5">
                        <span className="hidden pt-1 font-mono text-xs font-medium tabular-nums text-slate-400 transition-colors duration-150 group-hover:text-emerald-700 sm:inline dark:text-[#5e667b] dark:group-hover:text-emerald-400">
                          {indexLabel}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                            {categoryLabel}
                          </p>

                          <h3 className="mt-1.5 font-serif text-xl font-normal leading-snug tracking-[0.01em] text-slate-900 line-clamp-2 transition-colors duration-150 group-hover:text-emerald-700 sm:text-[23px] dark:text-[#eef0f5] dark:group-hover:text-emerald-400">
                            {blog.title}
                          </h3>

                          <p className="mt-2 text-sm leading-[1.7] text-slate-600 line-clamp-2 dark:text-[#a3a9b8]">
                            {blog.excerpt || blog.description}
                          </p>

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                            <div className="flex items-center gap-2 whitespace-nowrap">
                              {formattedDate ? <span>{formattedDate}</span> : null}
                              {formattedDate && readTimeLabel ? <span>·</span> : null}
                              {readTimeLabel ? <span>{readTimeLabel}</span> : null}
                            </div>

                            <span className="inline-flex items-center gap-1 font-sans text-xs font-medium text-slate-800 underline decoration-black/25 underline-offset-4 transition-colors duration-150 group-hover:text-emerald-700 group-hover:decoration-emerald-600 dark:text-[#d1d5df] dark:decoration-white/25 dark:group-hover:text-emerald-400 dark:group-hover:decoration-emerald-400">
                              Read note
                              <ArrowRight size={13} strokeWidth={1.5} className="btn-icon-right" />
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right Compact Preview Image */}
                      <EditorialThumbnail
                        src={blog.imageUrl || blog.coverImage}
                        alt={blog.title || "Article preview"}
                        fit="contain"
                      />
                    </div>
                  </Link>
                </FadeInUp>
              );
            })}
          </div>
        ) : null}

        {!loadingLatestBlog && !latestBlogError && latestBlogs.length === 0 ? (
          <div className="py-6">
            <EmptyState
              title="No blogs yet"
              message="Latest writing will appear here once published."
            />
          </div>
        ) : null}
      </div>
    </section>
  );
};

const MemoizedBlogsSection = memo(BlogsSection);
MemoizedBlogsSection.displayName = "BlogsSection";

export default MemoizedBlogsSection;
