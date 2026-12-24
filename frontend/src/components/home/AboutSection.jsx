import { memo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import FadeInUp from "@/components/animations/FadeInUp";
import { QUICK_CONTACT } from "@/constants/siteData";
import { useSiteContent } from "@/context/SiteContentContext";
import { prefetchRoute } from "@/utils/prefetchRoute";

const PROJECT_LINK_CLASS =
  "font-medium text-slate-900 no-underline decoration-black/35 underline-offset-4 transition-colors duration-150 hover:underline hover:decoration-emerald-600 hover:text-emerald-700 dark:text-[#eef0f5] dark:decoration-white/35 dark:hover:decoration-emerald-400 dark:hover:text-emerald-400";

const AboutSection = () => {
  const { contact } = useSiteContent();
  const tryHackMeHref = contact?.tryhackme || QUICK_CONTACT.tryhackme;
  const leetcodeHref = contact?.leetcode || QUICK_CONTACT.leetcode;
  const gfgHref = contact?.gfg || QUICK_CONTACT.gfg;

  return (
    <section
      aria-labelledby="home-about-heading"
      className="mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6 sm:pb-12 lg:px-10"
    >
      {/* Editorial Section Bar */}
      <div className="flex items-center justify-between border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
        <h2
          id="home-about-heading"
          className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]"
        >
          About
        </h2>

        <Link
          to="/about"
          onMouseEnter={() => prefetchRoute("/about")}
          onFocus={() => prefetchRoute("/about")}
          className="group inline-flex items-center gap-1.5 rounded px-1 py-0.5 font-mono text-xs text-slate-600 transition-colors duration-150 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 sm:text-sm dark:text-[#a3a9b8] dark:hover:text-[#eef0f5]"
        >
          <span>More about me</span>
          <ArrowRight size={14} strokeWidth={1.5} className="btn-icon-right" />
        </Link>
      </div>

      {/* Crisp Short Project-Oriented Prose with Hover-Underline Links */}
      <FadeInUp>
        <div className="mt-5 max-w-4xl space-y-3.5 text-sm leading-[1.68] text-slate-700 sm:text-[15px] dark:text-[#c2c7d4]">
          <p>
            I build end-to-end web products—from Express APIs and MongoDB schemas to React interfaces—such as{" "}
            <Link
              to="/projects/whatsapp-fullstack-clone"
              onMouseEnter={() => prefetchRoute("/projects/whatsapp-fullstack-clone")}
              onFocus={() => prefetchRoute("/projects/whatsapp-fullstack-clone")}
              className={PROJECT_LINK_CLASS}
            >
              WhatsApp Clone
            </Link>
            ,{" "}
            <Link
              to="/projects/kanoon-mate"
              onMouseEnter={() => prefetchRoute("/projects/kanoon-mate")}
              onFocus={() => prefetchRoute("/projects/kanoon-mate")}
              className={PROJECT_LINK_CLASS}
            >
              Kanoon-Mate
            </Link>
            , and{" "}
            <Link
              to="/projects/smart-lms"
              onMouseEnter={() => prefetchRoute("/projects/smart-lms")}
              onFocus={() => prefetchRoute("/projects/smart-lms")}
              className={PROJECT_LINK_CLASS}
            >
              Smart LMS
            </Link>
            .
          </p>
          <p>
            Alongside full-stack AI systems, I audit apps against OWASP Top 10 risks on{" "}
            <a
              href={tryHackMeHref}
              target="_blank"
              rel="noreferrer"
              className={PROJECT_LINK_CLASS}
            >
              TryHackMe (Top 1%)
            </a>
            , write{" "}
            <Link
              to="/blog"
              onMouseEnter={() => prefetchRoute("/blog")}
              onFocus={() => prefetchRoute("/blog")}
              className={PROJECT_LINK_CLASS}
            >
              system design breakdowns
            </Link>
            , and solve DSA problems across{" "}
            <a
              href={leetcodeHref}
              target="_blank"
              rel="noreferrer"
              className={PROJECT_LINK_CLASS}
            >
              LeetCode
            </a>{" "}
            and{" "}
            <a
              href={gfgHref}
              target="_blank"
              rel="noreferrer"
              className={PROJECT_LINK_CLASS}
            >
              GeeksforGeeks
            </a>
            .
          </p>
        </div>
      </FadeInUp>
    </section>
  );
};

const MemoizedAboutSection = memo(AboutSection);
MemoizedAboutSection.displayName = "AboutSection";

export default MemoizedAboutSection;
