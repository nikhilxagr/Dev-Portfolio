import { memo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, GraduationCap, Heart, Mail, Terminal, Layers, ShieldCheck } from "lucide-react";
import { FaGithub, FaLinkedinIn, FaWhatsapp, FaInstagram } from "react-icons/fa";
import { QUICK_CONTACT, SITE_PROFILE } from "@/constants/siteData";
import { useSiteContent } from "@/context/SiteContentContext";
import { prefetchRoute } from "@/utils/prefetchRoute";

const SOCIAL_ICON_LINKS = [
  {
    icon: FaGithub,
    href: QUICK_CONTACT?.github || "https://github.com/nikhilxagr",
    label: "GitHub",
  },
  {
    icon: FaLinkedinIn,
    href: QUICK_CONTACT?.linkedin || "https://www.linkedin.com/in/nikhilxagr/",
    label: "LinkedIn",
  },
  {
    icon: FaWhatsapp,
    href: QUICK_CONTACT?.whatsapp || "https://wa.me/7897872883",
    label: "WhatsApp",
  },
  {
    icon: FaInstagram,
    href: "https://www.instagram.com/nikhilxagr/",
    label: "Instagram",
  },
];

const SKILL_TAGS = [
  { icon: Terminal, label: "Python" },
  { icon: Layers, label: "Full Stack" },
  { icon: ShieldCheck, label: "SOC Analyst" },
];

