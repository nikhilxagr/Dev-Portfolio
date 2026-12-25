import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  GraduationCap,
  Layers,
} from "lucide-react";
import SeoHead from "@/components/seo/SeoHead";
import FadeInUp from "@/components/animations/FadeInUp";
import { createBreadcrumbSchema, createPersonSchema } from "@/utils/seo";
import { QUICK_CONTACT, SITE_PROFILE } from "@/constants/siteData";
import { useSiteContent } from "@/context/SiteContentContext";
import GitHubActivityCalendar from "@/components/ui/GitHubActivityCalendar";
import WorkflowSimulator from "@/components/ui/WorkflowSimulator";
import { prefetchRoute } from "@/utils/prefetchRoute";

const currentChapter = [
  {
    type: "Education",
    icon: GraduationCap,
    logo: "/images/about/bbdu.png",
    logoAlt: "Babu Banarasi Das University logo",
    title: "Bachelor of Computer Applications",
    organization: "Babu Banarasi Das University",
    meta: "2024 to Present · Lucknow, UP",
    description:
      "Academic coursework in data structures, algorithms, relational and document databases, networking, and software engineering.",
    status: "In progress",
  },
  {
    type: "Focus",
    icon: Layers,
    logo: "/images/about/react.svg",
    logoAlt: "React and MERN Stack logo",
    title: "Full-Stack Web & Real-Time Systems",
    organization: "Independent & Team Builds",
    meta: "React · Node.js · Express · MongoDB · Socket.IO",
    description:
      "Building complete web products with responsive UIs, REST APIs, token authentication, WebSockets, and database modeling.",
    status: "Active practice",
  },
  {
    type: "Availability",
    icon: Briefcase,
    title: "Full-Stack Developer & SOC Roles",
    organization: "Open to Internships & Junior Roles",
    meta: "Available immediately · Remote / Hybrid / On-site",
    description:
      "Seeking full-stack engineering internships and entry-level roles to ship and maintain production software with product teams.",
    status: "Open now",
  },
];

const focusAreas = [
  {
    label: "Full-Stack Web Development",
    number: "01",
    tagline: "End-to-end web products with responsive interfaces and reliable APIs",
    items: [
      "React & Next.js client interfaces with accessible layouts",
      "RESTful APIs in Node.js & Express with explicit input validation",
      "MongoDB schema design, indexing, and aggregation pipelines",
      "JWT and OAuth authentication with role-based boundaries",
    ],
    linkText: "View projects",
    linkTo: "/projects",
  },
  {
    label: "Defensive Security & Reliability",
    number: "02",
    tagline: "Defense-in-depth across client, API, and deployment layers",
    items: [
      "TryHackMe Global Top 1% across offensive and defensive security labs",
      "OWASP Top 10 risk remediation and input sanitization practices",
      "Network reconnaissance and traffic review with Nmap and Burp Suite",
      "Express hardening with security headers, rate limiting, and hashing",
    ],
    linkText: "View skills",
    linkTo: "/skills",
  },
];

