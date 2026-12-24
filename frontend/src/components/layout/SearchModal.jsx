import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";
import { acquireScrollLock, releaseScrollLock } from "@/utils/scrollLock";
import {
  BookOpen,
  Briefcase,
  Check,
  Code2,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  FileText,
  Folder,
  GitBranch,
  Hash,
  Heart,
  Home,
  Mail,
  MessageCircle,
  Milestone,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  User,
} from "lucide-react";
import {
  CORE_STACK_MATRIX,
  NAV_LINKS,
  QUICK_CONTACT,
  SKILL_GROUPS,
  SOCIAL_LINKS,
} from "@/constants/siteData";
import { SIGNATURE_PROJECTS } from "@/data/projectsData";
import { BLOG_POSTS } from "@/data/blogsData";
import { journeyData as STATIC_JOURNEY_DATA } from "@/data/journeyData";
import { SERVICE_OFFERINGS } from "@/data/servicesData";
import { useTheme } from "@/context/ThemeContext";
import { useSiteContent } from "@/context/SiteContentContext";
import { isFuzzyTokenMatch } from "@/utils/fuzzyMatch";
import { getProjectsForSkill } from "@/utils/skillProjects";

const MotionDiv = motion.div;
const RECENT_SEARCHES_KEY = "portfolio_recent_searches";

const SCOPE_TABS = [
  { id: "all", label: "All" },
  { id: "page", label: "Pages" },
  { id: "project", label: "Projects" },
  { id: "service", label: "Services" },
  { id: "blog", label: "Blog" },
  { id: "skill", label: "Skills" },
  { id: "hackathon", label: "Journey" },
  { id: "social", label: "Profiles" },
  { id: "action", label: "Actions" },
];

const TYPE_LABELS = {
  page: "Pages",
  project: "Projects",
  service: "Services",
  blog: "Blog",
  hackathon: "Journey",
  skill: "Skills",
  social: "Profiles",
  action: "Actions",
};

const TYPE_ORDER = [
  "page",
  "project",
  "service",
  "blog",
  "hackathon",
  "skill",
  "social",
  "action",
];

const PAGE_DESCRIPTIONS = {
  "/": "",
  "/projects": "Work and case studies",
  "/services": "What I build, with prices",
  "/journey": "Timeline",
  "/blog": "Articles & system design",
  "/about": "Background and education",
  "/skills": "Tools and languages",
  "/contact": "Email and availability",
  "/support": "Cashfree & PayPal",
};

const SHORT_PROJECT_SUMMARIES = {
  "whatsapp-fullstack-clone": "Real-time chat, stories, and OTP auth",
  vistagram: "Social media feed, reels, and direct chat",
  "kanoon-mate": "AI legal assistant and document analyzer",
  snapurl: "Short links, QR PNG export & expiry",
};

