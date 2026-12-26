import { memo, useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import FadeInUp from "@/components/animations/FadeInUp";
import { CORE_STACK_MATRIX, ESSENTIAL_STACK_MATRIX } from "@/constants/siteData";
import { prefetchRoute } from "@/utils/prefetchRoute";
import { getProjectsForSkill } from "@/utils/skillProjects";

const resolveSkillTarget = (skillName, data) => {
  if (data?.catalogCount > 1) {
    return `/projects?skill=${encodeURIComponent(skillName)}`;
  }
  if (data?.matches?.[0]?.to) {
    return data.matches[0].to;
  }
  return "/projects";
};

const SkillsSection = ({
  essentialOnly = true,
  compact = false,
  hideAllLink = false,
}) => {
  const groups = useMemo(
    () => (essentialOnly ? ESSENTIAL_STACK_MATRIX : CORE_STACK_MATRIX),
    [essentialOnly],
  );

  const skillDataMap = useMemo(() => {
    const map = new Map();
    groups.forEach((group) => {
      group.primary.forEach((item) => {
        map.set(item.name, getProjectsForSkill(item.name));
      });
    });
    return map;
  }, [groups]);

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className={
        compact
          ? "pt-2 pb-12"
          : "mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6 sm:pb-12 lg:px-10"
      }
    >
      {/* Editorial Section Bar */}
      <div className="flex items-center justify-between border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
        <h2
          id="skills-heading"
          className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]"
        >
          {essentialOnly ? "Essential skills" : "Technical stack"}
        </h2>

        {!hideAllLink ? (
          <Link
            to="/skills"
            onMouseEnter={() => prefetchRoute("/skills")}
            onFocus={() => prefetchRoute("/skills")}
            className="group inline-flex items-center gap-1.5 rounded px-1 py-0.5 font-mono text-xs text-slate-600 transition-colors duration-150 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 sm:text-sm dark:text-[#a3a9b8] dark:hover:text-[#eef0f5]"
          >
            <span>All skills</span>
            <ArrowRight size={14} strokeWidth={1.5} className="btn-icon-right" />
          </Link>
        ) : null}
      </div>

      {/* Editorial Ledger Rows (Aligned with Projects, Writing & Journey) */}
      <FadeInUp>
        <div className="divide-y divide-dashed divide-black/[0.10] border-b border-black/[0.08] dark:divide-white/[0.12] dark:border-white/[0.08]">
          {groups.map((group, groupIdx) => {
            const indexLabel = String(groupIdx + 1).padStart(2, "0");

            return (
              <div
                key={group.id}
                className="grid grid-cols-1 gap-2.5 py-4 sm:grid-cols-[184px_1fr] sm:items-baseline sm:gap-6"
              >
                <div className="flex items-baseline gap-3 sm:gap-5">
                  <span className="hidden w-7 shrink-0 font-mono text-xs tabular-nums text-slate-400 sm:inline dark:text-[#5e667b]">
                    {indexLabel}
                  </span>
                  <span className="font-mono text-xs font-medium text-slate-500 sm:text-[13px] dark:text-[#8b93a7]">
                    {group.label}
                  </span>
                </div>

                <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2 sm:gap-x-7">
                  {group.primary.map((item) => {
                    const data =
                      skillDataMap.get(item.name) || getProjectsForSkill(item.name);
                    const displayCount =
                      data.catalogCount > 0
                        ? data.catalogCount
                        : data.totalCount > 0
                          ? data.totalCount
                          : item.count;
                    const target = resolveSkillTarget(item.name, data);

                    return (
                      <Link
                        key={item.name}
                        to={target}
                        onMouseEnter={() => prefetchRoute(target)}
                        onFocus={() => prefetchRoute(target)}
                        className="group/skill inline-flex min-h-[28px] items-baseline gap-1.5 rounded border-b border-transparent py-0.5 text-sm font-medium text-slate-800 transition-colors duration-150 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:text-[15px] dark:text-[#e2e6f0] dark:hover:text-emerald-400"
                      >
                        <span className="underline decoration-black/20 underline-offset-[5px] transition-colors duration-150 group-hover/skill:decoration-emerald-600 dark:decoration-white/20 dark:group-hover/skill:decoration-emerald-400">
                          {item.name}
                        </span>
                        <sup className="font-mono text-[10px] tabular-nums text-slate-400 transition-colors duration-150 group-hover/skill:text-emerald-700 dark:text-[#666d80] dark:group-hover/skill:text-emerald-400">
                          {displayCount}
                        </sup>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </FadeInUp>
    </section>
  );
};

const MemoizedSkillsSection = memo(SkillsSection);
MemoizedSkillsSection.displayName = "SkillsSection";

export default MemoizedSkillsSection;
