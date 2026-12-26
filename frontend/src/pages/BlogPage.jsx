import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { readPageState, writePageState } from "@/utils/navigationState";
import EmptyState from "@/components/ui/EmptyState";
import BlogCard from "@/components/ui/BlogCard";
import NewsletterSubscriptionCard from "@/components/ui/NewsletterSubscriptionCard";
import SeoHead from "@/components/seo/SeoHead";
import FadeInUp from "@/components/animations/FadeInUp";
import { getBlogs } from "@/services/blogs.service";
import { mergeStaticAndApiContent } from "@/services/contentMerge";
import { createBreadcrumbSchema, createItemListSchema } from "@/utils/seo";
import { CACHE_KEYS, readCache } from "@/utils/clientCache";
import { BLOG_POSTS as BLOG_LINKS, BLOG_CATEGORIES } from "@/data/blogsData";

const mergeBlogListWithStatic = (apiBlogs = []) => {
  if (!Array.isArray(apiBlogs) || apiBlogs.length === 0) {
    return BLOG_LINKS;
  }
  const draftedSlugs = new Set(
    apiBlogs.filter((b) => b?.status === "draft").map((b) => b.slug),
  );
  const mergedMap = new Map();
  BLOG_LINKS.forEach((staticBlog) => {
    if (!draftedSlugs.has(staticBlog.slug)) {
      mergedMap.set(staticBlog.slug, staticBlog);
    }
  });
  apiBlogs
    .filter((b) => b?.status !== "draft")
    .forEach((apiBlog) => {
      const staticBlog = BLOG_LINKS.find((item) => item.slug === apiBlog.slug);
      const merged = mergeStaticAndApiContent(staticBlog, apiBlog);
      mergedMap.set(merged.slug || apiBlog.slug || apiBlog._id, merged);
    });
  const combined = Array.from(mergedMap.values());
  combined.sort((a, b) => {
    const timeA = new Date(a.publishedAt || a.createdAt || 0).getTime();
    const timeB = new Date(b.publishedAt || b.createdAt || 0).getTime();
    return timeB - timeA;
  });
  return combined;
};

const matchesBlogSearch = (blog, currentKeyword) => {
  const keyword = currentKeyword.trim().toLowerCase();
  if (!keyword) return true;

  const searchable = `${blog.title} ${blog.subtitle || ""} ${blog.excerpt || ""} ${(
    blog.tags || []
  ).join(" ")}`.toLowerCase();

  return searchable.includes(keyword);
};

