import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { readPageState, writePageState } from "@/utils/navigationState";
import { ArrowLeft, ChevronDown, Search, X } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import EditorialThumbnail from "@/components/ui/EditorialThumbnail";
import SeoHead from "@/components/seo/SeoHead";
import FadeInUp from "@/components/animations/FadeInUp";
import { SIGNATURE_PROJECTS } from "@/data/projectsData";
import { getProjects } from "@/services/projects.service";
import { mergeStaticAndApiContent } from "@/services/contentMerge";
import { createBreadcrumbSchema, createItemListSchema } from "@/utils/seo";
import { doesCatalogProjectMatchSkill } from "@/utils/skillProjects";
import { prefetchRoute } from "@/utils/prefetchRoute";
import { CACHE_KEYS, readCache } from "@/utils/clientCache";

const CATEGORIES = [
  "All",
  "Full Stack",
  "Web Dev",
  "Solo",
  "Collab",
  "AI",
  "Python",
  "Cyber Security",
];

const isCollabProject = (project) => {
  if (!project) return false;
  if (project.projectType === "Collaboration" || project.projectType === "Collab") return true;
  if (project.projectType === "Solo") return false;
  const slug = (project.slug || "").toLowerCase().trim();
  if (["kanoon-mate", "smart-lms", "smart-lms-saas-platform", "smartmess"].includes(slug)) {
    return true;
  }
  const title = (project.title || "").toLowerCase().trim();
  return (
    title.includes("kanoon-mate") ||
    title.includes("kanoon mate") ||
    title.includes("smart lms") ||
    title.includes("smartmess") ||
    title.includes("smart mess")
  );
};

const resolveProjectShortYear = (project) => {
  if (project?.year) {
    return `'${String(project.year).slice(-2)}`;
  }
  const statusMatch = String(project?.status || "").match(/20(\d{2})/);
  if (statusMatch?.[1]) {
    return `'${statusMatch[1]}`;
  }
  if (project?.createdAt) {
    const parsed = new Date(project.createdAt);
    if (!Number.isNaN(parsed.getTime())) {
      return `'${String(parsed.getFullYear()).slice(-2)}`;
    }
  }
  return "'26";
};

const matchesProjectFilters = (project, selectedCategory, currentSearch) => {
  let matchesCategory = true;
  const isCollab = isCollabProject(project);
  const cat = selectedCategory.toUpperCase();

  if (cat === "COLLAB") {
    matchesCategory = isCollab;
  } else if (cat === "SOLO") {
    matchesCategory = !isCollab;
  } else if (cat === "FULL STACK") {
    matchesCategory = project.category?.toLowerCase() === "full stack";
  } else if (cat === "WEB DEV") {
    matchesCategory = project.category?.toLowerCase() === "web dev";
  } else if (cat === "PYTHON") {
    matchesCategory = project.category?.toLowerCase() === "python";
  } else if (cat === "CYBER SECURITY") {
    matchesCategory =
      project.category?.toLowerCase() === "cyber security" ||
      project.category?.toLowerCase() === "security" ||
      (project.tags || []).some((t) => t.toLowerCase().includes("security"));
  } else if (cat === "AI") {
    matchesCategory =
      project.category?.toLowerCase() === "ai" ||
      project.category?.toLowerCase() === "ai/ml" ||
      project.category?.toLowerCase() === "ai / security" ||
      (project.techStack || []).some(
        (t) => t.toLowerCase().includes("gemini") || t.toLowerCase() === "ai",
      );
  } else if (cat !== "ALL") {
    matchesCategory = project.category?.toLowerCase() === selectedCategory.toLowerCase();
  }

  const keyword = currentSearch.trim().toLowerCase();
  if (!keyword) return matchesCategory;

  const searchable = `${project.title} ${project.tagline} ${project.description} ${
    isCollab ? "collab collaboration team" : "solo individual"
  } ${(project.techStack || []).join(" ")} ${(project.tags || []).join(" ")}`.toLowerCase();

  return matchesCategory && searchable.includes(keyword);
};

