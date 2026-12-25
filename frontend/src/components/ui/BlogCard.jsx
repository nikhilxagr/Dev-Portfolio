import { memo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import EditorialThumbnail from "@/components/ui/EditorialThumbnail";
import { prefetchRoute } from "@/utils/prefetchRoute";

const formatReadTime = (value) => {
  const text = String(value || "4 min read").trim();
  return /min/i.test(text) ? text.toLowerCase() : `${text} min read`;
};

const BlogCard = ({
  blog,
  index = 0,
  className = "",
  priority = false,
}) => {
  const rawDate = blog.createdAt || blog.publishedAt || "";
  const parsedDate = rawDate ? new Date(rawDate) : null;
  const formattedDate =
    parsedDate && !Number.isNaN(parsedDate.getTime())
      ? parsedDate.toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        })
      : "Recent Note";
  const readTime = formatReadTime(blog.readTime || blog.readingTime);
  const previewImage = blog.imageUrl || blog.coverImage;
  const indexStr = String(index + 1).padStart(2, "0");

  const categoryName =
    (Array.isArray(blog.tags) && blog.tags[0]) ||
    blog.category ||
    blog.source ||
    "Article";

  return (
    <Link
      to={`/blog/${blog.slug}`}
      onMouseEnter={() => prefetchRoute(`/blog/${blog.slug}`)}
      onFocus={() => prefetchRoute(`/blog/${blog.slug}`)}
      className={`group block py-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${className}`}
    >
      <div className="flex items-start justify-between gap-4 sm:gap-6">
        {/* Left Column: Index + Title + Excerpt + Meta */}
        <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-5">
          <span className="hidden pt-1 font-mono text-xs font-medium tabular-nums text-slate-400 transition-colors duration-150 group-hover:text-emerald-700 sm:inline dark:text-[#5e667b] dark:group-hover:text-emerald-400">
            {indexStr}
          </span>

          <div className="min-w-0 flex-1">
            <p className="font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {categoryName}
            </p>

            <h3 className="mt-1.5 font-serif text-xl font-normal leading-snug tracking-[0.01em] text-slate-900 line-clamp-2 transition-colors duration-150 group-hover:text-emerald-700 sm:text-[23px] dark:text-[#eef0f5] dark:group-hover:text-emerald-400">
              {blog.title}
            </h3>

            <p className="mt-2 text-sm leading-[1.7] text-slate-600 line-clamp-2 dark:text-[#a3a9b8]">
              {blog.excerpt || blog.description || blog.content}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-slate-500 dark:text-[#7a8296]">
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span>{formattedDate}</span>
                <span>·</span>
                <span>{readTime}</span>
              </div>

              <span className="inline-flex items-center gap-1 font-sans text-xs font-medium text-slate-800 underline decoration-black/25 underline-offset-4 transition-colors duration-150 group-hover:text-emerald-700 group-hover:decoration-emerald-600 dark:text-[#d1d5df] dark:decoration-white/25 dark:group-hover:text-emerald-400 dark:group-hover:decoration-emerald-400">
                <span>Read note</span>
                <ArrowRight size={13} strokeWidth={1.5} className="btn-icon-right" />
              </span>
            </div>
          </div>
        </div>

        {/* Right Compact Preview Image */}
        <EditorialThumbnail
          src={previewImage}
          alt={blog.title || "Article preview"}
          fit="contain"
          priority={priority}
        />
      </div>
    </Link>
  );
};

const MemoizedBlogCard = memo(BlogCard);
MemoizedBlogCard.displayName = "BlogCard";

export default MemoizedBlogCard;
