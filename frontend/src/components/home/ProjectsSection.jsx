import { memo, useCallback } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ProjectCard from "@/components/ui/ProjectCard";
import SectionTitle from "@/components/ui/SectionTitle";
import LoadingState from "@/components/ui/LoadingState";
import EmptyState from "@/components/ui/EmptyState";
import FadeInUp from "@/components/animations/FadeInUp";
import { prefetchRoute } from "@/utils/prefetchRoute";

const PROJECT_FILTER_TABS = [
  "All",
  "Full Stack",
  "Web Dev",
  "Solo",
  "Collab",
  "AI",
  "Cyber Security",
];

const ProjectsSection = ({
  projectFilter,
  setProjectFilter,
  loadingProjects,
  projectError,
  filteredProjects,
  mergedFeaturedProjects,
}) => {
  const makeTabClickHandler = useCallback(
    (tab) => () => setProjectFilter(tab),
    [setProjectFilter],
  );

  return (
    <section className="section-wrap section-divider">
      <SectionTitle
        title="Projects"
      />

      <FadeInUp delay={0.05}>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {PROJECT_FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={makeTabClickHandler(tab)}
              className={`btn-craft inline-flex h-9 items-center rounded-lg border px-3.5 text-xs font-medium sm:text-sm ${
                projectFilter === tab
                  ? "border-emerald-600/45 bg-emerald-500/12 text-emerald-800 dark:border-emerald-500/45 dark:bg-emerald-500/15 dark:text-emerald-300"
                  : "border-black/[0.08] bg-white text-slate-600 hover:border-emerald-600/35 hover:text-slate-900 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-emerald-500/35 dark:hover:text-[#eef0f5]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </FadeInUp>

      <div className="mt-5 sm:mt-6">
        {loadingProjects ? <LoadingState message="Loading featured projects..." /> : null}
        {!loadingProjects && projectError && mergedFeaturedProjects.length === 0 ? (
          <EmptyState title="Could not fetch projects" message={projectError} />
        ) : null}
        {!loadingProjects && filteredProjects.length > 0 ? (
          <div className="space-y-5 sm:space-y-6">
            {filteredProjects.length >= 2 ? (
              <ProjectCard
                key={filteredProjects[0]._id || filteredProjects[0].slug}
                project={filteredProjects[0]}
                variant="featured"
              />
            ) : null}

            <div className="grid gap-5 sm:gap-6 md:grid-cols-2">
              {(filteredProjects.length >= 2
                ? filteredProjects.slice(1, 3)
                : filteredProjects.slice(0, 1)
              ).map((project) => (
                <ProjectCard
                  key={project._id || project.slug}
                  project={project}
                />
              ))}
            </div>
          </div>
        ) : null}
        {!loadingProjects && filteredProjects.length === 0 && !projectError ? (
          <EmptyState title="No projects in this category" message="Try selecting a different filter." />
        ) : null}
      </div>

      <FadeInUp delay={0.1}>
        <div className="mt-6 flex justify-center">
          <Link
            to="/projects"
            onMouseEnter={() => prefetchRoute("/projects")}
            onFocus={() => prefetchRoute("/projects")}
            className="group btn-craft-secondary inline-flex h-10 items-center gap-2 rounded-lg border border-black/[0.10] bg-white px-4 text-sm font-medium text-slate-800 hover:border-emerald-600/35 hover:text-emerald-700 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5] dark:hover:border-emerald-500/35 dark:hover:text-emerald-400"
          >
            Explore all projects
            <ArrowRight size={15} strokeWidth={1.5} className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5" />
          </Link>
        </div>
      </FadeInUp>
    </section>
  );
};

const MemoizedProjectsSection = memo(ProjectsSection);
MemoizedProjectsSection.displayName = "ProjectsSection";

export default MemoizedProjectsSection;
