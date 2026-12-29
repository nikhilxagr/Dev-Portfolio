import { memo, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Edit3,
  ExternalLink,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import LoadingState from "@/components/ui/LoadingState";
import EmptyState from "@/components/ui/EmptyState";
import AdminModalFrame from "@/components/admin/AdminModalFrame";
import AdminSeoFieldsPanel from "@/components/admin/AdminSeoFieldsPanel";
import { PROJECT_CATEGORIES } from "@/constants/siteData";

const MotionSpan = motion.span;

const ADMIN_FILTER_CATEGORIES = [
  "All",
  "Full Stack",
  "Web Dev",
  "Python",
  "Cyber Security",
  "AI",
];

const STATUS_FILTERS = [
  { id: "all", label: "All" },
  { id: "published", label: "Published" },
  { id: "featured", label: "Featured" },
  { id: "draft", label: "Draft" },
];

const INPUT_CLS =
  "w-full rounded-lg border border-black/[0.1] bg-[#f8fafc] px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-600 dark:border-white/[0.1] dark:bg-[#0c0e14] dark:text-[#eef0f5] dark:focus:border-emerald-500";

const AdminProjectsTab = ({
  projects,
  contentLoading,
  projectSearch,
  setProjectSearch,
  projectCategoryFilter,
  setProjectCategoryFilter,
  showProjectFormModal,
  setShowProjectFormModal,
  editingProjectKey,
  projectForm,
  updateProjectField,
  resetProjectForm,
  submitProject,
  handleEditProject,
  handleDeleteProject,
  submitting,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [statusFilter, setStatusFilter] = useState("all");

  const categoryOptions = useMemo(
    () => PROJECT_CATEGORIES.filter((c) => !["All", "Solo", "Collab"].includes(c)),
    [],
  );

  const filteredProjects = useMemo(() => {
    const query = projectSearch.trim().toLowerCase();

    return projects.filter((project) => {
      if (projectCategoryFilter !== "All") {
        const matchesCat =
          String(project.category || "").toLowerCase() ===
          projectCategoryFilter.toLowerCase();
        if (!matchesCat) return false;
      }

      if (statusFilter === "published" && project.status === "draft") {
        return false;
      }
      if (statusFilter === "featured" && !project.featured) {
        return false;
      }
      if (statusFilter === "draft" && project.status !== "draft") {
        return false;
      }

      if (!query) return true;

      const techList = project.techStack?.length
        ? project.techStack
        : project.tags || [];
      const searchable = [
        project.title,
        project.slug,
        project.tagline,
        project.subtitle,
        project.description,
        project.category,
        ...techList,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchable.includes(query);
    });
  }, [projectCategoryFilter, projectSearch, projects, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-[34px] font-normal leading-[1.08] tracking-[0.01em] text-slate-900 sm:text-[42px] dark:text-[#eef0f5]">
            Projects
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-[#a3a9b8]">
            Manage case studies, cover artwork, live demos, SEO metadata, and featured flags (
            {filteredProjects.length} of {projects.length}).
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetProjectForm();
            setShowProjectFormModal(true);
          }}
          className="btn-craft inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
        >
          <Plus size={15} strokeWidth={1.75} />
          <span>Add Project</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="space-y-3 rounded-xl border border-black/[0.08] bg-white p-4 dark:border-white/[0.08] dark:bg-[#11141c]">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search
              size={15}
              strokeWidth={1.5}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#7a8296]"
            />
            <input
              type="text"
              aria-label="Search projects"
              placeholder="Search title, category, or tech stack"
              value={projectSearch}
              onChange={(e) => setProjectSearch(e.target.value)}
              className="w-full rounded-lg border border-black/[0.08] bg-[#f8fafc] py-2.5 pl-9 pr-8 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-600 dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-[#eef0f5] dark:focus:border-emerald-500"
            />
            {projectSearch ? (
              <button
                type="button"
                onClick={() => setProjectSearch("")}
                aria-label="Clear project search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:text-[#7a8296] dark:hover:text-[#eef0f5]"
              >
                <X size={13} strokeWidth={1.6} />
              </button>
            ) : null}
          </div>

          <div className="inline-flex items-center gap-1 rounded-lg border border-black/[0.08] bg-[#f8fafc] p-1 dark:border-white/[0.08] dark:bg-[#0c0e14]">
            {STATUS_FILTERS.map((tab) => {
              const isSelected = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`relative rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    isSelected
                      ? "text-white dark:text-[#090a0f]"
                      : "text-slate-600 hover:text-slate-900 dark:text-[#a3a9b8] dark:hover:text-[#eef0f5]"
                  }`}
                >
                  {isSelected ? (
                    <MotionSpan
                      layoutId={prefersReducedMotion ? undefined : "admin-projects-status-pill"}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0 rounded-md bg-slate-900 dark:bg-[#eef0f5]"
                    />
                  ) : null}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {ADMIN_FILTER_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setProjectCategoryFilter(cat)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                projectCategoryFilter === cat
                  ? "border-emerald-600/35 bg-emerald-50 text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/10 dark:text-emerald-400"
                  : "border-black/[0.08] bg-[#f8fafc] text-slate-600 hover:text-slate-900 dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-[#a3a9b8] dark:hover:text-[#eef0f5]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Modal Form Drawer */}
      <AdminModalFrame
        open={showProjectFormModal}
        onClose={resetProjectForm}
        title={editingProjectKey ? "Edit Project Details" : "New Project"}
        subtitle={
          projectForm.slug || projectForm.title
            ? `/projects/${projectForm.slug || "..."}`
            : "Create a portfolio case study"
        }
        icon={editingProjectKey ? Edit3 : Plus}
        maxWidth="max-w-4xl"
      >
        <form onSubmit={submitProject} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-[#a3a9b8]">
                Project Title *
              </label>
              <input
                type="text"
                required
                value={projectForm.title}
                onChange={updateProjectField("title")}
                className={INPUT_CLS}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-[#a3a9b8]">
                Category *
              </label>
              <select
                value={projectForm.category}
                onChange={updateProjectField("category")}
                className={INPUT_CLS}
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-[#a3a9b8]">
                Scope &amp; Visibility
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={projectForm.projectType}
                  onChange={updateProjectField("projectType")}
                  className={INPUT_CLS}
                >
                  <option value="Solo">Solo</option>
                  <option value="Collab">Collab</option>
                </select>
                <select
                  value={projectForm.status}
                  onChange={updateProjectField("status")}
                  className={INPUT_CLS}
                >
                  <option value="published">Published</option>
                  <option value="draft">Hidden (Draft)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-[#a3a9b8]">
                Tagline / Subtitle
              </label>
              <input
                type="text"
                value={projectForm.tagline}
                onChange={updateProjectField("tagline")}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-[#a3a9b8]">
                Tech Stack (comma separated) *
              </label>
              <input
                type="text"
                required
                value={projectForm.techStack}
                onChange={updateProjectField("techStack")}
                className={INPUT_CLS}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-[#a3a9b8]">
              Card Description *
            </label>
            <textarea
              required
              rows={2}
              value={projectForm.description}
              onChange={updateProjectField("description")}
              className={INPUT_CLS}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-[#a3a9b8]">
              Case Study Overview
            </label>
            <textarea
              rows={3}
              value={projectForm.overview}
              onChange={updateProjectField("overview")}
              className={INPUT_CLS}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-[#a3a9b8]">
                Problem Statement
              </label>
              <textarea
                rows={2}
                value={projectForm.problemStatement}
                onChange={updateProjectField("problemStatement")}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-[#a3a9b8]">
                Solution Summary
              </label>
              <textarea
                rows={2}
                value={projectForm.solutionSummary}
                onChange={updateProjectField("solutionSummary")}
                className={INPUT_CLS}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-[#a3a9b8]">
                Outcome / Result
              </label>
              <input
                type="text"
                value={projectForm.outcome}
                onChange={updateProjectField("outcome")}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-[#a3a9b8]">
                Role / Build Context
              </label>
              <input
                type="text"
                value={projectForm.role}
                onChange={updateProjectField("role")}
                className={INPUT_CLS}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-[#a3a9b8]">
                GitHub URL
              </label>
              <input
                type="text"
                value={projectForm.githubUrl}
                onChange={updateProjectField("githubUrl")}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-[#a3a9b8]">
                Live Demo URL
              </label>
              <input
                type="text"
                value={projectForm.liveDemoUrl}
                onChange={updateProjectField("liveDemoUrl")}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-[#a3a9b8]">
                APK Download URL
              </label>
              <input
                type="text"
                value={projectForm.apkUrl}
                onChange={updateProjectField("apkUrl")}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-[#a3a9b8]">
                Cover Image URL
              </label>
              <input
                type="text"
                value={projectForm.imageUrl}
                onChange={updateProjectField("imageUrl")}
                className={INPUT_CLS}
              />
            </div>
          </div>

          {projectForm.imageUrl ? (
            <div className="flex items-center gap-3 rounded-lg border border-black/[0.06] bg-[#f8fafc] p-2.5 dark:border-white/[0.08] dark:bg-[#0c0e14]">
              <img
                src={projectForm.imageUrl}
                alt="Cover preview"
                className="h-12 w-20 shrink-0 rounded object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
              <span className="truncate font-mono text-[11px] text-slate-500 dark:text-[#7a8296]">
                {projectForm.imageUrl}
              </span>
            </div>
          ) : null}

          <AdminSeoFieldsPanel
            routePrefix="/projects/"
            title={projectForm.title}
            slug={projectForm.slug}
            seoTitle={projectForm.seoTitle}
            metaDescription={projectForm.metaDescription}
            onFieldChange={updateProjectField}
          />

          <label className="inline-flex cursor-pointer items-center gap-2 pt-1 text-xs font-medium text-slate-700 dark:text-[#d1d5df]">
            <input
              type="checkbox"
              checked={projectForm.featured}
              onChange={updateProjectField("featured")}
              className="h-4 w-4 rounded accent-emerald-700 dark:accent-emerald-500"
            />
            Feature this project on the Home page
          </label>

          <div className="flex items-center justify-end gap-2.5 border-t border-black/[0.08] pt-4 dark:border-white/[0.08]">
            <button
              type="button"
              onClick={resetProjectForm}
              className="btn-craft rounded-lg border border-black/[0.1] px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-white/[0.1] dark:text-[#d1d5df] dark:hover:bg-white/[0.05]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-craft rounded-lg bg-slate-900 px-5 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-60 dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
            >
              {submitting
                ? "Saving..."
                : editingProjectKey
                ? "Save Project Changes"
                : "Create Project"}
            </button>
          </div>
        </form>
      </AdminModalFrame>

      {/* Projects Grid */}
      {contentLoading ? (
        <LoadingState message="Loading portfolio projects..." cards={6} />
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          title="No matching projects"
          message="Try another search query, status, or category filter."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => {
            const techList = project.techStack?.length
              ? project.techStack
              : project.tags || [];
            const isDraft = project.status === "draft";

            return (
              <article
                key={project._id || project.slug}
                className={`flex flex-col justify-between overflow-hidden rounded-xl border bg-white p-4 transition-colors dark:bg-[#11141c] ${
                  isDraft
                    ? "border-amber-500/35 opacity-80"
                    : "border-black/[0.08] hover:border-black/[0.2] dark:border-white/[0.08] dark:hover:border-white/[0.18]"
                }`}
              >
                <div>
                  <div className="relative mb-3 h-32 w-full overflow-hidden rounded-lg border border-black/[0.06] bg-slate-100 dark:border-white/[0.06] dark:bg-[#0c0e14]">
                    {project.imageUrl ? (
                      <img
                        src={project.imageUrl}
                        alt={project.title}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : null}
                    <span className="absolute left-2 top-2 rounded-md border border-white/15 bg-black/75 px-2 py-0.5 font-mono text-[10px] font-medium text-white">
                      {project.category}
                    </span>
                    {project.featured && (
                      <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-950/85 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-300">
                        <Star size={10} strokeWidth={1.75} /> Featured
                      </span>
                    )}
                    {isDraft && (
                      <span className="absolute bottom-2 left-2 rounded-md bg-amber-500/90 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-950">
                        Draft
                      </span>
                    )}
                  </div>

                  <h3 className="font-serif text-xl font-normal leading-snug tracking-[0.01em] text-slate-900 dark:text-[#eef0f5]">
                    {project.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-slate-600 dark:text-[#a3a9b8]">
                    {project.description || project.tagline}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1">
                    {techList.slice(0, 6).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-black/[0.06] bg-slate-50 px-2 py-0.5 font-mono text-[10px] text-slate-600 dark:border-white/[0.08] dark:bg-[#1a1e28] dark:text-[#a3a9b8]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-black/[0.06] pt-3 text-xs dark:border-white/[0.08]">
                  <a
                    href={`/projects/${project.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-1 font-mono text-[11px] font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    <span>Live page</span>
                    <ExternalLink size={11} strokeWidth={1.5} className="btn-icon-ext" />
                  </a>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleEditProject(project)}
                      className="btn-craft inline-flex items-center gap-1 rounded-lg border border-black/[0.08] bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-black/[0.2] hover:text-slate-950 dark:border-white/[0.1] dark:bg-[#1a1e28] dark:text-[#d1d5df] dark:hover:border-white/[0.22] dark:hover:text-[#eef0f5]"
                    >
                      <Edit3 size={12} strokeWidth={1.5} /> Edit
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleDeleteProject(project._id || project.slug, project.title)}
                      aria-label={`Delete or hide ${project.title}`}
                      className="btn-craft inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-500/15 dark:text-rose-300"
                    >
                      <Trash2 size={12} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

const MemoizedAdminProjectsTab = memo(AdminProjectsTab);
MemoizedAdminProjectsTab.displayName = "AdminProjectsTab";

export default MemoizedAdminProjectsTab;