const BlogPage = () => {
  const [blogs, setBlogs] = useState(() =>
    mergeBlogListWithStatic(readCache(CACHE_KEYS.BLOGS_LIST)?.data),
  );
  const [savedBlogState] = useState(() =>
    readPageState("blog", { search: "", selectedCategory: "All" }),
  );
  const [search, setSearch] = useState(() => savedBlogState.search || "");
  const [selectedCategory, setSelectedCategory] = useState(
    () => savedBlogState.selectedCategory || "All",
  );

  useEffect(() => {
    writePageState("blog", { search, selectedCategory });
  }, [search, selectedCategory]);

  const handleSearchChange = useCallback((e) => {
    setSearch(e.target.value);
  }, []);

  const handleSearchClear = useCallback(() => {
    setSearch("");
  }, []);

  const handleCategorySelect = useCallback((category) => {
    setSelectedCategory(category);
  }, []);

  useEffect(() => {
    const syncBlogs = () => {
      getBlogs({ includeDrafts: "true" })
        .then((response) => {
          const apiBlogs = response.data || [];
          if (apiBlogs.length > 0) {
            setBlogs(mergeBlogListWithStatic(apiBlogs));
          }
        })
        .catch(() => undefined);
    };

    syncBlogs();
    window.addEventListener("portfolio:cms-updated", syncBlogs);
    window.addEventListener("online", syncBlogs);
    return () => {
      window.removeEventListener("portfolio:cms-updated", syncBlogs);
      window.removeEventListener("online", syncBlogs);
    };
  }, []);

  const filteredBlogs = useMemo(() => {
    return blogs.filter((blog) => {
      const matchesSearch = matchesBlogSearch(blog, search);
      const matchesCategory =
        selectedCategory === "All" ||
        (blog.tags &&
          blog.tags.some((tag) =>
            tag.toLowerCase().includes(selectedCategory.toLowerCase()),
          )) ||
        (blog.category &&
          blog.category.toLowerCase().includes(selectedCategory.toLowerCase()));
      return matchesSearch && matchesCategory;
    });
  }, [blogs, search, selectedCategory]);

  const blogListSchema = useMemo(
    () =>
      createItemListSchema({
        name: "Nikhil Engineering Docs & Technical Notes",
        description: "Engineering documentation and technical notes by Nikhil Agrahari.",
        path: "/blog",
        items: blogs
          .filter((item) => Boolean(item?.slug))
          .slice(0, 50)
          .map((item) => ({
            name: item.title,
            path: `/blog/${item.slug}`,
          })),
      }),
    [blogs],
  );

  return (
    <>
      <SeoHead
        title="Engineering Docs | Technical Notes & System Design | Nikhil Agrahari"
        description="Engineering documentation and technical notes by Nikhil Agrahari featuring deep-dive articles on system design, distributed systems, cybersecurity, and practical software design."
        pathname="/blog"
        keywords={[
          "Nikhil engineering docs",
          "Nikhil technical notes",
          "uber system design architecture",
          "system design url shortener",
          "engineering archive",
          "cybersecurity and full stack engineering",
        ]}
        jsonLd={[
          createBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
          ]),
          blogListSchema,
        ]}
      />

      <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-20 lg:px-10">
        {/* Editorial Page Header */}
        <header className="pb-8">
          <h1 className="font-serif text-4xl font-normal leading-[1.08] tracking-[0.01em] text-slate-900 sm:text-5xl dark:text-[#eef0f5]">
            Writing
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-[#a3a9b8]">
            System design blueprints, distributed architecture breakdowns, and security engineering notes.
          </p>

          {/* Search & Category Controls */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:w-72 shrink-0">
              <Search
                size={15}
                strokeWidth={1.5}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#7a8296]"
              />
              <input
                id="blog-search"
                name="search"
                aria-label="Search notes"
                value={search}
                onChange={handleSearchChange}
                className="h-10 w-full rounded-lg border border-black/[0.10] bg-white pl-9 pr-9 text-sm text-slate-900 outline-none transition-colors duration-150 focus:border-emerald-600 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5] dark:focus:border-emerald-500"
              />
              {search ? (
                <button
                  type="button"
                  onClick={handleSearchClear}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:text-[#7a8296] dark:hover:text-[#eef0f5]"
                >
                  <X size={14} strokeWidth={1.5} />
                </button>
              ) : null}
            </div>
          </div>

          <div
            className="mt-3.5 flex flex-wrap items-center gap-1.5 sm:gap-2"
            style={{ scrollbarWidth: "none" }}
          >
            {BLOG_CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategorySelect(category)}
                  className={`inline-flex h-8 items-center rounded-lg border px-3 text-xs font-medium transition-colors duration-150 ${
                    isSelected
                      ? "border-emerald-600/45 bg-emerald-500/[0.08] text-slate-950 dark:border-emerald-500/45 dark:bg-emerald-500/12 dark:text-white"
                      : "border-black/[0.08] bg-white text-slate-600 hover:border-black/[0.18] hover:text-slate-950 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.18] dark:hover:text-[#eef0f5]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </header>

        {/* Ledger Section Header */}
        <div className="flex items-center justify-between border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
          <span className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]">
            Published articles
          </span>
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-[#7a8296]">
            {filteredBlogs.length} {filteredBlogs.length === 1 ? "note" : "notes"}
          </span>
        </div>

        {/* Dashed Hairline-Divided Writing Rows */}
        <div className="mt-2">
          {filteredBlogs.length > 0 ? (
            <div className="divide-y divide-dashed divide-black/[0.10] dark:divide-white/[0.12]">
              {filteredBlogs.map((blog, index) => (
                <FadeInUp key={blog._id || blog.slug} delay={Math.min(index * 0.025, 0.16)}>
                  <BlogCard
                    blog={blog}
                    index={index}
                    priority={index < 2}
                  />
                </FadeInUp>
              ))}
            </div>
          ) : (
            <div className="py-10">
              <EmptyState
                title="No matching notes found"
                message="Try selecting another category or clearing your search keywords."
              />
            </div>
          )}
        </div>

        {/* Newsletter Section */}
        <div className="mt-10">
          <NewsletterSubscriptionCard />
        </div>
      </div>
    </>
  );
};

export default BlogPage;
