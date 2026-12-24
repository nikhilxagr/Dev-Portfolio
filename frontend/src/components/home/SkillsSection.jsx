import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Code2 } from "lucide-react";
import FadeInUp from "@/components/animations/FadeInUp";
import { CORE_STACK_MATRIX, ESSENTIAL_STACK_MATRIX } from "@/constants/siteData";
import { prefetchRoute } from "@/utils/prefetchRoute";
import { getProjectsForSkill } from "@/utils/skillProjects";

const MotionDiv = motion.div;
const SECONDARY_PREVIEW_COUNT = 2;
const POPOVER_MAX_WIDTH = 420;
const POPOVER_ESTIMATED_HEIGHT = 410;
const CLOSE_DELAY_MS = 160;
const SMOOTH_EASE = [0.22, 1, 0.36, 1];

const FeaturedProjectPreview = ({ project, skillName, onSelect }) => {
  const [failed, setFailed] = useState(false);
  const src = project?.imageUrl;

  const visualContent =
    src && !failed ? (
      <div className="relative h-40 w-full overflow-hidden rounded-lg border border-black/[0.08] bg-slate-100 sm:h-44 dark:border-white/[0.08] dark:bg-[#090a0f]">
        <img
          src={src}
          alt={project.title}
          loading="eager"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-top transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/featured:scale-[1.025]"
        />
      </div>
    ) : (
      <div className="flex h-28 w-full flex-col justify-between rounded-lg border border-black/[0.08] bg-[#f5f7fa] p-3.5 dark:border-white/[0.08] dark:bg-[#090a0f]">
        <div className="flex items-center justify-between">
          <span className="inline-flex h-7 items-center rounded-md border border-black/[0.10] bg-white px-2 font-mono text-xs font-medium text-slate-700 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-emerald-400">
            {project?.monoTag || <Code2 size={14} strokeWidth={1.5} />}
          </span>
          <span className="font-mono text-[11px] text-slate-500 dark:text-[#7a8296]">
            {project?.badge || skillName}
          </span>
        </div>
        <p className="font-mono text-xs text-slate-500 dark:text-[#8b93a7]">
          Featured build using {skillName}
        </p>
      </div>
    );

  const inner = (
    <div className="p-3">
      {visualContent}
      <div className="mt-2.5 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-900 transition-colors duration-150 group-hover/featured:text-emerald-700 dark:text-[#eef0f5] dark:group-hover/featured:text-emerald-400">
            {project.title}
          </p>
          {project.subtitle ? (
            <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-[#8b93a7]">
              {project.subtitle}
            </p>
          ) : null}
        </div>
        {project.to ? (
          <ArrowRight
            size={14}
            strokeWidth={1.5}
            className="mt-0.5 shrink-0 text-slate-400 transition-transform duration-150 group-hover/featured:translate-x-0.5 group-hover/featured:text-emerald-700 dark:text-[#7a8296] dark:group-hover/featured:text-emerald-400"
          />
        ) : (
          <ArrowUpRight
            size={14}
            strokeWidth={1.5}
            className="mt-0.5 shrink-0 text-slate-400 transition-transform duration-150 group-hover/featured:translate-x-0.5 group-hover/featured:-translate-y-0.5 group-hover/featured:text-emerald-700 dark:text-[#7a8296] dark:group-hover/featured:text-emerald-400"
          />
        )}
      </div>
    </div>
  );

  const cardClass =
    "group/featured block transition-colors duration-150 hover:bg-black/[0.02] focus-visible:bg-black/[0.03] focus-visible:outline-none dark:hover:bg-white/[0.025] dark:focus-visible:bg-white/[0.03]";

  if (project.to) {
    return (
      <Link
        to={project.to}
        onMouseEnter={() => prefetchRoute(project.to)}
        onClick={onSelect}
        className={cardClass}
      >
        {inner}
      </Link>
    );
  }

  return (
    <a
      href={project.href}
      target="_blank"
      rel="noreferrer"
      onClick={onSelect}
      className={cardClass}
    >
      {inner}
    </a>
  );
};

const SkillPreviewThumb = ({ project }) => {
  const [failed, setFailed] = useState(false);
  const src = project?.imageUrl;

  if (!src || failed) {
    return (
      <div className="flex h-12 w-20 shrink-0 items-center justify-center rounded-md border border-black/[0.08] bg-[#f5f7fa] font-mono text-[11px] font-medium tracking-wide text-slate-600 dark:border-white/[0.08] dark:bg-[#090a0f] dark:text-emerald-400">
        {project?.monoTag ? (
          <span>{project.monoTag}</span>
        ) : (
          <Code2 size={14} strokeWidth={1.5} />
        )}
      </div>
    );
  }

  return (
    <div className="h-12 w-20 shrink-0 overflow-hidden rounded-md border border-black/[0.08] bg-slate-100 dark:border-white/[0.08] dark:bg-[#090a0f]">
      <img
        src={src}
        alt={project.title}
        width={80}
        height={48}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover object-center transition-transform duration-200 group-hover/row:scale-[1.04]"
      />
    </div>
  );
};

const SkillsSection = ({
  hideAllLink = false,
  compact = false,
  essentialOnly = !compact,
} = {}) => {
  const navigate = useNavigate();
  const [expandedGroups, setExpandedGroups] = useState({});
  const [activeSkill, setActiveSkill] = useState(null); // { name, data }
  const [popoverCoords, setPopoverCoords] = useState(null);
  const [measuredHeight, setMeasuredHeight] = useState(POPOVER_ESTIMATED_HEIGHT);

  const activeTriggerRef = useRef(null);
  const popoverRef = useRef(null);
  const closeTimerRef = useRef(null);
  const preloadedRef = useRef(false);

  const displayedMatrix = useMemo(
    () => (essentialOnly ? ESSENTIAL_STACK_MATRIX : CORE_STACK_MATRIX),
    [essentialOnly],
  );

  const skillDataMap = useMemo(() => {
    const map = new Map();
    displayedMatrix.forEach((group) => {
      group.primary.forEach((item) => {
        map.set(item.name, getProjectsForSkill(item.name));
      });
    });
    return map;
  }, [displayedMatrix]);

  const preloadSkillMedia = useCallback(() => {
    if (preloadedRef.current || typeof window === "undefined") return;
    preloadedRef.current = true;
    const seen = new Set();
    skillDataMap.forEach((data) => {
      const lead = data?.matches?.[0]?.imageUrl;
      if (lead && !seen.has(lead)) {
        seen.add(lead);
        const img = new window.Image();
        img.decoding = "async";
        img.src = lead;
      }
    });
  }, [skillDataMap]);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const computePosition = useCallback(
    (el, panelHeight = POPOVER_ESTIMATED_HEIGHT) => {
      if (!el || typeof window === "undefined") return null;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return null;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const width = Math.min(POPOVER_MAX_WIDTH, vw - 24);
      const x = Math.max(12, Math.min(rect.left, vw - width - 12));
      const spaceBelow = vh - rect.bottom - 12;
      const safeHeight = Math.max(240, panelHeight);
      const placeAbove = spaceBelow < Math.min(safeHeight, 340) && rect.top > safeHeight + 16;
      const y = placeAbove
        ? Math.max(12, rect.top - safeHeight - 8)
        : Math.min(vh - safeHeight - 12, rect.bottom + 8);

      return {
        x,
        y: Math.max(12, y),
        width,
        placeAbove,
      };
    },
    [],
  );

  useLayoutEffect(() => {
    if (!activeSkill || !popoverRef.current || !activeTriggerRef.current) return;
    const h = popoverRef.current.offsetHeight;
    if (h > 0 && Math.abs(h - measuredHeight) > 4) {
      setMeasuredHeight(h);
      const adjusted = computePosition(activeTriggerRef.current, h);
      if (adjusted) setPopoverCoords(adjusted);
    }
  }, [activeSkill, computePosition, measuredHeight]);

  const openSkillPopover = useCallback(
    (skillName, triggerEl) => {
      clearCloseTimer();
      const data = skillDataMap.get(skillName) || getProjectsForSkill(skillName);
      if (!data || data.matches.length === 0) return;

      activeTriggerRef.current = triggerEl;
      const coords = computePosition(triggerEl, measuredHeight);
      if (!coords) return;

      setPopoverCoords(coords);
      setActiveSkill({ name: skillName, data });

      data.matches.slice(0, 3).forEach((proj) => {
        if (proj.to) prefetchRoute(proj.to);
      });
    },
    [clearCloseTimer, computePosition, measuredHeight, skillDataMap],
  );

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setActiveSkill(null);
      activeTriggerRef.current = null;
    }, CLOSE_DELAY_MS);
  }, [clearCloseTimer]);

  const closeImmediately = useCallback(() => {
    clearCloseTimer();
    setActiveSkill(null);
    activeTriggerRef.current = null;
  }, [clearCloseTimer]);

  useEffect(() => {
    return () => clearCloseTimer();
  }, [clearCloseTimer]);

  useEffect(() => {
    if (!activeSkill) return undefined;

    let rafId = null;
    const syncPosition = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        const trigger = activeTriggerRef.current;
        if (!trigger) {
          closeImmediately();
          return;
        }
        const rect = trigger.getBoundingClientRect();
        if (rect.bottom < 48 || rect.top > window.innerHeight - 24) {
          closeImmediately();
          return;
        }
        const nextCoords = computePosition(trigger, popoverRef.current?.offsetHeight || POPOVER_ESTIMATED_HEIGHT);
        if (nextCoords) setPopoverCoords(nextCoords);
      });
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeImmediately();
      }
    };

    const handlePointerDown = (event) => {
      const target = event.target;
      if (
        activeTriggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      closeImmediately();
    };

    window.addEventListener("scroll", syncPosition, { passive: true });
    window.addEventListener("resize", syncPosition);
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", syncPosition);
      window.removeEventListener("resize", syncPosition);
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [activeSkill, closeImmediately, computePosition]);

  const toggleGroup = (id) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handlePillClick = (skillName, data, event) => {
    const isCoarsePointer =
      typeof window !== "undefined" &&
      window.matchMedia?.("(pointer: coarse)")?.matches;

    if (isCoarsePointer && activeSkill?.name !== skillName) {
      event.preventDefault();
      openSkillPopover(skillName, event.currentTarget);
      return;
    }

    closeImmediately();

    if (data.catalogCount === 1) {
      navigate(data.catalogMatches[0].to);
      return;
    }
    if (data.catalogCount > 1) {
      navigate(`/projects?skill=${encodeURIComponent(skillName)}`);
      return;
    }
    const primaryBuild = data.matches[0];
    if (primaryBuild?.to) {
      navigate(primaryBuild.to);
    } else if (primaryBuild?.href) {
      window.open(primaryBuild.href, "_blank", "noopener,noreferrer");
    } else {
      navigate("/skills");
    }
  };

  const activeData = activeSkill?.data;
  const previewProjects = activeData?.matches?.slice(0, 3) || [];
  const leadProject = previewProjects[0] || null;
  const secondaryProjects = previewProjects.slice(1);

  return (
    <section
      aria-labelledby="home-skills-heading"
      className={
        compact
          ? "w-full pb-10 sm:pb-12"
          : "mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6 sm:pb-12 lg:px-10"
      }
    >
      {/* Editorial Section Bar */}
      <div className="flex items-center justify-between border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
        <h2
          id="home-skills-heading"
          className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]"
        >
          {essentialOnly ? "Essential skills" : "Skills"}
        </h2>

        <div className="flex items-center gap-3 sm:gap-4">
          <span
            className={`${
              hideAllLink ? "inline" : "hidden sm:inline"
            } font-mono text-xs text-slate-400 dark:text-[#666d80]`}
          >
            {essentialOnly ? "Hover to preview project" : "Number = projects using it"}
          </span>
          {!hideAllLink ? (
            <>
              <span
                aria-hidden="true"
                className="hidden h-3 w-px bg-black/[0.10] sm:inline-block dark:bg-white/[0.12]"
              />
              <Link
                to="/skills"
                onMouseEnter={() => prefetchRoute("/skills")}
                onFocus={() => prefetchRoute("/skills")}
                className="group inline-flex items-center gap-1.5 rounded px-1 py-0.5 font-mono text-xs text-slate-600 transition-colors duration-150 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 sm:text-sm dark:text-[#a3a9b8] dark:hover:text-[#eef0f5]"
              >
                <span>All skills</span>
                <ArrowRight size={14} strokeWidth={1.5} className="btn-icon-right" />
              </Link>
            </>
          ) : null}
        </div>
      </div>

      {/* Categorized Pill Matrix */}
      <FadeInUp>
        <div
          onMouseEnter={preloadSkillMedia}
          className="divide-y divide-black/[0.06] dark:divide-white/[0.06]"
        >
          {displayedMatrix.map((group) => {
            const secondaryList = essentialOnly ? [] : group.secondary || [];
            const isExpanded = Boolean(expandedGroups[group.id]);
            const hasMore = secondaryList.length > SECONDARY_PREVIEW_COUNT;
            const visibleSecondary = isExpanded
              ? secondaryList
              : secondaryList.slice(0, SECONDARY_PREVIEW_COUNT);
            const hiddenCount = secondaryList.length - SECONDARY_PREVIEW_COUNT;

            return (
              <div
                key={group.id}
                className="py-4 sm:grid sm:grid-cols-[152px_1fr] sm:items-start sm:gap-8"
              >
                <h3 className="text-xs font-medium text-slate-900 sm:pt-1.5 sm:text-sm dark:text-[#eef0f5]">
                  {group.label}
                </h3>

                <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-2 sm:mt-0">
                  {group.primary.map((item) => {
                    const data = skillDataMap.get(item.name) || {
                      matches: [],
                      catalogMatches: [],
                      totalCount: item.count,
                      catalogCount: 0,
                    };
                    const isOpenPill = activeSkill?.name === item.name;
                    const badgeCount = data.totalCount || item.count;

                    return (
                      <button
                        key={item.name}
                        type="button"
                        aria-expanded={isOpenPill}
                        aria-haspopup="dialog"
                        onMouseEnter={(e) => openSkillPopover(item.name, e.currentTarget)}
                        onMouseLeave={scheduleClose}
                        onFocus={(e) => openSkillPopover(item.name, e.currentTarget)}
                        onBlur={scheduleClose}
                        onClick={(e) => handlePillClick(item.name, data, e)}
                        className={`group inline-flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 sm:text-[13px] ${
                          isOpenPill
                            ? "border-emerald-600/50 bg-emerald-500/[0.06] text-slate-950 dark:border-emerald-500/55 dark:bg-emerald-500/[0.08] dark:text-white"
                            : "border-black/[0.09] bg-white text-slate-800 hover:border-emerald-600/40 hover:text-slate-950 dark:border-white/[0.09] dark:bg-[#11141c] dark:text-[#d8dce8] dark:hover:border-emerald-500/40 dark:hover:text-white"
                        }`}
                      >
                        <span>{item.name}</span>
                        <span
                          className={`border-l pl-2 font-mono text-[11px] tabular-nums transition-colors duration-150 ${
                            isOpenPill
                              ? "border-emerald-600/25 text-emerald-700 dark:border-emerald-500/30 dark:text-emerald-400"
                              : "border-black/[0.08] text-slate-400 group-hover:text-emerald-700 dark:border-white/[0.09] dark:text-[#666d80] dark:group-hover:text-emerald-400"
                          }`}
                        >
                          {badgeCount}
                        </span>
                      </button>
                    );
                  })}

                  {visibleSecondary.map((tool) => (
                    <span
                      key={tool}
                      className="px-1.5 py-0.5 text-xs text-slate-500 sm:text-[13px] dark:text-[#7a8296]"
                    >
                      {tool}
                    </span>
                  ))}

                  {hasMore ? (
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.id)}
                      className="px-1.5 py-0.5 font-mono text-xs text-slate-500 underline decoration-black/25 underline-offset-4 transition-colors duration-150 hover:text-slate-900 hover:decoration-emerald-600 dark:text-[#8b93a7] dark:decoration-white/25 dark:hover:text-[#eef0f5] dark:hover:decoration-emerald-400"
                    >
                      {isExpanded ? "Show less" : `Show ${hiddenCount} more`}
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </FadeInUp>

      {/* Portal Hover / Tap Project Preview Card (GPU glide + smooth skill transition) */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {activeSkill && popoverCoords && activeData && leadProject ? (
              <MotionDiv
                key="skill-preview-shell"
                ref={popoverRef}
                role="dialog"
                aria-label={`${activeSkill.name} related projects`}
                onMouseEnter={clearCloseTimer}
                onMouseLeave={scheduleClose}
                initial={{
                  opacity: 0,
                  x: popoverCoords.x,
                  y: popoverCoords.y + (popoverCoords.placeAbove ? -8 : 8),
                  scale: 0.975,
                }}
                animate={{
                  opacity: 1,
                  x: popoverCoords.x,
                  y: popoverCoords.y,
                  scale: 1,
                }}
                exit={{
                  opacity: 0,
                  x: popoverCoords.x,
                  y: popoverCoords.y + (popoverCoords.placeAbove ? -6 : 6),
                  scale: 0.975,
                }}
                transition={{
                  opacity: { duration: 0.16, ease: SMOOTH_EASE },
                  scale: { duration: 0.18, ease: SMOOTH_EASE },
                  x: { duration: 0.24, ease: SMOOTH_EASE },
                  y: { duration: 0.24, ease: SMOOTH_EASE },
                }}
                style={{
                  position: "fixed",
                  left: 0,
                  top: 0,
                  width: `${popoverCoords.width}px`,
                  zIndex: 999,
                }}
                className="overflow-hidden rounded-xl border border-black/[0.11] bg-white text-slate-900 shadow-[0_14px_38px_rgba(15,23,42,0.14)] will-change-transform dark:border-white/[0.12] dark:bg-[#11141c] dark:text-[#eef0f5] dark:shadow-[0_20px_48px_rgba(0,0,0,0.68)]"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <MotionDiv
                    key={activeSkill.name}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.12, ease: SMOOTH_EASE }}
                  >
                    {/* Popover Header */}
                    <div className="flex items-center justify-between border-b border-black/[0.08] px-3.5 py-2.5 dark:border-white/[0.08]">
                      <span className="text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
                        {activeSkill.name}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-[#8b93a7]">
                        {activeData.totalCount}{" "}
                        {activeData.totalCount === 1 ? "project" : "projects"}
                      </span>
                    </div>

                    {/* Featured Lead Project with Large Preview Image */}
                    <FeaturedProjectPreview
                      project={leadProject}
                      skillName={activeSkill.name}
                      onSelect={closeImmediately}
                    />

                    {/* Secondary Matching Project Rows */}
                    {secondaryProjects.length > 0 ? (
                      <div className="divide-y divide-black/[0.06] border-t border-black/[0.06] dark:divide-white/[0.06] dark:border-white/[0.06]">
                        {secondaryProjects.map((project) => {
                          const rowInner = (
                            <>
                              <SkillPreviewThumb project={project} />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <p className="truncate text-xs font-medium text-slate-900 transition-colors duration-150 group-hover/row:text-emerald-700 dark:text-[#eef0f5] dark:group-hover/row:text-emerald-400">
                                    {project.title}
                                  </p>
                                  {!project.to ? (
                                    <ArrowUpRight
                                      size={12}
                                      strokeWidth={1.5}
                                      className="shrink-0 text-slate-400 dark:text-[#666d80]"
                                    />
                                  ) : null}
                                </div>
                                {project.subtitle ? (
                                  <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-[#8b93a7]">
                                    {project.subtitle}
                                  </p>
                                ) : null}
                              </div>
                            </>
                          );

                          const rowClass =
                            "group/row flex items-center gap-3 px-3 py-2 transition-colors duration-150 hover:bg-black/[0.03] focus-visible:bg-black/[0.03] focus-visible:outline-none dark:hover:bg-white/[0.04] dark:focus-visible:bg-white/[0.04]";

                          if (project.to) {
                            return (
                              <Link
                                key={project.id}
                                to={project.to}
                                onMouseEnter={() => prefetchRoute(project.to)}
                                onClick={closeImmediately}
                                className={rowClass}
                              >
                                {rowInner}
                              </Link>
                            );
                          }

                          return (
                            <a
                              key={project.id}
                              href={project.href}
                              target="_blank"
                              rel="noreferrer"
                              onClick={closeImmediately}
                              className={rowClass}
                            >
                              {rowInner}
                            </a>
                          );
                        })}
                      </div>
                    ) : null}

                    {/* Popover Footer CTA */}
                    {activeData.catalogCount > 0 ? (
                      <Link
                        to={
                          activeData.catalogCount === 1 && activeData.catalogMatches[0]?.to
                            ? activeData.catalogMatches[0].to
                            : `/projects?skill=${encodeURIComponent(activeSkill.name)}`
                        }
                        onClick={closeImmediately}
                        className="group/footer flex items-center justify-between border-t border-black/[0.08] bg-[#f5f7fa]/85 px-3.5 py-2.5 font-mono text-xs text-slate-700 transition-colors duration-150 hover:bg-[#eceff4] hover:text-slate-950 dark:border-white/[0.08] dark:bg-[#090a0f]/80 dark:text-[#c4cad6] dark:hover:bg-white/[0.05] dark:hover:text-white"
                      >
                        <span>
                          {activeData.catalogCount === 1 && activeData.totalCount === 1
                            ? "Open project"
                            : activeData.catalogCount === activeData.totalCount
                              ? `View all ${activeData.catalogCount} projects`
                              : `View ${activeData.catalogCount} in portfolio (${activeData.totalCount} total)`}
                        </span>
                        <ArrowRight
                          size={13}
                          strokeWidth={1.6}
                          className="transition-transform duration-150 group-hover/footer:translate-x-0.5"
                        />
                      </Link>
                    ) : (
                      <a
                        href={
                          activeData.matches[0]?.href ||
                          "https://github.com/nikhilxagr?tab=repositories"
                        }
                        target="_blank"
                        rel="noreferrer"
                        onClick={closeImmediately}
                        className="group/footer flex items-center justify-between border-t border-black/[0.08] bg-[#f5f7fa]/85 px-3.5 py-2.5 font-mono text-xs text-slate-700 transition-colors duration-150 hover:bg-[#eceff4] hover:text-slate-950 dark:border-white/[0.08] dark:bg-[#090a0f]/80 dark:text-[#c4cad6] dark:hover:bg-white/[0.05] dark:hover:text-white"
                      >
                        <span>
                          {activeData.totalCount === 1
                            ? "Open project"
                            : `View ${activeData.totalCount} builds on GitHub`}
                        </span>
                        <ArrowUpRight
                          size={13}
                          strokeWidth={1.6}
                          className="transition-transform duration-150 group-hover/footer:translate-x-0.5 group-hover/footer:-translate-y-0.5"
                        />
                      </a>
                    )}
                  </MotionDiv>
                </AnimatePresence>
              </MotionDiv>
            ) : null}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
};

const MemoizedSkillsSection = memo(SkillsSection);
MemoizedSkillsSection.displayName = "SkillsSection";

export default MemoizedSkillsSection;