const AboutPage = () => {
  const { profile, contact } = useSiteContent();
  const activeProfileImage = profile?.profileImage || SITE_PROFILE.profileImage;
  const activeResumeUrl =
    profile?.resumeFullStack || QUICK_CONTACT.resumeFullStack || QUICK_CONTACT.resume;
  const githubUsername =
    (contact?.github || QUICK_CONTACT.github).split("/").filter(Boolean).pop() || "nikhilxagr";
  const githubProfileUrl = contact?.github || QUICK_CONTACT.github;
  const isDefaultPortrait =
    typeof activeProfileImage === "string" &&
    activeProfileImage.includes("nikhil-upload-hero");

  return (
    <>
      <SeoHead
        title="About | Nikhil Agrahari"
        noTitleSuffix
        description="About Nikhil Agrahari — 3rd-year BCA student at BBDU Lucknow, Full-Stack Developer & SOC Analyst specializing in MERN web applications and application security."
        pathname="/about"
        imageAlt="About Nikhil Agrahari"
        keywords={[
          "about Nikhil Agrahari",
          "Nikhil Agrahari portfolio",
          "BBD University BCA developer",
          "Full Stack Developer Lucknow",
          "MERN stack engineer",
        ]}
        jsonLd={[
          createPersonSchema(),
          createBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]),
        ]}
      />

      <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-20 lg:px-10">
        {/* Hero Header */}
        <header className="pb-10 sm:pb-12">
          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
            {activeProfileImage ? (
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-black/[0.10] bg-slate-100 sm:h-24 sm:w-24 dark:border-white/[0.12] dark:bg-[#11141c]">
                <img
                  src={
                    isDefaultPortrait
                      ? "/images/profile/nikhil-upload-hero-320.webp"
                      : activeProfileImage
                  }
                  srcSet={
                    isDefaultPortrait
                      ? "/images/profile/nikhil-upload-hero-320.webp 320w, /images/profile/nikhil-upload-hero-640.webp 640w"
                      : undefined
                  }
                  sizes={isDefaultPortrait ? "(max-width: 640px) 80px, 96px" : undefined}
                  alt={SITE_PROFILE.profileImageAlt}
                  className="h-full w-full object-cover object-center"
                  width={96}
                  height={96}
                  loading="eager"
                  decoding="async"
                />
              </div>
            ) : null}

            <div>
              <h1 className="font-serif text-4xl font-normal leading-[1.08] tracking-[0.01em] text-slate-900 sm:text-5xl dark:text-[#eef0f5]">
                About
              </h1>
              <p className="mt-1.5 font-mono text-xs text-slate-500 sm:text-sm dark:text-[#8b93a7]">
                {profile?.fullName || "Nikhil Agrahari"} ·{" "}
                <span className="text-emerald-700 dark:text-emerald-400">
                  Open to opportunities
                </span>
              </p>
            </div>
          </div>

          <p className="mt-5 text-lg font-medium leading-snug tracking-[-0.01em] text-slate-900 sm:text-xl dark:text-[#eef0f5]">
            {profile?.roleTitle || "Full-Stack Developer working with AI alongside SOC analysis."}
          </p>

          <div className="mt-3 max-w-3xl space-y-3 text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-[#a3a9b8]">
            <p>
              I am a 3rd-year BCA student at Babu Banarasi Das University, Lucknow—shipping
              end-to-end web products with React, Next.js, Node.js, Express, MongoDB, and Socket.IO.
            </p>
            <p>
              Alongside full-stack product delivery, I practice OWASP Top 10 security testing on
              TryHackMe (Top 1%), publish system design notes, and build AI-assisted workflows.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2 sm:gap-2.5">
            <a
              href={activeResumeUrl}
              target="_blank"
              rel="noreferrer"
              className="group btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 text-xs font-medium text-white hover:bg-slate-800 sm:px-4 sm:text-sm dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
            >
              <span>Resume</span>
              <ArrowUpRight size={14} strokeWidth={1.6} className="btn-icon-ext" />
            </a>

            <Link
              to="/projects"
              onMouseEnter={() => prefetchRoute("/projects")}
              className="group btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg border border-black/[0.10] bg-white px-3.5 font-mono text-xs text-slate-700 hover:border-black/[0.22] hover:text-slate-950 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.22] dark:hover:text-[#eef0f5]"
            >
              <span>Projects</span>
              <ArrowRight size={13} strokeWidth={1.5} className="btn-icon-right" />
            </Link>

            <Link
              to="/contact"
              onMouseEnter={() => prefetchRoute("/contact")}
              className="group btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg border border-black/[0.10] bg-white px-3.5 font-mono text-xs text-slate-700 hover:border-black/[0.22] hover:text-slate-950 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.22] dark:hover:text-[#eef0f5]"
            >
              <span>Contact</span>
              <ArrowRight size={13} strokeWidth={1.5} className="btn-icon-right" />
            </Link>
          </div>
        </header>

        {/* Section 1: Current Chapter */}
        <section aria-labelledby="current-chapter-title" className="pb-10 sm:pb-12">
          <div className="flex items-center justify-between border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
            <h2
              id="current-chapter-title"
              className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]"
            >
              Current chapter
            </h2>
            <span className="font-mono text-xs text-slate-400 dark:text-[#666d80]">
              2024 – Present
            </span>
          </div>

          <div className="relative mt-5 ml-2 border-l border-dashed border-black/[0.15] pl-6 sm:ml-2.5 sm:pl-8 dark:border-white/[0.16]">
            {currentChapter.map((item, idx) => {
              const isLast = idx === currentChapter.length - 1;
              return (
                <FadeInUp key={item.type}>
                  <div className={`relative ${isLast ? "pb-3" : "pb-12 sm:pb-14"}`}>
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[29px] top-[5px] h-2.5 w-2.5 rounded-full sm:-left-[37px] ${
                        idx === 0
                          ? "bg-slate-900 dark:bg-[#eef0f5]"
                          : "border border-black/[0.35] bg-[#f5f7fa] dark:border-white/[0.45] dark:bg-[#090a0f]"
                      }`}
                    />

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-slate-500 dark:text-[#8b93a7]">
                      <span>{item.type}</span>
                      <span>{item.meta}</span>
                      <span className="text-emerald-700 dark:text-emerald-400">{item.status}</span>
                    </div>

                    <h3 className="mt-2 font-serif text-xl font-normal leading-snug tracking-[0.01em] text-slate-900 sm:text-2xl dark:text-[#eef0f5]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500 dark:text-[#8b93a7]">
                      {item.organization}
                    </p>
                    <p className="mt-3 text-sm leading-[1.7] text-slate-700 dark:text-[#c2c7d4]">
                      {item.description}
                    </p>
                  </div>
                </FadeInUp>
              );
            })}
          </div>
        </section>

        {/* Section 2: What I Build */}
        <section aria-labelledby="what-i-build-title" className="pb-10 sm:pb-12">
          <div className="flex items-center justify-between border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
            <h2
              id="what-i-build-title"
              className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]"
            >
              Specializations
            </h2>
            <Link
              to="/journey"
              onMouseEnter={() => prefetchRoute("/journey")}
              className="group inline-flex items-center gap-1.5 font-mono text-xs text-slate-600 transition-colors hover:text-slate-950 sm:text-sm dark:text-[#a3a9b8] dark:hover:text-[#eef0f5]"
            >
              <span>Journey</span>
              <ArrowRight size={14} strokeWidth={1.5} className="btn-icon-right" />
            </Link>
          </div>

          <div className="mt-2 divide-y divide-dashed divide-black/[0.10] dark:divide-white/[0.12]">
            {focusAreas.map((area) => (
              <FadeInUp key={area.label}>
                <div className="py-7 sm:py-8">
                  <div className="flex items-start gap-3 sm:gap-5">
                    <span className="hidden pt-1 font-mono text-xs font-medium tabular-nums text-slate-400 sm:inline dark:text-[#5e667b]">
                      {area.number}
                    </span>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-serif text-xl font-normal leading-snug tracking-[0.01em] text-slate-900 sm:text-2xl dark:text-[#eef0f5]">
                        {area.label}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8]">
                        {area.tagline}
                      </p>

                      <ul className="mt-4 space-y-2.5">
                        {area.items.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-[#c2c7d4]"
                          >
                            <CheckCircle2
                              size={15}
                              strokeWidth={1.5}
                              className="mt-1 shrink-0 text-emerald-700 dark:text-emerald-400"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-4">
                        <Link
                          to={area.linkTo}
                          onMouseEnter={() => prefetchRoute(area.linkTo)}
                          className="inline-block text-xs font-medium text-slate-900 underline decoration-black/30 underline-offset-4 transition-colors hover:text-emerald-700 hover:decoration-emerald-600 sm:text-[13px] dark:text-[#eef0f5] dark:decoration-white/35 dark:hover:text-emerald-400 dark:hover:decoration-emerald-400"
                        >
                          {area.linkText}
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </FadeInUp>
            ))}
          </div>
        </section>

        {/* Section 3: How I Work */}
        <section aria-labelledby="workflow-title" className="pb-10 sm:pb-12">
          <div className="mb-6 flex items-center justify-between border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
            <h2
              id="workflow-title"
              className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]"
            >
              How I work
            </h2>
            <span className="font-mono text-xs text-slate-400 dark:text-[#666d80]">
              6-stage SDLC
            </span>
          </div>

          <WorkflowSimulator />
        </section>

        {/* Section 4: GitHub Activity */}
        <section aria-labelledby="about-github-title" className="pb-10 sm:pb-12">
          <GitHubActivityCalendar
            username={githubUsername}
            profileUrl={githubProfileUrl}
            headingId="about-github-title"
            showHeader
          />
        </section>

        {/* Quiet Closing Row */}
        <div className="flex flex-col justify-between gap-4 border-t border-dashed border-black/[0.12] pt-8 sm:flex-row sm:items-center dark:border-white/[0.14]">
          <div>
            <h2 className="font-serif text-2xl font-normal text-slate-900 dark:text-[#eef0f5]">
              Available for full-stack work
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-[#a3a9b8]">
              Internships, freelance builds, or security-minded web engineering.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/contact"
              className="btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 text-xs font-medium text-white hover:bg-slate-800 sm:text-sm dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
            >
              <span>Get in touch</span>
              <ArrowRight size={14} strokeWidth={1.5} className="btn-icon-right" />
            </Link>
            <a
              href={activeResumeUrl}
              target="_blank"
              rel="noreferrer"
              className="group btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg border border-black/[0.10] bg-white px-3.5 font-mono text-xs text-slate-700 hover:border-black/[0.22] hover:text-slate-950 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.22] dark:hover:text-[#eef0f5]"
            >
              <span>Resume</span>
              <ArrowUpRight size={13} strokeWidth={1.5} className="btn-icon-ext" />
            </a>
          </div>
        </div>
      </div>
    </>
  );
};

export default AboutPage;
