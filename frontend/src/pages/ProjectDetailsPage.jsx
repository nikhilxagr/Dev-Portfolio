import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { handleBackToCollectionClick } from "../utils/navigationState";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Download,
  MessageSquare,
} from "lucide-react";
import LoadingState from "@/components/ui/LoadingState";
import ErrorState from "@/components/ui/ErrorState";
import EmptyState from "@/components/ui/EmptyState";
import SeoHead from "@/components/seo/SeoHead";
import SkillLogoBadge from "@/components/ui/SkillLogoBadge";
import ProjectWorkflowDiagram from "@/components/projects/ProjectWorkflowDiagram";
import FadeInUp from "@/components/animations/FadeInUp";
import { getProjectBySlug } from "@/services/projects.service";
import { getErrorMessage } from "@/services/api";
import { mergeStaticAndApiContent } from "@/services/contentMerge";
import { createBreadcrumbSchema, createProjectSchema } from "@/utils/seo";
import { prefetchRoute } from "@/utils/prefetchRoute";
import { findCachedProjectBySlug } from "@/utils/clientCache";
import { SIGNATURE_PROJECTS } from "@/data/projectsData";

const GitHubMark = ({ className = "h-3.5 w-3.5" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M12 0.5C5.65 0.5 0.5 5.65 0.5 12C0.5 17.08 3.79 21.39 8.35 22.91C8.93 23.01 9.14 22.66 9.14 22.35C9.14 22.08 9.13 21.36 9.12 20.41C5.9 21.1 5.22 18.86 5.22 18.86C4.69 17.49 3.93 17.13 3.93 17.13C2.87 16.42 4.01 16.44 4.01 16.44C5.18 16.52 5.8 17.66 5.8 17.66C6.84 19.4 8.53 18.89 9.2 18.59C9.3 17.84 9.6 17.33 9.94 17.03C7.37 16.75 4.67 15.77 4.67 11.38C4.67 10.13 5.13 9.11 5.9 8.31C5.78 8.02 5.37 6.84 6.01 5.25C6.01 5.25 6.99 4.94 9.13 6.34C10.07 6.08 11.08 5.95 12.09 5.94C13.1 5.95 14.11 6.08 15.05 6.34C17.19 4.94 18.17 5.25 18.17 5.25C18.81 6.84 18.4 8.02 18.28 8.31C19.05 9.11 19.51 10.13 19.51 11.38C19.51 15.78 16.8 16.74 14.22 17.02C14.66 17.39 15.06 18.11 15.06 19.2C15.06 20.76 15.04 22.01 15.04 22.35C15.04 22.66 15.25 23.01 15.84 22.91C20.41 21.39 23.69 17.08 23.69 12C23.69 5.65 18.54 0.5 12.19 0.5H12Z" />
  </svg>
);

const cleanHighlightItem = (item) => {
  const raw = typeof item === "string" ? item : String(item || "");
  const stripped = raw
    .replace(/^✓✓\s*/u, "")
    .replace(/^(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)\s*/gu, "")
    .trim();

  const colonIndex = stripped.indexOf(":");
  if (colonIndex !== -1 && colonIndex < 52) {
    return {
      title: stripped.slice(0, colonIndex).trim(),
      body: stripped.slice(colonIndex + 1).trim(),
    };
  }
  return { title: "", body: stripped };
};

const stripLeadingEmoji = (value = "") =>
  String(value)
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "")
    .replace(/\s+/g, " ")
    .trim();

const EditorialSectionBar = ({ id, label, meta }) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
    <h2
      id={id}
      className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]"
    >
      {label}
    </h2>
    {meta ? (
      <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-[#666d80]">
        {meta}
      </span>
    ) : null}
  </div>
);

const REDUNDANT_TAGS = new Set([
  "solo project",
  "collab project",
  "collaboration project",
  "hackathon project",
]);

const normalizeSnapUrl = (proj) => {
  if (!proj || proj.slug !== "snapurl") return proj;
  const next = { ...proj };
  if (String(next.liveDemoUrl || "").includes("snapurl-url-shortner.vercel.app")) {
    next.liveDemoUrl = "https://nowsnapurl.vercel.app/";
  }
  if (String(next.githubUrl || "").toLowerCase().includes("snapurl-url-shortner")) {
    next.githubUrl = "https://github.com/nikhilxagr/snapURL";
  }
  return next;
};

const ProjectDetailsPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const staticProject = useMemo(
    () => SIGNATURE_PROJECTS.find((item) => item.slug === slug) || null,
    [slug],
  );
  const initialProject = useMemo(() => {
    const cached = findCachedProjectBySlug(slug);
    if (cached) {
      return normalizeSnapUrl(mergeStaticAndApiContent(staticProject, cached));
    }
    return staticProject;
  }, [slug, staticProject]);
  const [project, setProject] = useState(initialProject);
  const [loading, setLoading] = useState(!initialProject);
  const [error, setError] = useState("");
  const fallbackImage = "/images/placeholders/content-placeholder.svg";

  const { projectIndex, prevProject, nextProject } = useMemo(() => {
    const idx = SIGNATURE_PROJECTS.findIndex((item) => item.slug === (project?.slug || slug));
    if (idx === -1) return { projectIndex: -1, prevProject: null, nextProject: null };
    return {
      projectIndex: idx,
      prevProject: idx > 0 ? SIGNATURE_PROJECTS[idx - 1] : null,
      nextProject: idx < SIGNATURE_PROJECTS.length - 1 ? SIGNATURE_PROJECTS[idx + 1] : null,
    };
  }, [project?.slug, slug]);

  const isCollab = useMemo(() => {
    if (!project) return false;
    if (project.projectType === "Collaboration" || project.projectType === "Collab") return true;
    if (project.projectType === "Solo") return false;
    const s = (project.slug || slug || "").toLowerCase().trim();
    if (["kanoon-mate", "smart-lms", "smart-lms-saas-platform", "smartmess"].includes(s)) return true;
    const title = (project.title || "").toLowerCase().trim();
    return (
      title.includes("kanoon-mate") ||
      title.includes("kanoon mate") ||
      title.includes("smart lms") ||
      title.includes("smartmess") ||
      title.includes("smart mess")
    );
  }, [project, slug]);

  const displayTags = useMemo(() => {
    const sourceTags = project?.tags?.length ? project.tags : project?.techStack || [];
    const seen = new Set();
    return sourceTags.filter((tag) => {
      const normalized = String(tag || "").trim().toLowerCase();
      if (!normalized || REDUNDANT_TAGS.has(normalized) || seen.has(normalized)) return false;
      seen.add(normalized);
      return true;
    });
  }, [project]);

  const previewImage = project?.imageUrl || fallbackImage;
  const localWebpImage =
    previewImage.startsWith("/images/") && previewImage.endsWith(".png")
      ? previewImage.replace(/\.png$/i, ".webp")
      : "";

  const handleImageError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = fallbackImage;
  };

  const loadProject = useCallback(
    async (withSkeleton = false) => {
      if (withSkeleton) {
        setLoading(true);
      }

      setError("");

      try {
        const response = await getProjectBySlug(slug);
        const mergedProject = response.data
          ? normalizeSnapUrl(mergeStaticAndApiContent(staticProject, response.data))
          : initialProject || null;
        setProject(mergedProject);
      } catch (requestError) {
        if (initialProject) {
          setProject(initialProject);
        } else {
          setError(
            getErrorMessage(
              requestError,
              "Unable to load this project right now.",
            ),
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [initialProject, slug, staticProject],
  );

  useEffect(() => {
    setProject(initialProject);
    setError("");
    setLoading(!initialProject);
    loadProject(false).catch(() => undefined);
    const handleCmsSync = () => loadProject(false).catch(() => undefined);
    window.addEventListener("portfolio:cms-updated", handleCmsSync);
    window.addEventListener("online", handleCmsSync);
    return () => {
      window.removeEventListener("portfolio:cms-updated", handleCmsSync);
      window.removeEventListener("online", handleCmsSync);
    };
  }, [initialProject, loadProject]);

  const canonicalPath = `/projects/${project?.slug || slug || ""}`;
  const projectSchema = project
    ? createProjectSchema(project, canonicalPath)
    : null;

  const cleanStatus = project?.status ? stripLeadingEmoji(project.status) : "";
  const techCount = project?.techStack?.length || displayTags.length;

  return (
    <div className="bg-[#f5f7fa] text-slate-900 dark:bg-[#090a0f] dark:text-[#eef0f5]">
      <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-20 lg:px-10">
        {loading ? (
          <LoadingState
            message="Loading project case study..."
            cards={1}
            variant="details"
          />
        ) : null}

        {!loading && error ? (
          <ErrorState message={error} onRetry={() => loadProject(true)} />
        ) : null}

        {!loading && !error && !project ? (
          <EmptyState
            title="Project not found"
            message="This project may have been removed or is unavailable."
          />
        ) : null}

        {!loading && !error && project ? (
          <>
            <SeoHead
              title={
                project.seoTitle || `${project.title} — Case Study | Nikhil Agrahari`
              }
              description={
                project.metaDescription ||
                project.description ||
                project.solutionSummary ||
                `Architecture notes and implementation details for ${project.title}, built by Nikhil Agrahari.`
              }
              pathname={canonicalPath}
              image={previewImage}
              imageAlt={`${project.title} — Case Study`}
              keywords={[
                project.title,
                `${project.title} Nikhil Agrahari`,
                `${project.title} Full Stack Project`,
                "engineering case study",
                project.category,
                ...(Array.isArray(project.techStack) ? project.techStack : []),
              ]}
              jsonLd={[
                createBreadcrumbSchema([
                  { name: "Home", path: "/" },
                  { name: "Projects", path: "/projects" },
                  { name: project.title, path: canonicalPath },
                ]),
                projectSchema,
              ]}
            />

            {/* Top Breadcrumb Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.08] pb-4 dark:border-white/[0.08]">
              <Link
                to="/projects"
                onClick={(event) =>
                  handleBackToCollectionClick(
                    event,
                    navigate,
                    location.pathname,
                    "/projects",
                    "/projects",
                  )
                }
                onMouseEnter={() => prefetchRoute("/projects")}
                onFocus={() => prefetchRoute("/projects")}
                className="group inline-flex items-center gap-1.5 font-mono text-xs text-slate-600 transition-colors duration-150 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 sm:text-sm dark:text-[#8b93a7] dark:hover:text-[#eef0f5]"
              >
                <ArrowLeft size={14} strokeWidth={1.5} className="btn-icon-left" />
                <span>All projects</span>
              </Link>

              <span className="font-mono text-xs text-slate-400 dark:text-[#666d80]">
                Projects / {project.category || "Case study"}
              </span>
            </div>

            <article>
              {/* 1. First: Editorial Project Header */}
              <header className="pt-7 pb-6">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-xs">
                  {projectIndex !== -1 ? (
                    <>
                      <span className="tabular-nums text-slate-400 dark:text-[#666d80]">
                        {projectIndex + 1} of {SIGNATURE_PROJECTS.length}, case study
                      </span>
                      <span className="text-slate-300 dark:text-white/15">·</span>
                    </>
                  ) : null}
                  <span className="font-medium text-emerald-700 dark:text-emerald-400">
                    {project.category || "Engineering"}
                  </span>
                  <span className="text-slate-300 dark:text-white/15">·</span>
                  <span className="text-slate-500 dark:text-[#8b93a7]">
                    {isCollab ? "Team collaboration" : "Solo build"}
                  </span>
                  {cleanStatus ? (
                    <>
                      <span className="text-slate-300 dark:text-white/15">·</span>
                      <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-[#c2c7d4]">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
                        />
                        {cleanStatus}
                      </span>
                    </>
                  ) : null}
                </div>

                <h1 className="mt-3 font-serif text-4xl font-normal leading-[1.06] tracking-[0.01em] text-slate-900 sm:text-5xl dark:text-[#eef0f5]">
                  {project.title}
                </h1>

                {project.subtitle ? (
                  <p className="mt-3 max-w-3xl text-lg font-medium leading-snug tracking-[-0.01em] text-slate-900 sm:text-xl dark:text-[#eef0f5]">
                    {project.subtitle}
                  </p>
                ) : null}

                {project.description ? (
                  <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-[#a3a9b8]">
                    {project.description}
                  </p>
                ) : null}

                {/* Primary & Secondary Action Strip */}
                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  {project.liveDemoUrl ? (
                    <a
                      href={project.liveDemoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="group btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-4 text-xs font-medium text-white hover:bg-slate-800 sm:text-sm dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
                    >
                      <span>Live demo</span>
                      <ArrowUpRight size={14} strokeWidth={1.6} className="btn-icon-ext" />
                    </a>
                  ) : null}

                  {project.githubUrl ? (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={
                        project.liveDemoUrl
                          ? "group btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg border border-black/[0.10] bg-white px-3.5 font-mono text-xs text-slate-700 hover:border-black/[0.22] hover:text-slate-950 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.22] dark:hover:text-[#eef0f5]"
                          : "group btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-4 text-xs font-medium text-white hover:bg-slate-800 sm:text-sm dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
                      }
                    >
                      <GitHubMark className="h-3.5 w-3.5 shrink-0" />
                      <span>Source code</span>
                      <ArrowUpRight size={13} strokeWidth={1.5} className="btn-icon-ext" />
                    </a>
                  ) : null}

                  {project.apkUrl ? (
                    <a
                      href={project.apkUrl}
                      download="Vistagram.apk"
                      className="group btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg border border-black/[0.10] bg-white px-3.5 font-mono text-xs text-slate-700 hover:border-black/[0.22] hover:text-slate-950 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.22] dark:hover:text-[#eef0f5]"
                    >
                      <Download size={13} strokeWidth={1.5} className="btn-icon-down" />
                      <span>Android APK</span>
                    </a>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent("nikhil-ai:open"))}
                    className="group btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg border border-black/[0.10] bg-white px-3.5 font-mono text-xs text-slate-700 hover:border-black/[0.22] hover:text-slate-950 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.22] dark:hover:text-[#eef0f5]"
                  >
                    <MessageSquare size={13} strokeWidth={1.5} className="btn-icon-pop" />
                    <span>Ask about this project</span>
                  </button>
                </div>

                {/* Quiet Inline Stack Strip */}
                {displayTags.length > 0 ? (
                  <p className="mt-6 border-t border-black/[0.06] pt-4 font-mono text-xs leading-relaxed text-slate-500 dark:border-white/[0.06] dark:text-[#7a8296]">
                    {displayTags.join(" · ")}
                  </p>
                ) : null}
              </header>

              {/* 2. Then: Minimal Real-Time Architecture Workflow */}
              <section aria-labelledby="project-workflow-heading" className="pb-10">
                <h2 id="project-workflow-heading" className="sr-only">
                  How {project.title} fits together
                </h2>
                <ProjectWorkflowDiagram
                  key={project.slug || slug}
                  project={project}
                />
              </section>

              {/* 3. Then All Things: Screenshot Showcase & Case Study Details */}
              <div className="mb-10 overflow-hidden rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#11141c]">
                <picture>
                  {localWebpImage ? (
                    <source srcSet={localWebpImage} type="image/webp" />
                  ) : null}
                  <img
                    src={previewImage}
                    alt={`${project.title} preview screenshot`}
                    className="max-h-[520px] w-full object-cover object-top"
                    width={1280}
                    height={720}
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                    onError={handleImageError}
                  />
                </picture>
              </div>

              {/* Overview & Concise Specifications */}
              <section aria-labelledby="project-overview-heading" className="pb-10">
                <EditorialSectionBar
                  id="project-overview-heading"
                  label="Overview"
                  meta={project.category || "Architecture"}
                />

                <FadeInUp>
                  <div className="mt-5 grid gap-8 lg:grid-cols-[1.45fr_0.9fr] lg:gap-12">
                    <div className="space-y-4">
                      <p className="text-sm leading-[1.72] text-slate-700 sm:text-[15px] dark:text-[#c2c7d4]">
                        {project.overview || project.description}
                      </p>

                      {project.outcome ? (
                        <div className="border-t border-dashed border-black/[0.10] pt-4 dark:border-white/[0.12]">
                          <p className="font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                            Delivered outcome
                          </p>
                          <p className="mt-1.5 text-sm leading-[1.68] text-slate-700 sm:text-[15px] dark:text-[#d1d5df]">
                            {project.outcome}
                          </p>
                        </div>
                      ) : null}
                    </div>

                    <dl className="divide-y divide-dashed divide-black/[0.10] border-y border-dashed border-black/[0.10] text-sm dark:divide-white/[0.12] dark:border-white/[0.12]">
                      <div className="flex items-center justify-between gap-4 py-3">
                        <dt className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                          Category
                        </dt>
                        <dd className="font-medium text-slate-900 dark:text-[#eef0f5]">
                          {project.category || "Full Stack"}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-4 py-3">
                        <dt className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                          Ownership
                        </dt>
                        <dd className="font-medium text-slate-900 dark:text-[#eef0f5]">
                          {isCollab ? "Team collaboration" : "Solo build"}
                        </dd>
                      </div>
                      {cleanStatus ? (
                        <div className="flex items-center justify-between gap-4 py-3">
                          <dt className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                            Status
                          </dt>
                          <dd className="font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                            {cleanStatus}
                          </dd>
                        </div>
                      ) : null}
                      <div className="flex items-center justify-between gap-4 py-3">
                        <dt className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                          Stack
                        </dt>
                        <dd className="font-mono text-xs tabular-nums text-slate-900 dark:text-[#eef0f5]">
                          {techCount} technologies
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-4 py-3">
                        <dt className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                          Source
                        </dt>
                        <dd>
                          {project.githubUrl ? (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="group inline-flex items-center gap-1 font-mono text-xs font-medium text-slate-900 underline decoration-black/25 underline-offset-4 transition-colors duration-150 hover:text-emerald-700 hover:decoration-emerald-600 dark:text-[#eef0f5] dark:decoration-white/25 dark:hover:text-emerald-400 dark:hover:decoration-emerald-400"
                            >
                              <span>GitHub</span>
                              <ArrowUpRight size={12} strokeWidth={1.5} className="btn-icon-ext" />
                            </a>
                          ) : (
                            <span className="font-mono text-xs text-slate-400 dark:text-[#666d80]">
                              Private
                            </span>
                          )}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </FadeInUp>
              </section>

              {/* 5. Problem & Approach */}
              {(project.problemStatement || project.solutionSummary) ? (
                <section aria-labelledby="project-problem-solution-heading" className="pb-10">
                  <EditorialSectionBar
                    id="project-problem-solution-heading"
                    label="Problem & approach"
                    meta="01 — 02"
                  />

                  <FadeInUp>
                    <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-12">
                      <div>
                        <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-[#666d80]">
                          01 · Problem
                        </span>
                        <h3 className="mt-1.5 font-serif text-2xl font-normal tracking-[0.01em] text-slate-900 dark:text-[#eef0f5]">
                          Why existing flows broke down
                        </h3>
                        <p className="mt-3 text-sm leading-[1.7] text-slate-600 sm:text-[15px] dark:text-[#a3a9b8]">
                          {project.problemStatement}
                        </p>
                      </div>

                      <div>
                        <span className="font-mono text-xs tabular-nums text-emerald-700 dark:text-emerald-400">
                          02 · Approach
                        </span>
                        <h3 className="mt-1.5 font-serif text-2xl font-normal tracking-[0.01em] text-slate-900 dark:text-[#eef0f5]">
                          How this architecture solves it
                        </h3>
                        <p className="mt-3 text-sm leading-[1.7] text-slate-600 sm:text-[15px] dark:text-[#a3a9b8]">
                          {project.solutionSummary}
                        </p>
                      </div>
                    </div>
                  </FadeInUp>
                </section>
              ) : null}

              {/* 6. Capabilities (Highlights) */}
              {project.highlights?.length ? (
                <section aria-labelledby="project-features-heading" className="pb-10">
                  <EditorialSectionBar
                    id="project-features-heading"
                    label="Capabilities"
                    meta={`${project.highlights.length} features`}
                  />

                  <FadeInUp>
                    <div className="mt-2 grid gap-x-10 sm:grid-cols-2">
                      {project.highlights.map((item, idx) => {
                        const { title, body } = cleanHighlightItem(item);
                        return (
                          <div
                            key={idx}
                            className="flex items-start gap-3.5 border-b border-dashed border-black/[0.08] py-5 dark:border-white/[0.10]"
                          >
                            <span className="pt-0.5 font-mono text-xs tabular-nums text-emerald-700 dark:text-emerald-400">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <div className="min-w-0 flex-1">
                              {title ? (
                                <h3 className="text-sm font-medium text-slate-900 sm:text-[15px] dark:text-[#eef0f5]">
                                  {title}
                                </h3>
                              ) : null}
                              <p
                                className={`text-sm leading-[1.68] text-slate-600 dark:text-[#a3a9b8] ${
                                  title ? "mt-1" : ""
                                }`}
                              >
                                {body}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </FadeInUp>
                </section>
              ) : null}

              {/* 7. Challenges & Outcomes */}
              {project.challenges?.length || project.outcomes?.length ? (
                <section aria-labelledby="project-challenges-heading" className="pb-10">
                  <EditorialSectionBar
                    id="project-challenges-heading"
                    label="Challenges & outcomes"
                    meta="Implementation notes"
                  />

                  <FadeInUp>
                    <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-12">
                      {project.challenges?.length ? (
                        <div>
                          <h3 className="font-serif text-2xl font-normal tracking-[0.01em] text-slate-900 dark:text-[#eef0f5]">
                            Hard problems solved
                          </h3>
                          <ul className="mt-4 divide-y divide-dashed divide-black/[0.08] dark:divide-white/[0.10]">
                            {project.challenges.map((c, idx) => (
                              <li
                                key={c}
                                className="flex items-start gap-3 py-3.5 text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8]"
                              >
                                <span className="mt-0.5 shrink-0 font-mono text-xs tabular-nums text-slate-400 dark:text-[#666d80]">
                                  {String(idx + 1).padStart(2, "0")}
                                </span>
                                <span className="min-w-0 flex-1">{stripLeadingEmoji(c)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}

                      {project.outcomes?.length ? (
                        <div>
                          <h3 className="font-serif text-2xl font-normal tracking-[0.01em] text-slate-900 dark:text-[#eef0f5]">
                            Delivered results
                          </h3>
                          <ul className="mt-4 divide-y divide-dashed divide-black/[0.08] dark:divide-white/[0.10]">
                            {project.outcomes.map((o) => (
                              <li
                                key={o}
                                className="flex items-start gap-3 py-3.5 text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8]"
                              >
                                <CheckCircle2
                                  size={15}
                                  strokeWidth={1.6}
                                  className="mt-1 shrink-0 text-emerald-700 dark:text-emerald-400"
                                />
                                <span className="min-w-0 flex-1">{stripLeadingEmoji(o)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </div>
                  </FadeInUp>
                </section>
              ) : null}

              {/* 8. Tech Stack (Matches Home Skills Ledger Rhythm) */}
              <section aria-labelledby="project-stack-heading" className="pb-10">
                <EditorialSectionBar
                  id="project-stack-heading"
                  label="Tech stack"
                  meta={`${techCount} technologies`}
                />

                <FadeInUp>
                  {project.techStackGrouped ? (
                    <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                      {Object.entries(project.techStackGrouped).map(([category, stack]) => (
                        <div
                          key={category}
                          className="py-4 sm:grid sm:grid-cols-[152px_1fr] sm:items-start sm:gap-8"
                        >
                          <h3 className="text-xs font-medium text-slate-900 sm:pt-1.5 sm:text-sm dark:text-[#eef0f5]">
                            {category}
                          </h3>
                          <div className="mt-2.5 flex flex-wrap gap-2 sm:mt-0">
                            {stack.map((item) => (
                              <SkillLogoBadge
                                key={item}
                                skill={item}
                                className="bg-white dark:bg-[#11141c]"
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {project.techStack?.map((tech) => (
                        <SkillLogoBadge
                          key={tech}
                          skill={tech}
                          className="bg-white dark:bg-[#11141c]"
                        />
                      ))}
                    </div>
                  )}
                </FadeInUp>
              </section>

              {/* 9. Collaboration / Authorship & Takeaways */}
              {project.collaboration ? (
                <section aria-labelledby="project-team-heading" className="pb-10">
                  <EditorialSectionBar
                    id="project-team-heading"
                    label={isCollab ? "Team & collaboration" : "Authorship"}
                    meta={project.collaboration.team || (isCollab ? "Group build" : "Solo build")}
                  />

                  <FadeInUp>
                    <div className="mt-5">
                      {project.collaboration.context ? (
                        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-[#a3a9b8]">
                          {project.collaboration.context}
                        </p>
                      ) : null}

                      {project.collaboration.teamList?.length ? (
                        <div className="mt-5 divide-y divide-dashed divide-black/[0.08] border-y border-dashed border-black/[0.08] dark:divide-white/[0.10] dark:border-white/[0.10]">
                          {project.collaboration.teamList.map((member) => (
                            <div
                              key={member.name}
                              className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                            >
                              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                                <span className="text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
                                  {member.name}
                                </span>
                                <span className="font-mono text-xs text-slate-500 dark:text-[#8b93a7]">
                                  {member.role}
                                </span>
                              </div>
                              {member.portfolio ? (
                                <a
                                  href={member.portfolio}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="group inline-flex items-center gap-1 font-mono text-xs text-slate-600 underline decoration-black/25 underline-offset-4 transition-colors duration-150 hover:text-slate-950 hover:decoration-emerald-600 dark:text-[#a3a9b8] dark:decoration-white/25 dark:hover:text-[#eef0f5] dark:hover:decoration-emerald-400"
                                >
                                  <span>Portfolio</span>
                                  <ArrowUpRight size={12} strokeWidth={1.5} className="btn-icon-ext" />
                                </a>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      ) : project.collaboration.members?.length ? (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {project.collaboration.members.map((m) => (
                            <span
                              key={m}
                              className="rounded-lg border border-black/[0.08] bg-white px-3 py-1.5 font-mono text-xs text-slate-700 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#c2c7d4]"
                            >
                              {m}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </FadeInUp>
                </section>
              ) : null}

              {project.learnings?.length ? (
                <section aria-labelledby="project-learnings-heading" className="pb-10">
                  <EditorialSectionBar
                    id="project-learnings-heading"
                    label="Key engineering notes"
                    meta={`${project.learnings.length} takeaways`}
                  />

                  <FadeInUp>
                    <ul className="mt-2 grid gap-x-10 sm:grid-cols-2">
                      {project.learnings.map((learning, idx) => (
                        <li
                          key={learning}
                          className="flex items-start gap-3 border-b border-dashed border-black/[0.08] py-4 text-sm leading-relaxed text-slate-700 dark:border-white/[0.10] dark:text-[#c2c7d4]"
                        >
                          <span className="mt-0.5 shrink-0 font-mono text-xs font-medium tabular-nums text-emerald-700 dark:text-emerald-400">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="min-w-0 flex-1">{stripLeadingEmoji(learning)}</span>
                        </li>
                      ))}
                    </ul>
                  </FadeInUp>
                </section>
              ) : null}

              {/* 10. Adjacent Case Studies Navigation */}
              {(prevProject || nextProject) ? (
                <nav
                  aria-label="Adjacent case studies"
                  className="grid gap-6 border-t border-black/[0.08] pt-8 sm:grid-cols-2 dark:border-white/[0.08]"
                >
                  {prevProject ? (
                    <Link
                      to={`/projects/${prevProject.slug}`}
                      onMouseEnter={() => prefetchRoute(`/projects/${prevProject.slug}`)}
                      className="group block py-1"
                    >
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-500 transition-colors duration-150 group-hover:text-slate-900 dark:text-[#8b93a7] dark:group-hover:text-[#eef0f5]">
                        <ArrowLeft size={13} strokeWidth={1.5} className="btn-icon-left" />
                        <span>Previous project</span>
                      </span>
                      <span className="mt-1.5 block font-serif text-xl font-normal tracking-[0.01em] text-slate-900 transition-colors duration-150 group-hover:text-emerald-700 sm:text-2xl dark:text-[#eef0f5] dark:group-hover:text-emerald-400">
                        {prevProject.title}
                      </span>
                    </Link>
                  ) : (
                    <div className="hidden sm:block" />
                  )}

                  {nextProject ? (
                    <Link
                      to={`/projects/${nextProject.slug}`}
                      onMouseEnter={() => prefetchRoute(`/projects/${nextProject.slug}`)}
                      className="group block py-1 sm:text-right"
                    >
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-500 transition-colors duration-150 group-hover:text-slate-900 dark:text-[#8b93a7] dark:group-hover:text-[#eef0f5]">
                        <span>Next project</span>
                        <ArrowRight size={13} strokeWidth={1.5} className="btn-icon-right" />
                      </span>
                      <span className="mt-1.5 block font-serif text-xl font-normal tracking-[0.01em] text-slate-900 transition-colors duration-150 group-hover:text-emerald-700 sm:text-2xl dark:text-[#eef0f5] dark:group-hover:text-emerald-400">
                        {nextProject.title}
                      </span>
                    </Link>
                  ) : null}
                </nav>
              ) : null}
            </article>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default ProjectDetailsPage;