const shortenText = (value = "", maxLen = 44) => {
  const clean = String(value).replace(/\s+/g, " ").trim();
  if (!clean) return "";
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen).replace(/\s+\S*$/, "")}…`;
};

const tokenise = (str = "") =>
  String(str)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

const scoreItem = (item, rawQuery) => {
  if (!rawQuery.trim()) return 0;
  const queryTokens = tokenise(rawQuery);
  if (queryTokens.length === 0) return 0;

  const label = item.label.toLowerCase();
  const corpus = item._corpus;
  let total = 0;

  for (const qToken of queryTokens) {
    if (label === qToken) {
      total += 100;
      continue;
    }
    if (label.startsWith(qToken)) {
      total += 80;
      continue;
    }
    if (label.includes(qToken)) {
      total += 60;
      continue;
    }
    if (item.keywords.some((k) => k.startsWith(qToken))) {
      total += 45;
      continue;
    }
    if (corpus.includes(qToken)) {
      total += 30;
      continue;
    }
    if (item.keywords.some((k) => k.includes(qToken))) {
      total += 15;
      continue;
    }
    if (item.keywords.some((kw) => isFuzzyTokenMatch(qToken, kw))) {
      total += 12;
    }
  }

  return total / queryTokens.length;
};

const saveRecentSearch = (term) => {
  const clean = term.trim();
  if (clean.length < 2) return;
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCHES_KEY);
    const parsed = JSON.parse(raw || "[]");
    const prev = (Array.isArray(parsed) ? parsed : []).filter(
      (entry) => entry.toLowerCase() !== clean.toLowerCase(),
    );
    window.localStorage.setItem(
      RECENT_SEARCHES_KEY,
      JSON.stringify([clean, ...prev].slice(0, 3)),
    );
  } catch {
    // ignore storage errors
  }
};

const highlightMatches = (text, query) => {
  if (!text || !query.trim()) return text;
  const tokens = Array.from(
    new Set(
      query
        .trim()
        .split(/\s+/)
        .filter((t) => t.length >= 2)
        .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
    ),
  );
  if (tokens.length === 0) return text;

  const regex = new RegExp(`(${tokens.join("|")})`, "gi");
  const parts = String(text).split(regex);
  if (parts.length <= 1) return text;

  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <mark
        key={`${part}-${idx}`}
        className="rounded bg-emerald-500/15 px-0.5 font-medium text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
      >
        {part}
      </mark>
    ) : (
      part
    ),
  );
};

const SearchModalInner = ({ onClose }) => {
  const { isDark, toggleTheme } = useTheme();
  const { journeyItems, skills, profile, contact } = useSiteContent();
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [scope, setScope] = useState("all");
  const [activeIdx, setActiveIdx] = useState(0);
  const [copiedKey, setCopiedKey] = useState("");

  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    const focusRaf = window.requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });

    return () => {
      window.cancelAnimationFrame(focusRaf);
    };
  }, []);

  const allItems = useMemo(() => {
    const items = [];
    const emailAddress =
      contact?.email || QUICK_CONTACT.email || "nikhilagrahari.main@gmail.com";
    const resumeHref =
      profile?.resumeFullStack ||
      QUICK_CONTACT.resumeFullStack ||
      "/images/resume/Nikhil_Agrahari_Resume.pdf";

    // Pages (First section, matching editorial palette order)
    const pageIconMap = {
      Home,
      Projects: Folder,
      Services: Briefcase,
      Journey: Milestone,
      Blog: BookOpen,
      About: User,
      Skills: Cpu,
      Contact: Mail,
      Support: Heart,
    };

    const orderedPageRoutes = [
      NAV_LINKS.find((l) => l.to === "/"),
      NAV_LINKS.find((l) => l.to === "/projects"),
      NAV_LINKS.find((l) => l.to === "/services"),
      NAV_LINKS.find((l) => l.to === "/journey"),
      NAV_LINKS.find((l) => l.to === "/blog"),
      NAV_LINKS.find((l) => l.to === "/about"),
      NAV_LINKS.find((l) => l.to === "/skills"),
      NAV_LINKS.find((l) => l.to === "/contact"),
      { to: "/support", label: "Support" },
    ].filter(Boolean);

    orderedPageRoutes.forEach((link) => {
      const kw = tokenise(`${link.label} ${PAGE_DESCRIPTIONS[link.to] || ""} page`);
      items.push({
        id: `page-${link.to}`,
        type: "page",
        label: link.label,
        description: PAGE_DESCRIPTIONS[link.to] ?? "",
        to: link.to,
        icon: pageIconMap[link.label] || FileText,
        keywords: kw,
        _corpus: kw.join(" "),
      });
    });

    // Quick Identity Highlights inside Pages tab
    items.push({
      id: "page-education-bbdu",
      type: "page",
      label: "BCA, BBD University",
      description: "Lucknow · 2024 – 2027",
      to: "/about",
      icon: FileText,
      keywords: tokenise("bca bbd university bbdu education lucknow degree college"),
      _corpus: "bca bbd university bbdu education lucknow degree college",
    });

    // Projects
    SIGNATURE_PROJECTS.forEach((project) => {
      const stack = project.techStack || project.tags || [];
      const kw = tokenise(
        `${project.title} ${project.category} ${stack.join(" ")} ${project.tagline ?? ""} ${project.description ?? ""}`,
      );
      items.push({
        id: `project-${project.slug}`,
        type: "project",
        label: project.title,
        description:
          SHORT_PROJECT_SUMMARIES[project.slug] ||
          shortenText(project.subtitle || project.tagline || project.description, 44),
        to: `/projects/${project.slug}`,
        icon: Code2,
        featured: Boolean(project.featured),
        keywords: kw,
        _corpus: kw.join(" "),
      });
    });

    // Services
    SERVICE_OFFERINGS.forEach((srv) => {
      const kw = tokenise(`${srv.name} ${srv.category} ${srv.price} ${srv.summary}`);
      items.push({
        id: `service-${srv.slug}`,
        type: "service",
        label: srv.name,
        description: srv.price,
        to: "/services",
        icon: Briefcase,
        keywords: kw,
        _corpus: kw.join(" "),
      });
    });

    // Blogs
    BLOG_POSTS.forEach((blog) => {
      const kw = tokenise(
        `${blog.title} ${blog.subtitle ?? ""} ${blog.category ?? ""} ${(blog.tags ?? []).join(" ")} ${blog.content ?? ""}`,
      );
      items.push({
        id: `blog-${blog.slug}`,
        type: "blog",
        label: blog.title,
        description: blog.readTime || blog.category || "Article",
        to: `/blog/${blog.slug}`,
        icon: BookOpen,
        keywords: kw,
        _corpus: kw.join(" "),
      });
    });

    // Journey Milestones
    const activeJourney =
      Array.isArray(journeyItems) && journeyItems.length > 0
        ? journeyItems
        : STATIC_JOURNEY_DATA;

    activeJourney
      .filter((event) => event.status !== "draft")
      .forEach((event) => {
        const key = event.entryId || event.id;
        const techStr = (event.details?.technologies || []).join(" ");
        const skillStr = (event.details?.skills || []).join(" ");
        const kw = tokenise(
          `${event.title} ${event.subtitle ?? ""} ${event.organization} ${event.location ?? ""} ${event.category} ${event.tag || ""} ${event.description || ""} ${event.rankCard?.challenge || ""} ${event.rankCard?.rank || ""} ${techStr} ${skillStr} ${event.year || ""}`,
        );
        items.push({
          id: `journey-${key}`,
          type: "hackathon",
          label: event.title,
          description: `${event.organization || ""}${event.year ? ` · ${event.year}` : ""}`,
          to: `/journey?selected=${key}`,
          icon: GitBranch,
          keywords: kw,
          _corpus: kw.join(" "),
        });
      });

    // Skills (unified matrix + SKILL_GROUPS)
    const skillMap = new Map();
    CORE_STACK_MATRIX.forEach((group) => {
      group.primary.forEach(({ name }) => {
        const res = getProjectsForSkill(name);
        const slug = name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
        skillMap.set(slug, {
          skill: name,
          slug,
          group: group.label,
          catalogCount: res.catalogCount,
          totalCount: res.totalCount,
          primaryMatch: res.matches[0],
        });
      });
      (group.secondary || []).forEach((name) => {
        const slug = name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
        if (!skillMap.has(slug)) {
          skillMap.set(slug, {
            skill: name,
            slug,
            group: group.label,
            catalogCount: 0,
            totalCount: 0,
            primaryMatch: null,
          });
        }
      });
    });

    const extraGroups = skills?.groups?.length ? skills.groups : SKILL_GROUPS;
    extraGroups.forEach((group) => {
      (group.items || []).forEach((skill) => {
        const slug = skill
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
        if (!skillMap.has(slug)) {
          const res = getProjectsForSkill(skill);
          skillMap.set(slug, {
            skill,
            slug,
            group: group.title,
            catalogCount: res.catalogCount,
            totalCount: res.totalCount,
            primaryMatch: res.matches[0],
          });
        }
      });
    });

    skillMap.forEach(({ skill, slug, group, catalogCount, totalCount, primaryMatch }) => {
      const kw = tokenise(`${skill} ${group} skill`);
      const targetTo =
        catalogCount > 0
          ? `/projects?skill=${encodeURIComponent(skill)}`
          : primaryMatch?.to || "/skills";
      items.push({
        id: `skill-${slug}`,
        type: "skill",
        label: skill,
        description:
          totalCount > 0
            ? `${group} · ${totalCount} ${totalCount === 1 ? "project" : "projects"}`
            : group,
        to: !catalogCount && primaryMatch?.href ? undefined : targetTo,
        href: !catalogCount && primaryMatch?.href ? primaryMatch.href : undefined,
        icon: Hash,
        keywords: kw,
        _corpus: kw.join(" "),
      });
    });

    // Profiles
    const socialIconMap = {
      GitHub: GitBranch,
      LinkedIn: Briefcase,
      Instagram: User,
      Medium: BookOpen,
      TryHackMe: ShieldCheck,
      "X (Twitter)": ExternalLink,
      WhatsApp: MessageCircle,
      LeetCode: Hash,
      GeeksforGeeks: Code2,
    };

    const allSocials = [
      ...SOCIAL_LINKS,
      { label: "GitHub", href: contact?.github || QUICK_CONTACT.github },
      { label: "LinkedIn", href: contact?.linkedin || QUICK_CONTACT.linkedin },
      { label: "X (Twitter)", href: contact?.twitter || QUICK_CONTACT.twitter },
      { label: "Email", href: `mailto:${emailAddress}` },
      { label: "WhatsApp", href: contact?.whatsapp || QUICK_CONTACT.whatsapp },
    ];

    const seenSocial = new Set();
    allSocials.forEach((s) => {
      if (!s.href || seenSocial.has(s.label)) return;
      seenSocial.add(s.label);
      const kw = tokenise(`${s.label} social profile`);
      items.push({
        id: `social-${s.label.toLowerCase()}`,
        type: "social",
        label: s.label,
        description: s.label === "Email" ? emailAddress : "External profile",
        href: s.href,
        icon: socialIconMap[s.label] || ExternalLink,
        keywords: kw,
        _corpus: kw.join(" "),
      });
    });

    // Actions
    [
      {
        id: "action-ai",
        label: "Ask Nikhil AI",
        description: "Open portfolio assistant",
        to: "/ai",
        icon: MessageCircle,
        keywords: tokenise("ask about work journey blogs ai chat voice assistant"),
      },
      {
        id: "action-copy-email",
        label: "Copy email address",
        description: emailAddress,
        actionType: "copy-email",
        copyValue: emailAddress,
        icon: Copy,
        keywords: tokenise(`copy email mail contact ${emailAddress}`),
      },
      {
        id: "action-theme",
        label: isDark ? "Switch to Light Mode" : "Switch to Dark Mode",
        description: "Toggle color theme",
        actionType: "toggle-theme",
        icon: isDark ? Sun : Moon,
        keywords: tokenise("theme dark light mode color toggle"),
      },
      {
        id: "action-resume",
        label: "Download resume",
        description: "Nikhil Agrahari Resume PDF",
        href: resumeHref,
        icon: Download,
        keywords: tokenise("resume cv pdf download"),
      },
    ].forEach((act) => {
      items.push({
        ...act,
        type: "action",
        _corpus: act.keywords.join(" "),
      });
    });

    return items;
  }, [contact, isDark, journeyItems, profile, skills]);

  const { visibleItems, groupedSections } = useMemo(() => {
    const trimmed = query.trim();

    if (!trimmed) {
      if (scope === "all") {
        const allPages = allItems.filter((i) => i.type === "page");
        const featuredProjects = allItems
          .filter((i) => i.type === "project" && i.featured)
          .slice(0, 4);
        const allServices = allItems.filter((i) => i.type === "service");
        const latestBlogs = allItems.filter((i) => i.type === "blog").slice(0, 3);
        const recentJourney = allItems
          .filter((i) => i.type === "hackathon")
          .slice(-3)
          .reverse();
        const topActions = allItems.filter((i) => i.type === "action");
        const topProfiles = allItems.filter((i) => i.type === "social").slice(0, 4);

        const presets = [
          { type: "page", label: "Pages", entriesRaw: allPages },
          { type: "project", label: "Projects", entriesRaw: featuredProjects },
          { type: "service", label: "Services", entriesRaw: allServices },
          { type: "blog", label: "Blog", entriesRaw: latestBlogs },
          { type: "hackathon", label: "Journey", entriesRaw: recentJourney },
          { type: "action", label: "Actions", entriesRaw: topActions },
          { type: "social", label: "Profiles", entriesRaw: topProfiles },
        ];

        const flat = [];
        const sections = [];
        let flatIdx = 0;

        presets.forEach((group) => {
          if (!group.entriesRaw.length) return;
          const entries = group.entriesRaw.map((item) => {
            const idx = flatIdx++;
            flat.push(item);
            return { item, flatIdx: idx };
          });
          sections.push({
            type: group.type,
            label: group.label,
            entries,
          });
        });

        return {
          visibleItems: flat,
          groupedSections: sections,
        };
      }

      return {
        visibleItems: allItems.filter((i) => i.type === scope),
        groupedSections: null,
      };
    }

    const matched = allItems
      .map((item) => ({ item, s: scoreItem(item, trimmed) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .map((x) => x.item);

    const scoped =
      scope === "all" ? matched : matched.filter((item) => item.type === scope);

    if (scope !== "all") {
      return {
        visibleItems: scoped.slice(0, 18),
        groupedSections: null,
      };
    }

    const buckets = {};
    scoped.forEach((item) => {
      if (!buckets[item.type]) buckets[item.type] = [];
      if (buckets[item.type].length < 4) buckets[item.type].push(item);
    });

    const flat = [];
    const sections = [];
    let flatIdx = 0;

    TYPE_ORDER.forEach((type) => {
      const bucket = buckets[type];
      if (!bucket?.length) return;
      const entries = bucket.map((item) => {
        const idx = flatIdx++;
        flat.push(item);
        return { item, flatIdx: idx };
      });
      sections.push({
        type,
        label: TYPE_LABELS[type] || type,
        entries,
      });
    });

    return {
      visibleItems: flat,
      groupedSections: sections,
    };
  }, [allItems, query, scope]);

  const safeActiveIdx = Math.min(activeIdx, Math.max(visibleItems.length - 1, 0));

  const handleSelect = useCallback(
    (item) => {
      if (!item) return;

      if (query.trim()) {
        saveRecentSearch(query);
      }

      if (item.actionType === "toggle-theme") {
        toggleTheme();
        return;
      }

      if (item.actionType === "copy-email" && item.copyValue) {
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(item.copyValue).catch(() => undefined);
        }
        setCopiedKey(item.id);
        window.setTimeout(() => setCopiedKey(""), 1500);
        return;
      }

      onClose();

      if (item.href) {
        window.open(item.href, "_blank", "noopener,noreferrer");
        return;
      }

      if (item.to) {
        navigate(item.to);
      }
    },
    [navigate, onClose, query, toggleTheme],
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, Math.max(visibleItems.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === "Tab") {
      e.preventDefault();
      const idx = SCOPE_TABS.findIndex((t) => t.id === scope);
      const step = e.shiftKey ? -1 : 1;
      const nextIdx = (idx + step + SCOPE_TABS.length) % SCOPE_TABS.length;
      setScope(SCOPE_TABS[nextIdx].id);
      setActiveIdx(0);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (visibleItems[safeActiveIdx]) {
        handleSelect(visibleItems[safeActiveIdx]);
      }
    }
  };

  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${safeActiveIdx}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [safeActiveIdx]);

  const handleWheelStop = (e) => {
    e.stopPropagation();
  };

  const renderRow = (item, idx) => {
    const Icon = item.icon;
    const isActive = safeActiveIdx === idx;
    const isCopied = copiedKey === item.id;

    return (
      <button
        key={item.id}
        type="button"
        data-idx={idx}
        onClick={() => handleSelect(item)}
        onMouseEnter={() => setActiveIdx(idx)}
        className={clsx(
          "group relative flex w-full items-center justify-between gap-4 rounded-lg px-3.5 py-2.5 text-left transition-colors duration-150",
          isActive
            ? isDark
              ? "bg-white/[0.08] text-white"
              : "bg-black/[0.05] text-slate-950"
            : isDark
              ? "text-[#d4d8e2] hover:bg-white/[0.04] hover:text-white"
              : "text-slate-700 hover:bg-black/[0.03] hover:text-slate-950",
        )}
      >
        {/* Subtle Dashed/Segmented Active Rail Marker matching Editorial UI */}
        {isActive && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-2 bottom-2 w-[2px] rounded-full bg-emerald-600 dark:bg-emerald-400"
          />
        )}

        <div className="flex min-w-0 flex-1 items-center gap-3">
          {isCopied ? (
            <Check
              size={15}
              strokeWidth={1.6}
              className="shrink-0 text-emerald-600 dark:text-emerald-400"
            />
          ) : (
            <Icon
              size={15}
              strokeWidth={1.5}
              className={clsx(
                "shrink-0 transition-colors duration-150",
                isActive
                  ? "text-slate-900 dark:text-white"
                  : "text-slate-400 dark:text-[#7a8296]",
              )}
            />
          )}

          <span className="truncate text-sm font-medium">
            {isCopied ? "Email copied" : highlightMatches(item.label, query)}
          </span>
        </div>

        {item.description ? (
          <span
            className={clsx(
              "hidden shrink-0 truncate font-mono text-xs transition-colors duration-150 sm:inline sm:max-w-[260px]",
              isActive
                ? "text-slate-600 dark:text-[#a3a9b8]"
                : "text-slate-400 dark:text-[#6e778c]",
            )}
          >
            {highlightMatches(item.description, query)}
          </span>
        ) : null}
      </button>
    );
  };

  return (
    <MotionDiv
      key="search-modal-root"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      onWheel={handleWheelStop}
      data-lenis-prevent
      className="fixed inset-0 z-[9998] flex items-start justify-center p-0 sm:px-4 sm:pt-[9vh]"
    >
      {/* Pure GPU opacity scrim (avoids full-viewport backdrop-blur repaint frames during open/close) */}
      <div
        aria-hidden="true"
        onMouseDown={onClose}
        className={clsx(
          "fixed inset-0",
          isDark ? "bg-black/68" : "bg-slate-950/35",
        )}
      />

      {/* Centered Command Dialog */}
      <MotionDiv
        initial={{ opacity: 0, scale: 0.96, y: -12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.975, y: -6 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        data-lenis-prevent
        onWheel={handleWheelStop}
        role="dialog"
        aria-modal="true"
        aria-label="Search portfolio"
        className={clsx(
          "pointer-events-auto relative z-10 flex h-full w-full flex-col overflow-hidden border will-change-[transform,opacity] sm:h-auto sm:max-h-[76vh] sm:max-w-[660px] sm:rounded-2xl",
          isDark
            ? "border-white/[0.12] bg-[#0e1015] text-[#eef0f5] shadow-[0_24px_64px_rgba(0,0,0,0.72)]"
            : "border-black/[0.12] bg-white text-slate-900 shadow-[0_24px_64px_rgba(15,23,42,0.18)]",
        )}
      >
        {/* Top Search Bar */}
        <div className="flex shrink-0 items-center gap-3 border-b border-black/[0.08] px-4 py-3.5 sm:px-5 dark:border-white/[0.08]">
          <Search
            size={16}
            strokeWidth={1.5}
            className="shrink-0 text-slate-400 dark:text-[#7a8296]"
          />
          <input
            ref={inputRef}
            type="text"
            aria-label="Find a project, service or page"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            onKeyDown={handleKeyDown}
            className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none sm:text-[15px] dark:text-[#eef0f5]"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveIdx(0);
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="rounded px-2 py-0.5 font-mono text-xs text-slate-500 transition-colors hover:bg-black/[0.05] hover:text-slate-900 dark:text-[#7a8296] dark:hover:bg-white/[0.06] dark:hover:text-[#eef0f5]"
            >
              clear
            </button>
          ) : null}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search (Esc)"
            title="Close (Esc)"
            className="inline-flex h-6 shrink-0 items-center rounded-md border border-black/[0.12] bg-black/[0.03] px-2 font-mono text-[11px] leading-none text-slate-500 transition-colors hover:border-black/[0.22] hover:text-slate-900 dark:border-white/[0.14] dark:bg-white/[0.04] dark:text-[#8b93a7] dark:hover:border-white/[0.25] dark:hover:text-white"
          >
            esc
          </button>
        </div>

        {/* Clean Tab Bar */}
        <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-black/[0.08] px-3.5 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-4 dark:border-white/[0.08]">
          {SCOPE_TABS.map((tab) => {
            const isSelected = scope === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setScope(tab.id);
                  setActiveIdx(0);
                }}
                className={clsx(
                  "shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150",
                  isSelected
                    ? "bg-black/[0.07] text-slate-950 dark:bg-white/[0.12] dark:text-white"
                    : "text-slate-500 hover:bg-black/[0.04] hover:text-slate-900 dark:text-[#8b93a7] dark:hover:bg-white/[0.05] dark:hover:text-[#eef0f5]",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Editorial List */}
        <div
          ref={listRef}
          data-lenis-prevent
          onWheel={handleWheelStop}
          className="flex-1 overflow-y-auto overscroll-contain px-2.5 py-3 touch-pan-y sm:px-3"
        >
          {groupedSections && visibleItems.length > 0 ? (
            <div className="space-y-4">
              {groupedSections.map((section) => (
                <div key={section.type} className="space-y-0.5">
                  <p className="px-3 pb-1 text-xs font-medium text-slate-500 dark:text-[#7a8296]">
                    {section.label}
                  </p>
                  {section.entries.map(({ item, flatIdx }) =>
                    renderRow(item, flatIdx),
                  )}
                </div>
              ))}
            </div>
          ) : visibleItems.length > 0 ? (
            <div className="space-y-0.5">
              {visibleItems.map((item, i) => renderRow(item, i))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
              <Search
                size={20}
                strokeWidth={1.5}
                className="mb-2 text-slate-400 dark:text-[#7a8296]"
              />
              <p className="text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
                No results for &ldquo;{query}&rdquo;
              </p>
              {scope !== "all" ? (
                <button
                  type="button"
                  onClick={() => {
                    setScope("all");
                    setActiveIdx(0);
                  }}
                  className="mt-3 rounded-lg border border-black/[0.1] bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-white/[0.1] dark:bg-[#141720] dark:text-[#eef0f5] dark:hover:bg-[#1b1f2b]"
                >
                  Search all categories
                </button>
              ) : null}
            </div>
          )}
        </div>

        {/* Minimal Keyboard Hint Footer */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-t border-black/[0.08] px-4 py-2.5 font-mono text-xs text-slate-500 sm:px-5 dark:border-white/[0.08] dark:text-[#7a8296]">
          <span className="hidden sm:inline">↑↓ to move, ↵ to open</span>
          <span className="sm:hidden">Tap a result to open</span>

          <kbd className="inline-flex h-6 items-center rounded-md border border-black/[0.12] bg-black/[0.03] px-2 font-mono text-[11px] leading-none text-slate-500 dark:border-white/[0.14] dark:bg-white/[0.04] dark:text-[#8b93a7]">
            Ctrl K
          </kbd>
        </div>
      </MotionDiv>
    </MotionDiv>
  );
};

const SearchModal = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    acquireScrollLock();
    return () => {
      releaseScrollLock();
    };
  }, [isOpen]);

  const modalTree = (
    <AnimatePresence>
      {isOpen ? <SearchModalInner key="search-modal" onClose={onClose} /> : null}
    </AnimatePresence>
  );

  if (typeof document === "undefined") return modalTree;
  return createPortal(modalTree, document.body);
};

export default SearchModal;
