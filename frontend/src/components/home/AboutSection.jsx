import { useRef, memo } from "react";
import { useInView } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Download,
  Calendar,
  Code2,
  ShieldCheck,
  Layers,
  GraduationCap,
  Briefcase,
  Terminal,
} from "lucide-react";
import FadeInUp from "@/components/animations/FadeInUp";
import SectionTitle from "@/components/ui/SectionTitle";
import { useSiteContent } from "@/context/SiteContentContext";
import { prefetchRoute } from "@/utils/prefetchRoute";

const StatsBar = memo(() => {
  const ref = useRef(null);
  useInView(ref, { once: true, margin: "-50px" });
  const { statsMetrics } = useSiteContent();

  return (
    <section
      ref={ref}
      className="w-full border-t border-black/[0.08] py-5 sm:py-6 dark:border-white/[0.08]"
    >
      <div className="section-wrap !py-0">
        <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
          {statsMetrics.map((item) => (
            <a
              key={item.id}
              href={item.link}
              target="_blank"
              rel="noreferrer"
              className="stat-card-green flex flex-col justify-between p-4 sm:p-5 text-left"
            >
              <p className="font-mono text-xs text-slate-600 dark:text-[#8b93a7]">
                {item.label}
              </p>
              <p className="mt-2 font-display text-2xl font-medium tracking-[-0.02em] text-slate-900 tabular-nums sm:text-3xl dark:text-[#eef0f5]">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-[#a3a9b8]">
                {item.detail}
              </p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
});

StatsBar.displayName = "StatsBar";

const ABOUT_CARDS = [
  {
    title: "Who I Am",
    icon: GraduationCap,
    summary:
      "3rd-year BCA student at BBDU Lucknow building full-stack web apps with a focus on system design and defensive security.",
    rows: [
      {
        icon: Briefcase,
        label: "Focus",
        text: "Full-stack internships & entry-level SWE roles",
      },
      {
        icon: Terminal,
        label: "DSA",
        text: "150+ LeetCode & 400+ GeeksforGeeks solved",
      },
      {
        icon: Calendar,
        label: "Status",
        text: "Available immediately · Remote, Hybrid, On-site",
      },
    ],
    delay: 0.04,
  },
  {
    title: "What I Build",
    icon: Layers,
    summary:
      "End-to-end web products pairing responsive React UIs with validated Node.js APIs and security-first data workflows.",
    rows: [
      {
        icon: Layers,
        label: "MERN Stack",
        text: "React, Node.js, Express & MongoDB architecture",
      },
      {
        icon: Code2,
        label: "APIs & Auth",
        text: "Validated REST endpoints, JWT & OAuth flows",
      },
      {
        icon: ShieldCheck,
        label: "App Security",
        text: "OWASP Top 10 checks & TryHackMe Top 1% labs",
      },
    ],
    delay: 0.08,
  },
];

const AboutCard = memo(({ card }) => {
  const HeaderIcon = card.icon;
  return (
    <FadeInUp delay={card.delay}>
      <article className="card-craft flex h-full flex-col justify-between rounded-xl border border-black/[0.08] bg-white p-5 sm:p-6 hover:border-emerald-600/35 dark:border-white/[0.08] dark:bg-[#11141c] dark:hover:border-emerald-500/35">
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-black/[0.06] pb-3.5 dark:border-white/[0.08]">
            <h3 className="font-display text-lg font-medium tracking-[-0.01em] text-slate-900 sm:text-xl dark:text-[#eef0f5]">
              {card.title}
            </h3>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/[0.08] bg-slate-50 text-emerald-700 dark:border-white/[0.08] dark:bg-[#1a1e28] dark:text-emerald-400">
              <HeaderIcon size={16} strokeWidth={1.5} />
            </span>
          </div>

          <p className="text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8]">
            {card.summary}
          </p>

          <div className="divide-y divide-black/[0.06] border-t border-black/[0.06] dark:divide-white/[0.06] dark:border-white/[0.06]">
            {card.rows.map((row) => {
              const RowIcon = row.icon;
              return (
                <div key={row.label} className="flex items-center gap-3 py-2.5 first:pt-3 last:pb-0.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-black/[0.08] bg-slate-50 text-emerald-700 dark:border-white/[0.08] dark:bg-[#1a1e28] dark:text-emerald-400">
                    <RowIcon size={14} strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0 flex-1 text-sm leading-snug">
                    <span className="font-medium text-slate-900 dark:text-[#eef0f5]">
                      {row.label}
                    </span>
                    <span className="mx-1.5 text-slate-400 dark:text-[#5a6377]">·</span>
                    <span className="text-slate-600 dark:text-[#a3a9b8]">
                      {row.text}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </article>
    </FadeInUp>
  );
});

AboutCard.displayName = "AboutCard";

const AboutSection = () => {
  const { profile } = useSiteContent();

  return (
    <>
      <StatsBar />
      <section className="section-wrap section-divider space-y-6">
        <SectionTitle
          title="About"
          accent="Me"
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
          {ABOUT_CARDS.map((card) => (
            <AboutCard key={card.title} card={card} />
          ))}
        </div>

        {/* Action Row */}
        <FadeInUp delay={0.1}>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              to="/about"
              onMouseEnter={() => prefetchRoute("/about")}
              onFocus={() => prefetchRoute("/about")}
              className="group btn-craft-primary inline-flex h-11 items-center gap-2 rounded-lg bg-emerald-700 px-5 text-sm font-medium text-white hover:bg-emerald-800 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
            >
              View Full About Me
              <ArrowRight size={16} strokeWidth={1.5} className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5" />
            </Link>
            <a
              href={profile?.resumeFullStack || "/images/resume/WebDev_Resume.pdf"}
              target="_blank"
              rel="noopener noreferrer"
              className="group btn-craft-secondary inline-flex h-11 items-center gap-2 rounded-lg border border-black/[0.10] bg-white px-5 text-sm font-medium text-slate-800 hover:border-emerald-600/35 hover:bg-slate-50 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5] dark:hover:border-emerald-500/35 dark:hover:bg-[#1a1e28]"
            >
              View Resume
              <Download size={16} strokeWidth={1.5} className="text-slate-600 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0.5 dark:text-[#8b93a7]" />
            </a>
          </div>
        </FadeInUp>
      </section>
    </>
  );
};

const MemoizedAboutSection = memo(AboutSection);
MemoizedAboutSection.displayName = "AboutSection";

export default MemoizedAboutSection;
