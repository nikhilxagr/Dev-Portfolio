import { memo, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Check, Copy, Heart } from "lucide-react";
import { QUICK_CONTACT, SITE_PROFILE } from "@/constants/siteData";
import { useSiteContent } from "@/context/SiteContentContext";
import { prefetchRoute } from "@/utils/prefetchRoute";

const INLINE_LINK_CLASS =
  "font-medium text-slate-900 underline decoration-black/25 underline-offset-4 transition-colors duration-150 hover:decoration-emerald-600 hover:text-emerald-700 dark:text-[#eef0f5] dark:decoration-white/25 dark:hover:decoration-emerald-400 dark:hover:text-emerald-400";

const HeroSection = () => {
  const { profile, contact } = useSiteContent();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const email = contact?.email || QUICK_CONTACT?.email || "nikhilagrahari.main@gmail.com";
  const resumeHref =
    profile?.resumeFullStack ||
    QUICK_CONTACT?.resumeFullStack ||
    "/images/resume/Nikhil_Agrahari_Resume.pdf";

  const externalProfiles = [
    {
      label: "GitHub",
      href: contact?.github || QUICK_CONTACT?.github || "https://github.com/nikhilxagr",
    },
    {
      label: "LinkedIn",
      href: contact?.linkedin || QUICK_CONTACT?.linkedin || "https://www.linkedin.com/in/nikhilxagr/",
    },
    {
      label: "X",
      href: contact?.twitter || QUICK_CONTACT?.twitter || "https://x.com/nikhilxagr",
    },
  ].filter((item) => Boolean(item.href));

  const heroImage = profile?.profileImage || SITE_PROFILE.profileImage;
  const isDefaultHeroPortrait =
    typeof heroImage === "string" && heroImage.includes("nikhil-upload-hero");

  const handleCopyEmail = useCallback(() => {
    if (!email || typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      return;
    }
    navigator.clipboard
      .writeText(email)
      .then(() => {
        setCopiedEmail(true);
        if (copyTimerRef.current) {
          window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 1800);
      })
      .catch(() => {});
  }, [email]);

  const rawRole = String(profile?.roleTitle || "").trim();
  const displayHeadline =
    !rawRole || rawRole.toLowerCase() === "full-stack developer & soc analyst"
      ? "Full-Stack Developer working with AI alongside SOC analysis."
      : rawRole;
  const displayLocation =
    typeof profile?.location === "string" && profile.location.toLowerCase().includes("lucknow")
      ? "Lucknow, India"
      : profile?.location || "Lucknow, India";

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pt-8 pb-10 sm:px-6 sm:pt-12 sm:pb-12 lg:px-10">
      {/* Identity Row: Rounded-Square Portrait + Serif Display Name */}
      <div className="flex flex-wrap items-center gap-4 sm:gap-5">
        {heroImage ? (
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-black/[0.10] bg-slate-100 sm:h-24 sm:w-24 dark:border-white/[0.12] dark:bg-[#11141c]">
            <img
              src={
                isDefaultHeroPortrait
                  ? "/images/profile/nikhil-upload-hero-320.webp"
                  : heroImage
              }
              srcSet={
                isDefaultHeroPortrait
                  ? "/images/profile/nikhil-upload-hero-320.webp 320w, /images/profile/nikhil-upload-hero-640.webp 640w"
                  : undefined
              }
              sizes={
                isDefaultHeroPortrait
                  ? "(max-width: 640px) 80px, 96px"
                  : undefined
              }
              alt={SITE_PROFILE.profileImageAlt}
              className="h-full w-full object-cover object-center"
              width={96}
              height={96}
              loading="eager"
              decoding="async"
              fetchPriority="high"
            />
          </div>
        ) : null}

        <h1 className="font-serif text-4xl font-normal leading-[1.08] tracking-[0.01em] text-slate-900 sm:text-5xl dark:text-[#eef0f5]">
          {profile?.fullName || SITE_PROFILE.fullName}
        </h1>
      </div>

      {/* Primary Role Headline */}
      <p className="mt-5 text-lg font-medium leading-snug tracking-[-0.01em] text-slate-900 sm:text-xl dark:text-[#eef0f5]">
        {displayHeadline}
      </p>

      {/* Project-Aware Intro Copy with Hover-Underline Clickable Links */}
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-[#a3a9b8]">
        3rd-year BCA student at BBD University, Lucknow—shipping full-stack products like{" "}
        <Link
          to="/projects/vistagram"
          onMouseEnter={() => prefetchRoute("/projects/vistagram")}
          onFocus={() => prefetchRoute("/projects/vistagram")}
          className={INLINE_LINK_CLASS}
        >
          VISTAGRAM
        </Link>{" "}
        and{" "}
        <Link
          to="/projects/snapurl"
          onMouseEnter={() => prefetchRoute("/projects/snapurl")}
          onFocus={() => prefetchRoute("/projects/snapurl")}
          className={INLINE_LINK_CLASS}
        >
          snapURL
        </Link>{" "}
        alongside{" "}
        <Link
          to="/projects/ai-powered-code-reviewer"
          onMouseEnter={() => prefetchRoute("/projects/ai-powered-code-reviewer")}
          onFocus={() => prefetchRoute("/projects/ai-powered-code-reviewer")}
          className={INLINE_LINK_CLASS}
        >
          AI Code Reviewer
        </Link>{" "}
        and OWASP security audits. Open to internships, full-time roles, and collaborations.
      </p>

      {/* Location + Inline Copy Email */}
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-slate-500 dark:text-[#8b93a7]">
        <span>{displayLocation}</span>
        <div className="inline-flex items-center gap-1.5">
          <a
            href={`mailto:${email}`}
            className="transition-colors duration-150 hover:text-slate-900 dark:hover:text-[#eef0f5]"
          >
            {email}
          </a>
          <button
            type="button"
            onClick={handleCopyEmail}
            aria-label={copiedEmail ? "Email copied" : "Copy email address"}
            title={copiedEmail ? "Copied" : "Copy email"}
            className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-400 transition-colors duration-150 hover:bg-black/[0.05] hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 dark:text-[#6e778c] dark:hover:bg-white/[0.06] dark:hover:text-[#eef0f5]"
          >
            {copiedEmail ? (
              <Check size={13} strokeWidth={1.6} className="text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy size={13} strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {/* Action Pills: Resume on mobile (when navbar hides it), Services on desktop */}
      <div className="mt-6 flex flex-wrap items-center gap-2 sm:gap-2.5">
        <a
          href={resumeHref}
          target="_blank"
          rel="noreferrer"
          className="group btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-medium text-white hover:bg-slate-800 sm:px-4 sm:text-sm dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white xl:hidden"
        >
          <span>Resume</span>
          <ArrowUpRight size={14} strokeWidth={1.6} className="btn-icon-ext" />
        </a>

        <Link
          to="/services"
          onMouseEnter={() => prefetchRoute("/services")}
          onFocus={() => prefetchRoute("/services")}
          className="group btn-craft hidden h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800 dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white xl:inline-flex"
        >
          <span>Services</span>
          <ArrowRight size={14} strokeWidth={1.6} className="btn-icon-right" />
        </Link>

        {externalProfiles.map((item) => (
          <a
            key={item.label}
            href={item.href}
            target="_blank"
            rel="noreferrer"
            className="group btn-craft inline-flex h-9 items-center gap-1 rounded-lg border border-black/[0.10] bg-white px-2.5 font-mono text-xs text-slate-700 hover:border-black/[0.22] hover:text-slate-950 sm:gap-1.5 sm:px-3.5 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.22] dark:hover:text-[#eef0f5]"
          >
            <span>{item.label}</span>
            <ArrowUpRight size={13} strokeWidth={1.5} className="btn-icon-ext" />
          </a>
        ))}

        <Link
          to="/support"
          onMouseEnter={() => prefetchRoute("/support")}
          onFocus={() => prefetchRoute("/support")}
          aria-label="Support my work"
          title="Support"
          className="group btn-craft inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-lg border border-black/[0.10] bg-white font-mono text-xs text-slate-700 hover:border-pink-500/35 hover:text-pink-700 sm:w-auto sm:px-3.5 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-pink-400/35 dark:hover:text-[#eef0f5]"
        >
          <Heart size={13} strokeWidth={1.5} className="btn-icon-pop text-pink-600 dark:text-[#db61a2] group-hover:fill-current" />
          <span className="hidden sm:inline">Support</span>
        </Link>
      </div>
    </section>
  );
};

const MemoizedHeroSection = memo(HeroSection);
MemoizedHeroSection.displayName = "HeroSection";

export default MemoizedHeroSection;
