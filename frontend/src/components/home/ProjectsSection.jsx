import { memo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import FadeInUp from "@/components/animations/FadeInUp";
import LoadingState from "@/components/ui/LoadingState";
import EmptyState from "@/components/ui/EmptyState";
import EditorialThumbnail from "@/components/ui/EditorialThumbnail";
import { prefetchRoute } from "@/utils/prefetchRoute";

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

const ProjectsSection = ({
  loadingProjects,
  projectError,
  featuredProjects = [],
  totalProjects = 0,
}) => {
  const displayedProjects = featuredProjects.slice(0, 4);
  const allCount = Math.max(totalProjects, featuredProjects.length);

  return (
    <section
      aria-labelledby="home-selected-work-heading"
      className="mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6 sm:pb-12 lg:px-10"
    >
      {/* Editorial Section Bar */}
      <div className="flex items-center justify-between border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
        <h2
          id="home-selected-work-heading"
          className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]"
        >
          Selected work
        </h2>

        <Link
          to="/projects"
          onMouseEnter={() => prefetchRoute("/projects")}
          onFocus={() => prefetchRoute("/projects")}
          className="group inline-flex items-center gap-1.5 rounded px-1 py-0.5 font-mono text-xs text-slate-600 transition-colors duration-150 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 sm:text-sm dark:text-[#a3a9b8] dark:hover:text-[#eef0f5]"
        >
          <span>{allCount > 0 ? `All ${allCount} projects` : "All projects"}</span>
          <ArrowRight size={14} strokeWidth={1.5} className="btn-icon-right" />
        </Link>
      </div>

      <div className="mt-2">
        {loadingProjects ? <LoadingState message="Loading featured projects..." /> : null}

        {!loadingProjects && projectError && featuredProjects.length === 0 ? (
          <div className="py-6">
            <EmptyState title="Could not fetch projects" message={projectError} />
          </div>
        ) : null}

        {!loadingProjects && displayedProjects.length > 0 ? (
          <div className="divide-y divide-dashed divide-black/[0.10] dark:divide-white/[0.12]">
            {displayedProjects.map((project, idx) => {
              const shortYear = resolveProjectShortYear(project);
              const categoryLabel = (project.category || "Full Stack").toLowerCase();
              const hook = project.subtitle || "";
              const summary = project.description || project.summary || "";
              const stack = Array.isArray(project.techStack) ? project.techStack.slice(0, 5) : [];

              return (
                <FadeInUp key={project._id || project.slug} delay={idx * 0.04}>
                  <Link
                    to={`/projects/${project.slug}`}
                    onMouseEnter={() => prefetchRoute(`/projects/${project.slug}`)}
                    onFocus={() => prefetchRoute(`/projects/${project.slug}`)}
                    className="group block py-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  >
                    <div className="flex items-start justify-between gap-4 sm:gap-6">
                      {/* Left Text Column */}
                      <div className="flex min-w-0 flex-1 items-baseline gap-3 sm:gap-5">
                        <span className="hidden w-7 shrink-0 font-mono text-xs tabular-nums text-slate-400 sm:inline dark:text-[#5e667b]">
                          {shortYear}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                            <h3 className="font-serif text-xl font-normal leading-snug tracking-[0.01em] text-slate-900 transition-colors duration-150 group-hover:text-emerald-700 sm:text-[23px] dark:text-[#eef0f5] dark:group-hover:text-emerald-400">
                              {project.title}
                            </h3>
                            <span className="font-mono text-[11px] text-slate-500 dark:text-[#6e778c]">
                              {categoryLabel}
                            </span>
                          </div>

                          {hook ? (
                            <p className="mt-0.5 text-xs text-slate-500 line-clamp-1 dark:text-[#8b93a7]">
                              {hook}
                            </p>
                          ) : null}

                          {summary ? (
                            <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-2 dark:text-[#a3a9b8]">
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
                        </div>
                      </div>

                      {/* Right Compact Thumbnail */}
                      <EditorialThumbnail
                        src={project.imageUrl}
                        alt={`${project.title} preview`}
                        fit="cover"
                        priority={idx === 0}
                      />
                    </div>
                  </Link>
                </FadeInUp>
              );
            })}
          </div>
        ) : null}
      </div>
    </section>
  );
};

const MemoizedProjectsSection = memo(ProjectsSection);
MemoizedProjectsSection.displayName = "ProjectsSection";

export default MemoizedProjectsSection;