const normalizeMergedProject = (apiProj) => {
  const staticProj = SIGNATURE_PROJECTS.find((item) => item.slug === apiProj?.slug);
  const merged = mergeStaticAndApiContent(staticProj, apiProj);
  if (merged.slug === "snapurl") {
    if (String(merged.liveDemoUrl || "").includes("snapurl-url-shortner.vercel.app")) {
      merged.liveDemoUrl = "https://nowsnapurl.vercel.app/";
    }
    if (String(merged.githubUrl || "").toLowerCase().includes("snapurl-url-shortner")) {
      merged.githubUrl = "https://github.com/nikhilxagr/snapURL";
    }
  }
  return merged;
};

const mergeProjectListWithStatic = (apiList = []) => {
  if (!Array.isArray(apiList) || apiList.length === 0) {
    return SIGNATURE_PROJECTS;
  }
  return apiList
    .filter((apiProj) => apiProj?.slug !== "fast-feast")
    .map(normalizeMergedProject);
};

const ProjectsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSkill = searchParams.get("skill") || "";
  const urlQuery = searchParams.get("search") || "";
  const pageStateKey = `projects:${activeSkill || "all"}`;

  const [projects, setProjects] = useState(() =>
    mergeProjectListWithStatic(readCache(CACHE_KEYS.PROJECTS_LIST)?.data),
  );
  const [savedState] = useState(() =>
    readPageState(pageStateKey, {
      category: "All",
      search: urlQuery,
      sortBy: "FEATURED",
    }),
  );
  const [prevSkill, setPrevSkill] = useState(activeSkill);
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  const [category, setCategory] = useState(() => savedState.category || "All");
  const [search, setSearch] = useState(() => urlQuery || savedState.search || "");
  const [sortBy, setSortBy] = useState(() => savedState.sortBy || "FEATURED");

  if (prevSkill !== activeSkill || prevUrlQuery !== urlQuery) {
    const skillChanged = prevSkill !== activeSkill;
    const nextUrlQuery = prevUrlQuery !== urlQuery ? urlQuery : "";
    setPrevSkill(activeSkill);
    setPrevUrlQuery(urlQuery);
    const nextSaved = readPageState(pageStateKey, {
      category: "All",
      search: "",
      sortBy: "FEATURED",
    });
    if (skillChanged) {
      setCategory(nextSaved.category || "All");
      setSortBy(nextSaved.sortBy || "FEATURED");
      setSearch(urlQuery || nextSaved.search || "");
    } else if (nextUrlQuery) {
      setSearch(nextUrlQuery);
    }
  }

  useEffect(() => {
    writePageState(pageStateKey, {
      category,
      search,
      sortBy,
    });
  }, [category, pageStateKey, search, sortBy]);

  const handleCategorySelect = useCallback((item) => {
    setCategory(item);
  }, []);

  const handleSearchChange = useCallback(
    (event) => {
      const nextVal = event.target.value;
      setSearch(nextVal);
      if (urlQuery) {
        const nextParams = new URLSearchParams(searchParams);
        nextParams.delete("search");
        setSearchParams(nextParams, { replace: true });
      }
    },
    [searchParams, setSearchParams, urlQuery],
  );

  const handleSearchClear = useCallback(() => {
    setSearch("");
    if (urlQuery) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete("search");
      setSearchParams(nextParams, { replace: true });
    }
  }, [searchParams, setSearchParams, urlQuery]);

  const clearSkillFilter = useCallback(() => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("skill");
    setSearchParams(nextParams, { replace: true });
  }, [searchParams, setSearchParams]);

  const handleSortChange = useCallback((event) => {
    setSortBy(event.target.value);
  }, []);

  useEffect(() => {
    const syncProjects = () => {
      getProjects()
        .then((response) => {
          if (response?.success && Array.isArray(response.data)) {
            setProjects(mergeProjectListWithStatic(response.data));
          }
        })
        .catch(() => undefined);
    };

    syncProjects();
    window.addEventListener("portfolio:cms-updated", syncProjects);
    window.addEventListener("online", syncProjects);
    return () => {
      window.removeEventListener("portfolio:cms-updated", syncProjects);
      window.removeEventListener("online", syncProjects);
    };
  }, []);

  const rawDisplayProjects = useMemo(() => {
    const effectiveCategory = activeSkill ? "All" : category;
    return projects
      .filter(
        (p) =>
          p.slug !== "security-threat-intelligence-lab" &&
          p.title !== "Security Threat Intelligence Lab",
      )
      .filter((p) => (!activeSkill ? true : doesCatalogProjectMatchSkill(p, activeSkill)))
      .filter((p) => matchesProjectFilters(p, effectiveCategory, search));
  }, [projects, activeSkill, category, search]);

  const sortedProjects = useMemo(() => {
    const list = [...rawDisplayProjects];
    if (sortBy === "NEWEST") {
      return list.reverse();
    }
    if (sortBy === "NAME") {
      return list.sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [rawDisplayProjects, sortBy]);

  const projectListSchema = useMemo(
    () =>
      createItemListSchema({
        name: "Nikhil Engineering Case Studies",
        description: "Production Case Studies by Nikhil Agrahari.",
        path: "/projects",
        items: sortedProjects
          .filter((item) => Boolean(item?.slug))
          .slice(0, 60)
          .map((item) => ({
            name: item.title,
            path: `/projects/${item.slug}`,
          })),
      }),
    [sortedProjects],
  );

  return (
    <>
      <SeoHead
        title="Projects | Nikhil Agrahari"
        noTitleSuffix
        description="Full-stack web and AI projects by Nikhil Agrahari including WhatsApp Clone, VISTAGRAM, Kanoon-Mate, Smart LMS, SmartMess, and InTube."
        pathname="/projects"
        keywords={[
          "Nikhil Agrahari projects",
          "Nikhil Agrahari project",
          "Nikhil projects",
          "Nikhil project",
          "Nikhil Agrahari case studies",
          "Nikhil Agrahari Vistagram",
          "Nikhil Agrahari Kanoon Mate",
          "MERN stack web projects",
          "Python Tkinter GUI projects",
          "Full stack web development portfolio",
        ]}
        jsonLd={[
          createBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Projects", path: "/projects" },
          ]),
          projectListSchema,
        ]}
      />

      <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-20 lg:px-10">
        {/* Editorial Page Header */}
        <header className="pb-8">
          {activeSkill ? (
            <div className="mb-3 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={clearSkillFilter}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-black/[0.08] bg-white px-2.5 font-mono text-xs text-slate-600 transition-colors hover:border-black/[0.2] hover:text-slate-950 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.2] dark:hover:text-[#eef0f5]"
              >
                <ArrowLeft size={13} strokeWidth={1.5} />
                <span>All projects</span>
              </button>
              <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400">
                Filtered by skill
              </span>
            </div>
          ) : null}

          <h1 className="font-serif text-4xl font-normal leading-[1.08] tracking-[0.01em] text-slate-900 sm:text-5xl dark:text-[#eef0f5]">
            {activeSkill ? `${activeSkill} Projects` : "Projects"}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-[#a3a9b8]">
            {activeSkill
              ? `Showing ${sortedProjects.length} shipped ${
                  sortedProjects.length === 1 ? "project" : "projects"
                } built using ${activeSkill}.`
              : "Full-stack products, real-time messaging apps, AI workflows, and security utilities built and shipped with code."}
          </p>

          {/* Search & Sort Controls */}
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                size={15}
                strokeWidth={1.5}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#7a8296]"
              />
              <input
                id="projects-search"
                name="search"
                aria-label="Search projects"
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

            <div className="relative shrink-0">
              <select
                id="projects-sort"
                name="sort"
                value={sortBy}
                onChange={handleSortChange}
                aria-label="Sort projects by"
                className="h-10 w-full cursor-pointer appearance-none rounded-lg border border-black/[0.10] bg-white px-3.5 pr-8 font-mono text-xs font-medium text-slate-800 outline-none transition-colors duration-150 hover:border-slate-300 focus:border-emerald-600 sm:w-auto dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5] dark:hover:border-white/[0.18]"
              >
                <option value="FEATURED">Sort: Featured</option>
                <option value="NEWEST">Sort: Newest</option>
                <option value="NAME">Sort: Name A–Z</option>
              </select>
              <ChevronDown
                size={14}
                strokeWidth={1.5}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#7a8296]"
              />
            </div>
          </div>

          {/* Quiet Filter Pills (shown in full archive view) */}
          {!activeSkill ? (
            <div className="mt-3.5 flex flex-wrap items-center gap-1.5 sm:gap-2">
              {CATEGORIES.map((item) => {
                const isSelected = category === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleCategorySelect(item)}
                    className={`inline-flex h-8 items-center rounded-lg border px-3 text-xs font-medium transition-colors duration-150 ${
                      isSelected
                        ? "border-emerald-600/45 bg-emerald-500/[0.08] text-slate-950 dark:border-emerald-500/45 dark:bg-emerald-500/12 dark:text-white"
                        : "border-black/[0.08] bg-white text-slate-600 hover:border-black/[0.18] hover:text-slate-950 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.18] dark:hover:text-[#eef0f5]"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          ) : null}
        </header>

        {/* Ledger Count Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
          <span className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]">
            Project archive
          </span>

          <div className="flex flex-wrap items-center gap-3">
            {activeSkill ? (
              <button
                type="button"
                onClick={clearSkillFilter}
                className="inline-flex items-center gap-1.5 rounded-md border border-emerald-600/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs text-emerald-800 transition-colors hover:bg-emerald-500/20 dark:border-emerald-500/35 dark:text-emerald-300"
              >
                <span>Skill: {activeSkill}</span>
                <X size={12} strokeWidth={1.6} />
              </button>
            ) : null}

            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-[#7a8296]">
              {sortedProjects.length} {sortedProjects.length === 1 ? "project" : "projects"}
            </span>
          </div>
        </div>

        {/* Dashed Hairline-Divided Project Rows (Home Editorial Style) */}
        <div className="mt-2">
          {sortedProjects.length > 0 ? (
            <div className="divide-y divide-dashed divide-black/[0.10] dark:divide-white/[0.12]">
              {sortedProjects.map((project, idx) => {
                const shortYear = resolveProjectShortYear(project);
                const categoryLabel = (project.category || "Full Stack").toLowerCase();
                const typeLabel = isCollabProject(project) ? "collab" : "solo";
                const hook = project.subtitle || project.tagline || "";
                const summary = project.description || project.summary || "";
                const stack = Array.isArray(project.techStack)
                  ? project.techStack.slice(0, 6)
                  : [];
                const detailHref = `/projects/${project.slug}`;

                return (
                  <FadeInUp key={project._id || project.slug} delay={Math.min(idx * 0.025, 0.16)}>
                    <article className="group py-7 sm:py-8">
                      <div className="flex items-start justify-between gap-4 sm:gap-6">
                        <div className="flex min-w-0 flex-1 items-baseline gap-3 sm:gap-5">
                          <span className="hidden w-7 shrink-0 font-mono text-xs tabular-nums text-slate-400 sm:inline dark:text-[#5e667b]">
                            {shortYear}
                          </span>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                              <Link
                                to={detailHref}
                                onMouseEnter={() => prefetchRoute(detailHref)}
                                onFocus={() => prefetchRoute(detailHref)}
                                className="font-serif text-xl font-normal leading-snug tracking-[0.01em] text-slate-900 transition-colors duration-150 group-hover:text-emerald-700 hover:text-emerald-700 sm:text-[23px] dark:text-[#eef0f5] dark:group-hover:text-emerald-400 dark:hover:text-emerald-400"
                              >
                                {project.title}
                              </Link>
                              <span className="font-mono text-[11px] text-slate-500 dark:text-[#6e778c]">
                                {categoryLabel} · {typeLabel}
                              </span>
                            </div>

                            {hook ? (
                              <p className="mt-1 text-xs text-slate-500 line-clamp-1 dark:text-[#8b93a7]">
                                {hook}
                              </p>
                            ) : null}

                            {summary ? (
                              <p className="mt-2.5 text-sm leading-[1.7] text-slate-600 line-clamp-2 dark:text-[#a3a9b8]">
                                {summary}
                              </p>
                            ) : null}

                            {stack.length > 0 ? (
                              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-emerald-700 dark:text-emerald-400">
                                {stack.map((tech) => (
                                  <span key={tech}>{tech}</span>
                                ))}
                              </div>
                            ) : null}

                            {/* Clean Underlined Action Links */}
                            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-[13px]">
                              <Link
                                to={detailHref}
                                onMouseEnter={() => prefetchRoute(detailHref)}
                                onFocus={() => prefetchRoute(detailHref)}
                                className="font-medium text-slate-900 underline decoration-black/30 underline-offset-4 transition-colors hover:text-emerald-700 hover:decoration-emerald-600 dark:text-[#eef0f5] dark:decoration-white/35 dark:hover:text-emerald-400 dark:hover:decoration-emerald-400"
                              >
                                Case study
                              </Link>

                              {project.liveDemoUrl ? (
                                <a
                                  href={project.liveDemoUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-medium text-slate-600 underline decoration-black/25 underline-offset-4 transition-colors hover:text-slate-950 hover:decoration-emerald-600 dark:text-[#a3a9b8] dark:decoration-white/25 dark:hover:text-[#eef0f5] dark:hover:decoration-emerald-400"
                                >
                                  Live demo
                                </a>
                              ) : null}

                              {project.githubUrl ? (
                                <a
                                  href={project.githubUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-medium text-slate-600 underline decoration-black/25 underline-offset-4 transition-colors hover:text-slate-950 hover:decoration-emerald-600 dark:text-[#a3a9b8] dark:decoration-white/25 dark:hover:text-[#eef0f5] dark:hover:decoration-emerald-400"
                                >
                                  Source
                                </a>
                              ) : null}

                              {project.apkUrl ? (
                                <a
                                  href={project.apkUrl}
                                  download="Vistagram.apk"
                                  className="font-medium text-slate-600 underline decoration-black/25 underline-offset-4 transition-colors hover:text-slate-950 hover:decoration-emerald-600 dark:text-[#a3a9b8] dark:decoration-white/25 dark:hover:text-[#eef0f5] dark:hover:decoration-emerald-400"
                                >
                                  APK
                                </a>
                              ) : null}
                            </div>
                          </div>
                        </div>

                        <Link
                          to={detailHref}
                          onMouseEnter={() => prefetchRoute(detailHref)}
                          onFocus={() => prefetchRoute(detailHref)}
                          aria-label={`Open ${project.title} case study`}
                          className="shrink-0"
                        >
                          <EditorialThumbnail
                            src={project.imageUrl}
                            alt={`${project.title} preview`}
                            fit="cover"
                            priority={idx < 3}
                          />
                        </Link>
                      </div>
                    </article>
                  </FadeInUp>
                );
              })}
            </div>
          ) : (
            <div className="py-10">
              <EmptyState
                title="No matching projects found"
                message="Try selecting different category filters or clearing search terms."
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ProjectsPage;
