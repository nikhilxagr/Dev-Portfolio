import { useState } from "react";
import { Link } from "react-router-dom";
import clsx from "clsx";
import {
  ArrowRight,
  ArrowUpRight,
  Cpu,
  Layers,
  Server,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import SeoHead from "@/components/seo/SeoHead";
import SkillLogoBadge from "@/components/ui/SkillLogoBadge";
import SkillsSection from "@/components/home/SkillsSection";
import { createBreadcrumbSchema } from "@/utils/seo";
import { prefetchRoute } from "@/utils/prefetchRoute";

const DOMAIN_SECTIONS = [
  {
    id: "full-stack",
    number: "01",
    title: "Full-Stack Web & Real-Time Engineering",
    category: "Full Stack",
    icon: Layers,
    summary:
      "Complete web applications pairing responsive React frontends with bidirectional Socket.IO WebSockets and MongoDB models.",
    skillsUsed: [
      "React",
      "Next.js",
      "TypeScript",
      "Node.js",
      "Express.js",
      "Socket.io",
      "MongoDB",
      "Tailwind CSS",
      "Redux Toolkit",
      "JWT",
      "Cloudinary",
    ],
    projectExamples: [
      {
        slug: "whatsapp-fullstack-clone",
        name: "WhatsApp Clone",
        tagline: "Real-time messaging, 24h status stories, and dual OTP verification",
        appliedSkills: ["React 19", "Socket.IO", "MongoDB TTL", "Cloudinary", "Nodemailer", "Twilio"],
        highlight:
          "1-on-1 chat rooms with Socket.IO, 24-hour status stories via MongoDB TTL expiry, and Email/SMS OTP verification.",
        liveUrl: "https://whatsapp-webclone.vercel.app/",
        githubUrl: "https://github.com/nikhilxagr/whatsapp-fullstack-clone",
      },
      {
        slug: "vistagram",
        name: "VISTAGRAM",
        tagline: "Real-time social platform with feeds, Reels, and direct messaging",
        appliedSkills: ["React (Vite)", "Redux Toolkit", "Socket.IO", "MongoDB", "Cloudinary"],
        highlight:
          "Post feeds, snap-scrolling video Reels, HTTP-only cookie + Bearer auth, and live WebSocket notifications.",
        liveUrl: "https://myvistagram.vercel.app/",
        githubUrl: "https://github.com/nikhilxagr/Vistagram",
      },
    ],
  },
  {
    id: "backend-saas",
    number: "02",
    title: "Backend Architecture, APIs & SaaS Systems",
    category: "Backend",
    icon: Server,
    summary:
      "Resilient REST APIs, multi-role access boundaries, verified payment webhooks, and server-side aggregation pipelines.",
    skillsUsed: [
      "Node.js",
      "Express.js",
      "MongoDB",
      "Redis",
      "Cashfree & Razorpay",
      "Google OAuth 2.0",
      "Postman",
      "yt-dlp",
      "FFmpeg",
      "Python",
    ],
    projectExamples: [
      {
        slug: "smart-lms",
        name: "Smart LMS",
        tagline: "Multi-role course platform with verified Razorpay webhooks",
        appliedSkills: ["Node.js", "Express", "MongoDB Atlas", "Razorpay Webhooks", "Google OAuth 2.0"],
        highlight:
          "Cryptographic Razorpay webhook signature verification for instant course unlocks, Google OAuth, and role isolation.",
        liveUrl: "",
        githubUrl: "https://github.com/nikhilxagr/smart-lms-mern",
      },
      {
        slug: "smartmess",
        name: "SmartMess",
        tagline: "Hostel dining operations with RBAC and MongoDB aggregations",
        appliedSkills: ["Express.js", "MongoDB Aggregations", "JWT RBAC", "Vercel"],
        highlight:
          "REST routes for digital attendance, complaint tickets, and aggregation pipelines for meal ratings.",
        liveUrl: "https://smartmesslms.vercel.app/",
        githubUrl: "https://github.com/nikhilxagr/SmartMess",
      },
      {
        slug: "intube",
        name: "InTube",
        tagline: "Stateless media extractor with live FFmpeg stream merging",
        appliedSkills: ["Node.js (ESM)", "Express.js", "yt-dlp", "FFmpeg", "Innertube API"],
        highlight:
          "Dual-engine fallback combining yt-dlp and Innertube with FFmpeg on-the-fly muxing and automatic cleanup.",
        liveUrl: "https://intubedl.vercel.app/",
        githubUrl: "https://github.com/nikhilxagr/InTube",
      },
    ],
  },
  {
    id: "ai-systems",
    number: "03",
    title: "AI Integration & Developer Workflows",
    category: "AI",
    icon: Cpu,
    summary:
      "Integrating Large Language Models into web applications for semantic search, structured document review, and code analysis.",
    skillsUsed: [
      "Gemini API",
      "Prompt Engineering",
      "Semantic Search",
      "React",
      "Node.js",
      "Express.js",
      "MongoDB",
    ],
    projectExamples: [
      {
        slug: "kanoon-mate",
        name: "Kanoon-Mate",
        tagline: "AI legal document assistant & case tracking prototype",
        appliedSkills: ["Gemini API", "OCR", "Structured Prompts", "Node.js", "React"],
        highlight:
          "Built during Nerds Hack Days Lucknow to summarize legal paperwork, detect sections, and track hearings.",
        liveUrl: "",
        githubUrl: "https://github.com/nikhilxagr/Kanoon-Mate--HackethonProjects-",
      },
      {
        slug: "ai-powered-code-reviewer",
        name: "AI Powered Code Reviewer",
        tagline: "Code inspection workspace with persistent review history",
        appliedSkills: ["Gemini API", "React", "Node.js", "Express.js", "MongoDB"],
        highlight:
          "Proxied Gemini evaluation calls through Express endpoints to audit code snippets and save review history.",
        liveUrl: "",
        githubUrl: "https://github.com/nikhilxagr/AI-Powered-Code-Reviewer-MERN-Project",
      },
    ],
  },
  {
    id: "cybersecurity",
    number: "04",
    title: "Cybersecurity, Auditing & Defense",
    category: "Cybersecurity",
    icon: ShieldCheck,
    summary:
      "OWASP Top 10 defensive controls, proxy traffic inspection, and network diagnostics across web apps and lab environments.",
    skillsUsed: [
      "Kali Linux",
      "Burp Suite",
      "Nmap",
      "Wireshark",
      "Metasploit",
      "OWASP",
      "TryHackMe",
      "Linux",
    ],
    projectExamples: [
      {
        slug: "security-audits",
        name: "Web Application Defense & OWASP Auditing",
        tagline: "Vulnerability testing and backend defense hardening",
        appliedSkills: ["Burp Suite", "OWASP Top 10", "Input Sanitization", "JWT Hardening"],
        highlight:
          "Intercept proxy testing in authorized labs verifying protection against SQLi, XSS, CSRF, and broken access controls.",
        liveUrl: "",
        githubUrl: "https://tryhackme.com/p/nikhilxagr",
        externalTarget: true,
      },
      {
        slug: "network-recon",
        name: "Network Diagnostics & Traffic Analysis",
        tagline: "Port discovery, service enumeration, and packet inspection",
        appliedSkills: ["Nmap", "Wireshark", "Kali Linux", "Metasploit", "TryHackMe"],
        highlight:
          "Host discovery and service enumeration with Nmap, packet inspection in Wireshark, and 275+ completed TryHackMe rooms.",
        liveUrl: "",
        githubUrl: "https://tryhackme.com/p/nikhilxagr",
        externalTarget: true,
      },
    ],
  },
  {
    id: "core-web-devops",
    number: "05",
    title: "Core Web Standards & Cloud Delivery",
    category: "DevOps",
    icon: Terminal,
    summary:
      "Foundation in browser APIs, Git workflows, Linux CLI tooling, and production deployment across Vercel and Render.",
    skillsUsed: [
      "JavaScript",
      "HTML",
      "CSS",
      "Docker",
      "Git",
      "GitHub",
      "Vercel",
      "Render",
      "Linux",
      "VS Code",
      "Postman",
    ],
    projectExamples: [
      {
        slug: "snapurl",
        name: "snapURL · URL Shortener & Cloud Delivery",
        tagline: "Custom slug routing, Redis caching, and QR PNG exports",
        appliedSkills: ["React", "Node.js", "Express.js", "MongoDB", "Redis", "Vercel"],
        highlight:
          "Readable custom slug routing, password and expiry gates, downloadable QR PNGs, and production Vercel deployments.",
        liveUrl: "https://nowsnapurl.vercel.app/",
        githubUrl: "https://github.com/nikhilxagr/snapURL",
      },
      {
        slug: "notes-app",
        name: "Core JavaScript Web Utilities",
        tagline: "Zero-dependency client apps built with pure web standards",
        appliedSkills: ["HTML5", "CSS3", "JavaScript", "LocalStorage", "Web APIs"],
        highlight:
          "Client utilities including Notes App, QRCode Generator, Weather App, and Text-to-Speech using native browser APIs.",
        liveUrl: "https://notes-app-agr.netlify.app/",
        githubUrl: "https://github.com/nikhilxagr/Web-Dev-Projects",
      },
    ],
  },
];

const CATEGORY_TABS = ["All", "Full Stack", "Backend", "AI", "Cybersecurity", "DevOps"];

const SkillsPage = () => {
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredDomains = DOMAIN_SECTIONS.filter((domain) =>
    activeCategory === "All" ? true : domain.category === activeCategory,
  );

  return (
    <>
      <SeoHead
        title="Skills | Nikhil Agrahari"
        noTitleSuffix
        description="Core technical skills of Nikhil Agrahari across React, Node.js, Express, MongoDB, Python, OWASP Top 10 security, and system tooling."
        pathname="/skills"
        imageAlt="Nikhil Agrahari — Technical Skills & Applied Projects"
        keywords={[
          "Nikhil Agrahari skills",
          "MERN stack projects",
          "React Node.js MongoDB developer",
          "Cybersecurity tools Burp Suite Kali Linux",
        ]}
        jsonLd={createBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Skills", path: "/skills" },
        ])}
      />

      <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-20 lg:px-10">
        {/* Editorial Page Header */}
        <header className="pb-10">
          <h1 className="font-serif text-4xl font-normal leading-[1.08] tracking-[0.01em] text-slate-900 sm:text-5xl dark:text-[#eef0f5]">
            Skills
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-[#a3a9b8]">
            Languages, frameworks, databases, and security tools backed by shipped builds. Hover or tap any skill pill below to inspect matching projects.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <Link
              to="/projects"
              onMouseEnter={() => prefetchRoute("/projects")}
              className="btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 text-xs font-medium text-white hover:bg-slate-800 sm:text-sm dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
            >
              <span>Explore projects</span>
              <ArrowRight size={14} strokeWidth={1.5} className="btn-icon-right" />
            </Link>
            <Link
              to="/services"
              onMouseEnter={() => prefetchRoute("/services")}
              className="btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg border border-black/[0.10] bg-white px-3.5 font-mono text-xs text-slate-700 hover:border-black/[0.22] hover:text-slate-950 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.22] dark:hover:text-[#eef0f5]"
            >
              <span>Services</span>
              <ArrowRight size={13} strokeWidth={1.5} className="btn-icon-right" />
            </Link>
          </div>
        </header>

        {/* Home-Consistent Interactive Stack Matrix */}
        <SkillsSection hideAllLink compact />

        {/* Applied Domains Ledger */}
        <section aria-labelledby="applied-domains-title">
          <div className="flex flex-wrap items-center justify-between gap-3 border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
            <h2
              id="applied-domains-title"
              className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]"
            >
              Applied domains
            </h2>
            <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-[#666d80]">
              {filteredDomains.length} {filteredDomains.length === 1 ? "domain" : "domains"}
            </span>
          </div>

          {/* Quiet Filter Row */}
          <div className="mt-4 flex flex-wrap gap-2">
            {CATEGORY_TABS.map((cat) => {
              const isSelected = activeCategory === cat;
              const count =
                cat === "All"
                  ? DOMAIN_SECTIONS.length
                  : DOMAIN_SECTIONS.filter((d) => d.category === cat).length;

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={clsx(
                    "inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors duration-150",
                    isSelected
                      ? "border-emerald-600/45 bg-emerald-500/[0.08] text-slate-950 dark:border-emerald-500/45 dark:bg-emerald-500/12 dark:text-white"
                      : "border-black/[0.08] bg-white text-slate-600 hover:border-black/[0.18] hover:text-slate-950 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.18] dark:hover:text-[#eef0f5]",
                  )}
                >
                  <span>{cat}</span>
                  <span
                    className={clsx(
                      "font-mono text-[11px] tabular-nums",
                      isSelected
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-slate-400 dark:text-[#666d80]",
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Hairline-Divided Domain Rows */}
          <div className="mt-3 divide-y divide-dashed divide-black/[0.10] dark:divide-white/[0.12]">
            {filteredDomains.map((domain) => {
              const DomainIcon = domain.icon;

              return (
                <article key={domain.id} className="py-8 sm:py-9">
                  <div className="flex items-start gap-3 sm:gap-5">
                    <span className="hidden pt-1 font-mono text-xs font-medium tabular-nums text-slate-400 sm:inline dark:text-[#5e667b]">
                      {domain.number}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-700 dark:text-emerald-400">
                          <DomainIcon size={13} strokeWidth={1.6} />
                          <span>{domain.category}</span>
                        </span>
                        <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-[#666d80]">
                          {domain.skillsUsed.length} tools
                        </span>
                      </div>

                      <h3 className="mt-1.5 font-serif text-xl font-normal leading-snug tracking-[0.01em] text-slate-900 sm:text-2xl dark:text-[#eef0f5]">
                        {domain.title}
                      </h3>

                      <p className="mt-2 text-sm leading-[1.7] text-slate-600 dark:text-[#a3a9b8]">
                        {domain.summary}
                      </p>

                      {/* Clean Inline Technology Badges */}
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {domain.skillsUsed.map((skill) => (
                          <SkillLogoBadge key={skill} skill={skill} />
                        ))}
                      </div>

                      {/* Applied Case Studies (dashed hairline list rows) */}
                      <div className="mt-5 divide-y divide-dashed divide-black/[0.08] border-t border-dashed border-black/[0.08] dark:divide-white/[0.10] dark:border-white/[0.10]">
                        {domain.projectExamples.map((project) => (
                          <div key={project.name} className="py-3.5 first:pt-3.5 last:pb-0">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              {project.externalTarget ? (
                                <a
                                  href={project.githubUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="group inline-flex items-center gap-1.5 font-serif text-lg font-normal text-slate-900 underline decoration-black/25 underline-offset-4 transition-colors hover:text-emerald-700 hover:decoration-emerald-600 dark:text-[#eef0f5] dark:decoration-white/25 dark:hover:text-emerald-400 dark:hover:decoration-emerald-400"
                                >
                                  <span>{project.name}</span>
                                  <ArrowUpRight size={13} strokeWidth={1.5} className="btn-icon-ext" />
                                </a>
                              ) : (
                                <Link
                                  to={`/projects/${project.slug}`}
                                  onMouseEnter={() => prefetchRoute(`/projects/${project.slug}`)}
                                  className="group inline-flex items-center gap-1.5 font-serif text-lg font-normal text-slate-900 underline decoration-black/25 underline-offset-4 transition-colors hover:text-emerald-700 hover:decoration-emerald-600 dark:text-[#eef0f5] dark:decoration-white/25 dark:hover:text-emerald-400 dark:hover:decoration-emerald-400"
                                >
                                  <span>{project.name}</span>
                                  <ArrowRight size={13} strokeWidth={1.5} className="btn-icon-right" />
                                </Link>
                              )}

                              {project.liveUrl ? (
                                <a
                                  href={project.liveUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-mono text-xs text-slate-500 underline decoration-black/20 underline-offset-4 transition-colors hover:text-slate-950 dark:text-[#7a8296] dark:decoration-white/20 dark:hover:text-[#eef0f5]"
                                >
                                  Live
                                </a>
                              ) : null}
                            </div>

                            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#a3a9b8]">
                              {project.highlight}
                            </p>

                            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                              {project.appliedSkills.map((tech) => (
                                <span key={tech}>{tech}</span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Quiet Closing CTA */}
        <div className="mt-6 flex flex-col justify-between gap-4 border-t border-dashed border-black/[0.12] pt-8 sm:flex-row sm:items-center dark:border-white/[0.14]">
          <div>
            <h2 className="font-serif text-2xl font-normal text-slate-900 dark:text-[#eef0f5]">
              Need these capabilities on your build?
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-[#a3a9b8]">
              Explore transparent development packages or get in touch directly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/services"
              className="btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 text-xs font-medium text-white hover:bg-slate-800 sm:text-sm dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
            >
              <span>Explore services</span>
              <ArrowRight size={14} strokeWidth={1.5} className="btn-icon-right" />
            </Link>
            <Link
              to="/contact"
              className="btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg border border-black/[0.10] bg-white px-3.5 font-mono text-xs text-slate-700 hover:border-black/[0.22] hover:text-slate-950 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.22] dark:hover:text-[#eef0f5]"
            >
              <span>Contact</span>
              <ArrowRight size={13} strokeWidth={1.5} className="btn-icon-right" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default SkillsPage;
