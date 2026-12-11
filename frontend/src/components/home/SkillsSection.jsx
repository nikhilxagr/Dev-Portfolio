import { memo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import SkillLogoBadge from "@/components/ui/SkillLogoBadge";
import SectionTitle from "@/components/ui/SectionTitle";
import FadeInUp from "@/components/animations/FadeInUp";
import { MAIN_SKILL_SHOWCASE } from "@/constants/siteData";
import { prefetchRoute } from "@/utils/prefetchRoute";

const SkillsSection = () => {
  return (
    <section className="section-wrap section-divider">
      <SectionTitle
        title="Skills"
      />

      <div className="mt-5 sm:mt-6 grid gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
        {MAIN_SKILL_SHOWCASE.map((category, idx) => (
          <FadeInUp key={category.title} delay={idx * 0.05}>
            <article className="card-craft flex h-full flex-col justify-between rounded-xl border border-black/[0.08] bg-white p-6 hover:border-emerald-600/35 dark:border-white/[0.08] dark:bg-[#11141c] dark:hover:border-emerald-500/35">
              <div>
                <h3 className="font-display text-lg font-medium tracking-[-0.01em] text-slate-900 dark:text-[#eef0f5]">
                  {category.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8]">
                  {category.description || category.summary}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {(category.skills || category.tags || category.items || []).map((skill) => (
                  <SkillLogoBadge key={skill} skill={skill} />
                ))}
              </div>
            </article>
          </FadeInUp>
        ))}
      </div>

      <FadeInUp delay={0.12}>
        <div className="mt-6 flex justify-center">
          <Link
            to="/skills"
            onMouseEnter={() => prefetchRoute("/skills")}
            onFocus={() => prefetchRoute("/skills")}
            className="group btn-craft-secondary inline-flex h-10 items-center gap-2 rounded-lg border border-black/[0.10] bg-white px-4 text-sm font-medium text-slate-800 hover:border-emerald-600/35 hover:text-emerald-700 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5] dark:hover:border-emerald-500/35 dark:hover:text-emerald-400"
          >
            All technical skills
            <ArrowRight size={15} strokeWidth={1.5} className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5" />
          </Link>
        </div>
      </FadeInUp>
    </section>
  );
};

const MemoizedSkillsSection = memo(SkillsSection);
MemoizedSkillsSection.displayName = "SkillsSection";

export default MemoizedSkillsSection;
