import { memo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Download } from "lucide-react";
import FadeInUp from "@/components/animations/FadeInUp";
import SectionTitle from "@/components/ui/SectionTitle";
import { QUICK_CONTACT } from "@/constants/siteData";
import { useSiteContent } from "@/context/SiteContentContext";
import { prefetchRoute } from "@/utils/prefetchRoute";

const ContactSection = () => {
  const { profile } = useSiteContent();
  return (
    <section className="section-wrap section-divider text-center">
      <SectionTitle
        title="Get in"
        accent="Touch"
      />

      <FadeInUp delay={0.08}>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/contact"
            onMouseEnter={() => prefetchRoute("/contact")}
            onFocus={() => prefetchRoute("/contact")}
            className="group btn-craft-primary inline-flex h-11 items-center gap-2 rounded-lg bg-emerald-700 px-5 text-sm font-medium text-white hover:bg-emerald-800 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
          >
            Send Message
            <ArrowRight size={16} strokeWidth={1.5} className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5" />
          </Link>
          <a
            href={profile?.resumeFullStack || QUICK_CONTACT?.resumeFullStack || "/images/resume/WebDev_Resume.pdf"}
            target="_blank"
            rel="noreferrer"
            className="group btn-craft-secondary inline-flex h-11 items-center gap-2 rounded-lg border border-black/[0.10] bg-white px-5 text-sm font-medium text-slate-800 hover:border-emerald-600/35 hover:bg-slate-50 dark:border-white/[0.10] dark:bg-[#1a1e28] dark:text-[#eef0f5] dark:hover:border-emerald-500/35 dark:hover:bg-[#222734]"
          >
            <Download size={16} strokeWidth={1.5} className="text-slate-600 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0.5 dark:text-[#8b93a7]" />
            Resume
          </a>
        </div>
      </FadeInUp>
    </section>
  );
};

const MemoizedContactSection = memo(ContactSection);
MemoizedContactSection.displayName = "ContactSection";

export default MemoizedContactSection;
