import { useState } from "react";
import clsx from "clsx";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Code2,
  Layers,
  RefreshCw,
  Rocket,
  ShieldCheck,
} from "lucide-react";

const SDLC_PHASES = [
  {
    number: "01",
    title: "Planning & Requirements",
    stage: "Scope & Feasibility",
    icon: ClipboardList,
    summary:
      "Define the core problem, user flows, edge cases, and security boundaries before any code is written.",
    deliverables: [
      "User stories and feature priority list",
      "Technical feasibility and dependency check",
      "Clear acceptance criteria for each flow",
    ],
    output: "Approved scope & feature plan",
    tools: ["User Flows", "System Notes", "Threat Model"],
  },
  {
    number: "02",
    title: "System Design",
    stage: "Architecture & Contracts",
    icon: Layers,
    summary:
      "Design database schemas, folder structure, component boundaries, and predictable REST API payloads.",
    deliverables: [
      "MongoDB schemas with indexes and TTL rules",
      "Modular React component and state layout",
      "API route contracts verified early",
    ],
    output: "Database schema & API specification",
    tools: ["MongoDB Schema", "REST API", "Postman"],
  },
  {
    number: "03",
    title: "Implementation",
    stage: "Full-Stack Build",
    icon: Code2,
    summary:
      "Write clean, modular frontend interfaces and server controllers with explicit validation and error handling.",
    deliverables: [
      "Responsive Light & Dark UI with Tailwind CSS",
      "Express controllers with clear status responses",
      "Real-time WebSocket rooms and file uploads",
    ],
    output: "Working application modules",
    tools: ["React", "Node.js", "Express", "Tailwind CSS"],
  },
  {
    number: "04",
    title: "Testing & Security",
    stage: "QA & OWASP Verification",
    icon: ShieldCheck,
    summary:
      "Audit authentication, rate limiting, input sanitization, and edge cases so defects are caught before release.",
    deliverables: [
      "Payload validation, XSS, and injection defense",
      "JWT / HTTP-only cookie and CORS verification",
      "Cross-device layout and API edge testing",
    ],
    output: "Verified & hardened build",
    tools: ["OWASP Top 10", "ESLint", "Burp Suite"],
  },
  {
    number: "05",
    title: "Deployment",
    stage: "Production Release",
    icon: Rocket,
    summary:
      "Ship production builds with separated environment secrets, TLS encryption, and post-deploy smoke checks.",
    deliverables: [
      "Automated frontend & API hosting builds",
      "Custom domain DNS and SSL configuration",
      "Health-check and checkout flow verification",
    ],
    output: "Live production environment",
    tools: ["Vercel", "Render", "Git CI/CD"],
  },
  {
    number: "06",
    title: "Maintenance",
    stage: "Monitor & Iterate",
    icon: RefreshCw,
    summary:
      "Track live errors, database performance, and user feedback to ship focused fixes and incremental upgrades.",
    deliverables: [
      "Runtime error & webhook log inspection",
      "Query tuning and UX refinements from real usage",
      "Dependency updates and security patching",
    ],
    output: "Reliable long-term operation",
    tools: ["Monitoring", "Analytics", "Iterative Fixes"],
  },
];

const WorkflowSimulator = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = SDLC_PHASES[activeIndex];
  const CurrentIcon = current.icon;

  const prevStep = () =>
    setActiveIndex((prev) => (prev - 1 + SDLC_PHASES.length) % SDLC_PHASES.length);
  const nextStep = () =>
    setActiveIndex((prev) => (prev + 1) % SDLC_PHASES.length);

  return (
    <div className="space-y-5">
      {/* Compact Horizontal Step Pills */}
      <div className="flex flex-wrap gap-2">
        {SDLC_PHASES.map((phase, idx) => {
          const isSelected = activeIndex === idx;
          return (
            <button
              key={phase.number}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={clsx(
                "inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-150",
                isSelected
                  ? "border-emerald-600/45 bg-emerald-500/[0.08] text-slate-950 dark:border-emerald-500/45 dark:bg-emerald-500/12 dark:text-white"
                  : "border-black/[0.08] bg-white text-slate-600 hover:border-black/[0.18] hover:text-slate-950 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.18] dark:hover:text-[#eef0f5]",
              )}
            >
              <span
                className={clsx(
                  "font-mono text-[11px] tabular-nums",
                  isSelected
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-slate-400 dark:text-[#666d80]",
                )}
              >
                {phase.number}
              </span>
              <span>{phase.title.split(" & ")[0]}</span>
            </button>
          );
        })}
      </div>

      {/* Single Calm Editorial Brief Panel */}
      <article className="rounded-xl border border-black/[0.08] bg-white p-5 sm:p-6 dark:border-white/[0.08] dark:bg-[#11141c]">
        <div className="flex items-center justify-between border-b border-black/[0.06] pb-3.5 dark:border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <CurrentIcon
              size={16}
              strokeWidth={1.6}
              className="text-emerald-700 dark:text-emerald-400"
            />
            <span className="font-mono text-xs tabular-nums text-emerald-700 dark:text-emerald-400">
              Phase {current.number} / 06 · {current.stage}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={prevStep}
              aria-label="Previous phase"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-black/[0.08] text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-950 dark:border-white/[0.08] dark:text-[#a3a9b8] dark:hover:border-white/[0.18] dark:hover:text-white"
            >
              <ArrowLeft size={14} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={nextStep}
              aria-label="Next phase"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-black/[0.08] text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-950 dark:border-white/[0.08] dark:text-[#a3a9b8] dark:hover:border-white/[0.18] dark:hover:text-white"
            >
              <ArrowRight size={14} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <h3 className="mt-4 font-serif text-xl font-normal tracking-[-0.01em] text-slate-900 sm:text-2xl dark:text-[#eef0f5]">
          {current.title}
        </h3>

        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8]">
          {current.summary}
        </p>

        <ul className="mt-4 space-y-2 border-t border-black/[0.06] pt-4 dark:border-white/[0.06]">
          {current.deliverables.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-[#d1d5df]"
            >
              <CheckCircle2
                size={15}
                strokeWidth={1.5}
                className="mt-0.5 shrink-0 text-emerald-700 dark:text-emerald-400"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.06] pt-3.5 font-mono text-xs dark:border-white/[0.06]">
          <span className="text-slate-500 dark:text-[#8b93a7]">
            Output: <span className="text-slate-900 dark:text-[#eef0f5]">{current.output}</span>
          </span>

          <div className="flex flex-wrap gap-x-3 gap-y-1 text-emerald-700 dark:text-emerald-400">
            {current.tools.map((tool) => (
              <span key={tool}>{tool}</span>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
};

export default WorkflowSimulator;