const HeroSection = () => {
  const { profile, contact } = useSiteContent();

  const socialIconLinks = [
    {
      icon: FaGithub,
      href: contact?.github || QUICK_CONTACT?.github || "https://github.com/nikhilxagr",
      label: "GitHub",
    },
    {
      icon: FaLinkedinIn,
      href: contact?.linkedin || QUICK_CONTACT?.linkedin || "https://www.linkedin.com/in/nikhilxagr/",
      label: "LinkedIn",
    },
    {
      icon: FaWhatsapp,
      href: contact?.whatsapp || QUICK_CONTACT?.whatsapp || "https://wa.me/7897872883",
      label: "WhatsApp",
    },
    {
      icon: FaInstagram,
      href: contact?.instagram || "https://www.instagram.com/nikhilxagr/",
      label: "Instagram",
    },
  ];

  const heroImage = profile?.profileImage || SITE_PROFILE.profileImage;
  const isDefaultHeroPortrait =
    typeof heroImage === "string" && heroImage.includes("nikhil-upload-hero");

  return (
    <section className="relative w-full pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-24 lg:pb-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">

          {/* Left Column: Text & Actions */}
          <div className="order-2 flex flex-col text-center sm:text-left lg:order-1">

            {/* Eyebrow badge */}
            <div className="mb-5 flex items-center justify-center gap-2 sm:justify-start">
              <span className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white px-3 py-1 text-xs font-medium text-slate-700 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#a3a9b8]">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                <span>{profile?.welcomeBadge || "Welcome to my portfolio"}</span>
              </span>
            </div>

            {/* Primary Display Heading — painted immediately for LCP */}
            <h1 className="font-display leading-[1.0] tracking-[-0.03em] text-slate-900 dark:text-[#eef0f5]">
              <span className="block text-5xl font-semibold sm:text-6xl lg:text-7xl">{profile?.headlineFirst || "Nikhil"}</span>
              <span className="block text-5xl font-semibold text-emerald-700 dark:text-emerald-400 sm:text-6xl lg:text-7xl">{profile?.headlineAccent || "Agrahari"}</span>
            </h1>

            {/* Subtitle role line */}
            <p className="mt-4 text-sm font-medium text-slate-600 dark:text-[#a3a9b8] sm:text-base">
              {profile?.roleTitle || "Full-Stack Developer & Security Researcher"}
            </p>

            {/* Skill tags row */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              {SKILL_TAGS.map((tagItem) => {
                const Icon = tagItem.icon;
                return (
                <span
                  key={tagItem.label}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-black/[0.08] bg-white px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#d1d5df]"
                >
                  <Icon size={13} strokeWidth={1.5} className="text-emerald-700 dark:text-emerald-400" />
                  {tagItem.label}
                </span>
                );
              })}
            </div>

            {/* Education Context */}
            <div className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-600 sm:justify-start dark:text-[#8b93a7]">
              <GraduationCap size={15} strokeWidth={1.5} className="shrink-0 text-emerald-700 dark:text-emerald-400" />
              <span>{profile?.educationLine || "BCA at BBDU Lucknow, India"}</span>
            </div>

            {/* Open for work badge */}
            <div className="mt-3 flex items-center justify-center sm:justify-start">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/25 bg-emerald-500/[0.08] px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                {profile?.availabilityPill || "Open for Internships & Freelance"}
              </span>
            </div>

            {/* CTA Buttons */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
              <Link
                to="/services"
                onMouseEnter={() => prefetchRoute("/services")}
                onFocus={() => prefetchRoute("/services")}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-emerald-700 px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-emerald-800 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
              >
                Book Service
                <ArrowRight size={15} strokeWidth={1.5} />
              </Link>
              <Link
                to="/projects"
                onMouseEnter={() => prefetchRoute("/projects")}
                onFocus={() => prefetchRoute("/projects")}
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-black/[0.10] bg-white px-5 text-sm font-medium text-slate-800 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5] dark:hover:border-white/[0.18] dark:hover:bg-[#1a1e28]"
              >
                View Projects
                <ArrowRight size={15} strokeWidth={1.5} className="text-slate-600 dark:text-[#8b93a7]" />
              </Link>
              <Link
                to="/contact"
                onMouseEnter={() => prefetchRoute("/contact")}
                onFocus={() => prefetchRoute("/contact")}
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-black/[0.10] bg-white px-5 text-sm font-medium text-slate-800 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5] dark:hover:border-white/[0.18] dark:hover:bg-[#1a1e28]"
              >
                <Mail size={15} strokeWidth={1.5} className="text-slate-600 dark:text-[#8b93a7]" />
                Contact Me
              </Link>
            </div>

            {/* Social Links */}
            <div className="mt-6 flex items-center justify-center gap-2 sm:justify-start">
              {socialIconLinks.map((social) => {
                const Icon = social.icon;
                return (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  title={social.label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-black/[0.08] bg-white text-slate-600 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#8b93a7] dark:hover:border-white/[0.16] dark:hover:bg-[#1a1e28] dark:hover:text-[#eef0f5]"
                >
                  <Icon size={16} />
                </a>
                );
              })}
              <Link
                to="/support"
                onMouseEnter={() => prefetchRoute("/support")}
                onFocus={() => prefetchRoute("/support")}
                aria-label="Support my work"
                title="Support"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-black/[0.08] bg-white text-pink-600 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#db61a2] dark:hover:border-white/[0.16] dark:hover:bg-[#1a1e28]"
              >
                <Heart size={16} strokeWidth={1.5} />
              </Link>
            </div>
          </div>

          {/* Right Column: Circular Portrait */}
          <div className="order-1 mx-auto flex w-full max-w-xs justify-center sm:max-w-sm lg:order-2">
            {heroImage ? (
              <div className="relative h-60 w-60 overflow-hidden rounded-full border-2 border-black/[0.08] bg-slate-100 sm:h-72 sm:w-72 lg:h-80 lg:w-80 dark:border-white/[0.10] dark:bg-[#11141c]">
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
                      ? "(max-width: 640px) 240px, (max-width: 1024px) 288px, 320px"
                      : undefined
                  }
                  alt={SITE_PROFILE.profileImageAlt}
                  className="h-full w-full object-cover object-center"
                  width={320}
                  height={320}
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                />
              </div>
            ) : null}
          </div>

        </div>
      </div>
    </section>
  );
};

const MemoizedHeroSection = memo(HeroSection);
MemoizedHeroSection.displayName = "HeroSection";

export default MemoizedHeroSection;
