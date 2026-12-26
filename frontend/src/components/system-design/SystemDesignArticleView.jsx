import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { handleBackToCollectionClick } from "../../utils/navigationState";
import clsx from "clsx";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ExternalLink,
  Heart,
  MessageSquare,
  Send,
  Share2,
  Trash2,
} from "lucide-react";
import SeoHead from "@/components/seo/SeoHead";
import { buildCanonicalUrl, createBreadcrumbSchema, toAbsoluteUrl } from "@/utils/seo";
import { SEO_DEFAULTS } from "@/constants/seoConfig";
import { useUserAuth } from "@/context/UserAuthContext";
import {
  addArticleCommentService,
  deleteArticleCommentService,
  getArticleInteractionsService,
  toggleArticleLikeService,
} from "@/services/articles.service";

const DiagramFrame = ({ src, alt, caption }) => {
  if (!src) return null;

  return (
    <figure className="mt-8 overflow-hidden rounded-2xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#11141c]">
      <div className="flex items-center justify-center bg-white p-5 sm:p-7">
        <img
          src={src}
          alt={alt || "Architecture diagram"}
          className="max-h-[480px] w-auto max-w-full rounded-lg object-contain"
          loading="lazy"
          decoding="async"
        />
      </div>
      {caption ? (
        <figcaption className="border-t border-black/[0.08] bg-[#f8fafc] px-5 py-3.5 text-sm leading-relaxed text-slate-600 dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-[#a3a9b8]">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
};

const SOURCES = [
  {
    title: "Design a URL Shortener (TinyURL & Bitly Architecture)",
    publisher: "System Design Primer · Donne Martin",
    url: "https://github.com/donnemartin/system-design-primer",
  },
  {
    title: "The Bitly Architecture & URL Redirection at Scale",
    publisher: "High Scalability Distributed Systems",
    url: "http://highscalability.com/",
  },
  {
    title: "Redis Cache Eviction Strategies: LRU vs. LFU in Production",
    publisher: "Redis Documentation · In-Memory Systems",
    url: "https://redis.io/docs/latest/develop/reference/eviction/",
  },
  {
    title: "Distributed Unique ID Generation: Twitter Snowflake & KGS",
    publisher: "Distributed Systems Engineering Standards",
    url: "https://en.wikipedia.org/wiki/Snowflake_ID",
  },
  {
    title: "Database Indexing & B+ Trees for High Read Throughput",
    publisher: "Database Internals · Architecture Reference",
    url: "https://www.databass.dev/",
  },
];

const SECTIONS = [
  { id: "overview", label: "1. Core Problem" },
  { id: "capacity", label: "2. Traffic & Storage Math" },
  { id: "hld", label: "3. High-Level Architecture" },
  { id: "request-flow", label: "4. Request Lifecycles" },
  { id: "algorithms", label: "5. Base62 & Key Generation" },
  { id: "data-model", label: "6. Database & OOP Design" },
  { id: "scalability", label: "7. Caching & HTTP 302" },
  { id: "edge-cases", label: "8. Failure Modes" },
  { id: "sources", label: "9. Sources & FAQ" },
];

const CAPACITY_METRICS = [
  { label: "Read / Write Ratio", value: "100 : 1" },
  { label: "New URLs / Day", value: "10M" },
  { label: "Redirects / Day", value: "1B" },
  { label: "Peak Read QPS", value: "~60K/s" },
  { label: "5-Year Storage", value: "9.15 TB" },
];

const WRITE_STEPS = [
  {
    step: "01",
    title: "Submit Destination URL",
    desc: "Client sends an HTTP POST with the long URL. API Gateway verifies the API token and applies rate limits.",
  },
  {
    step: "02",
    title: "Claim Pre-Generated Key",
    desc: "Worker pops an unused 7-character Base62 code from its in-memory KGS batch without locking the database.",
  },
  {
    step: "03",
    title: "Persist & Warm Cache",
    desc: "Writes the mapping to persistent storage and primes Redis immediately so first visits resolve in ~1.2ms.",
  },
  {
    step: "04",
    title: "Return Short Link",
    desc: "Responds with HTTP 201 Created and the short alias (for example short.ly/aB3x9Qz) in under 15ms.",
  },
];

const READ_STEPS = [
  {
    step: "01",
    title: "Visitor Requests Alias",
    desc: "HTTP GET for short.ly/aB3x9Qz arrives at Anycast DNS and routes through a stateless edge load balancer.",
  },
  {
    step: "02",
    title: "Redis Memory Lookup",
    desc: "Worker checks Redis first. Over 90% of redirects hit in RAM in roughly 1.2ms without touching disk.",
  },
  {
    step: "03",
    title: "HTTP 302 Redirect",
    desc: "Sends HTTP 302 Found with the Location header so browsers navigate immediately while keeping telemetry accurate.",
  },
  {
    step: "04",
    title: "Async Click Event",
    desc: "Publishes country, referrer, and device metadata to Kafka asynchronously so analytics never delay redirects.",
  },
];

const KEY_GENERATION_OPTIONS = [
  {
    name: "MD5 / SHA-256 Prefix Truncation",
    verdict: "Hash Collisions",
    detail:
      "Hashing the long URL and slicing 7 characters creates collisions on distinct URLs, forcing read-before-write lookups and retry locks at 500+ writes/sec.",
  },
  {
    name: "Auto-Increment ID to Base62",
    verdict: "Predictable IDs",
    detail:
      "Sequential IDs (1, 2, 3...) make aliases easy to scrape in order and introduce multi-region primary-sequence coordination bottlenecks.",
  },
  {
    name: "Key Generation Service (KGS)",
    verdict: "Production Choice",
    detail:
      "An offline service pre-generates randomized 7-character Base62 keys in available and assigned pools. App workers lease key batches into RAM for microsecond allocation with zero locks.",
  },
];

const FAQS = [
  {
    question: "Why use 7 Base62 characters instead of 6 or Base64?",
    answer:
      "Base62 uses [0-9, a-z, A-Z] which are URL-safe without percent-encoding. Seven characters give 62^7 (3.52 trillion) unique keys, lasting over 964 years at 10 million new links per day.",
  },
  {
    question: "Why prefer HTTP 302 over HTTP 301 for redirects?",
    answer:
      "HTTP 301 is cached aggressively by browsers, which causes repeat clicks to bypass analytics servers and prevents instant link deactivation. HTTP 302 hits Redis in ~1.2ms while keeping telemetry and safety toggles intact.",
  },
  {
    question: "How much RAM is needed to cache hot URLs?",
    answer:
      "Following the 80/20 Pareto rule, caching the top 20% of 1 billion daily links at ~500 bytes per record takes roughly 100 GB of Redis RAM.",
  },
];

export default function SystemDesignArticleView({
  system,
  prevSystem,
  nextSystem,
  backUrl = "/blog",
  backLabel = "Back to Engineering Docs",
  baseRoute = "/blog",
}) {
  const { user, isLoggedIn, openSignInModal } = useUserAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTocId, setActiveTocId] = useState(SECTIONS[0].id);
  const [activePipeline, setActivePipeline] = useState("write");
  const [showScrollTop, setShowScrollTop] = useState(false);

  const [likesCount, setLikesCount] = useState(0);
  const [hasLiked, setHasLiked] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentInput, setCommentInput] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [copied, setCopied] = useState(false);

  const articleId = system?.id || "url-shortener";
  const canonicalPath = `/blog/${articleId}`;
  const canonicalUrl = buildCanonicalUrl(canonicalPath);

  useEffect(() => {
    let isMounted = true;
    getArticleInteractionsService(articleId).then((data) => {
      if (isMounted && data) {
        setLikesCount(data.likesCount || 0);
        setHasLiked(Boolean(data.hasLiked));
        setComments(data.comments || []);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [articleId, isLoggedIn]);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
      const triggerPoint = 200;
      let currentActive = SECTIONS[0].id;

      for (const sec of SECTIONS) {
        const el = document.getElementById(sec.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= triggerPoint) {
            currentActive = sec.id;
          }
        }
      }
      setActiveTocId(currentActive);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    if (window.__activeLenis) {
      window.__activeLenis.on("scroll", handleScroll);
    }

    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (window.__activeLenis) {
        window.__activeLenis.off("scroll", handleScroll);
      }
    };
  }, []);

  const scrollToSection = (id) => {
    setActiveTocId(id);
    const el = document.getElementById(id);
    if (!el) return;

    if (window.__activeLenis) {
      window.__activeLenis.scrollTo(el, { offset: -96, duration: 0.6 });
    } else {
      const topOffset = el.getBoundingClientRect().top + window.pageYOffset - 96;
      window.scrollTo({ top: topOffset, behavior: "smooth" });
    }
  };

  const handleLikeClick = async () => {
    if (!isLoggedIn) {
      openSignInModal({
        title: "Sign in to Support",
        subtitle: "Sign in with Google or email to support this article.",
      });
      return;
    }

    try {
      const res = await toggleArticleLikeService(articleId);
      if (res) {
        setHasLiked(res.hasLiked);
        setLikesCount(res.likesCount);
      }
    } catch (err) {
      console.error("Failed to toggle like:", err);
    }
  };

  const handleCommentFocus = () => {
    if (!isLoggedIn) {
      openSignInModal({
        title: "Sign In Required",
        subtitle: "Sign in with Google or email to join the discussion.",
      });
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      openSignInModal({
        title: "Sign In Required",
        subtitle: "Sign in with Google or email to join the discussion.",
      });
      return;
    }

    if (!commentInput.trim()) return;

    try {
      setSubmittingComment(true);
      const res = await addArticleCommentService(articleId, commentInput.trim());
      if (res?.comment) {
        setComments((prev) => [res.comment, ...prev]);
        setCommentInput("");
      }
    } catch (err) {
      console.error("Failed to post comment:", err);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await deleteArticleCommentService(articleId, commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch (err) {
      console.error("Failed to delete comment:", err);
    }
  };

  const handleShareTwitter = () => {
    const url = typeof window !== "undefined" ? window.location.href : canonicalUrl;
    const text = encodeURIComponent("URL Shortener System Design Architecture by Nikhil Agrahari");
    window.open(
      `https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(url)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const handleShareLinkedIn = () => {
    const url = typeof window !== "undefined" ? window.location.href : canonicalUrl;
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const formatCommentDate = (dateStr) => {
    if (!dateStr) return "Just now";
    try {
      const date = new Date(dateStr);
      const diffMins = Math.floor((Date.now() - date.getTime()) / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);
      if (diffMins < 1) return "Just now";
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "Recently";
    }
  };

  const diagramImages = [
    "/images/system-design/url-shortener-hld.webp",
    "/images/system-design/url-shortener-request-flow.webp",
    "/images/system-design/url-shortener-data-model.webp",
    "/images/system-design/url-shortener-lld-class.webp",
    "/images/system-design/url-shortener-scalability.webp",
  ].map((img) => toAbsoluteUrl(img));

  const techArticleSchema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: "URL Shortener System Design: Base62 Math, Redis LRU & KGS Architecture",
    description:
      "Clear engineering guide to URL Shortener system design (TinyURL / Bitly): 100:1 capacity math, Base62 encoding, Key Generation Service (KGS), Redis LRU caching, HTTP 302 trade-offs, and sharding.",
    image: diagramImages,
    datePublished: "2026-10-14T09:00:00+05:30",
    dateModified: "2026-12-07T01:45:00+05:30",
    author: {
      "@type": "Person",
      name: "Nikhil Agrahari",
      url: buildCanonicalUrl("/"),
    },
    publisher: {
      "@type": "Person",
      name: "Nikhil Agrahari",
      logo: {
        "@type": "ImageObject",
        url: toAbsoluteUrl(SEO_DEFAULTS.defaultImage),
      },
    },
    articleSection: "System Design",
    keywords:
      "url shortener system design, tinyurl architecture, bitly architecture, base62 encoding, key generation service kgs, redis lru cache, http 302 vs 301",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    hasPart: SECTIONS.map((sec) => ({
      "@type": "WebPageElement",
      name: sec.label,
      url: `${canonicalUrl}#${sec.id}`,
    })),
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  const activeSteps = activePipeline === "write" ? WRITE_STEPS : READ_STEPS;

  return (
    <>
      <SeoHead
        title="URL Shortener System Design: Base62 Math, Redis LRU & KGS | Nikhil Agrahari"
        description="Clear guide to URL Shortener system design (TinyURL / Bitly): capacity sizing, Key Generation Service, Base62 math, Redis LRU caching, HTTP 302 redirects, and database sharding."
        pathname={canonicalPath}
        canonicalUrl={canonicalUrl}
        image="/images/system-design/url-shortener-hld.webp"
        imageAlt="URL Shortener High-Level System Architecture Diagram"
        type="article"
        publishedTime="2026-10-14T09:00:00+05:30"
        modifiedTime="2026-12-07T01:45:00+05:30"
        keywords={[
          "URL Shortener System Design",
          "TinyURL Architecture",
          "Base62 Math",
          "Distributed Key Generation Service",
          "Redis Caching Strategy",
          "HTTP 302 vs 301",
        ]}
        jsonLd={[
          createBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Engineering Notes", path: "/blog" },
            { name: "URL Shortener System Design", path: canonicalPath },
          ]),
          techArticleSchema,
          faqSchema,
        ]}
      />

      <article className="relative pt-4 pb-20 sm:pt-6 sm:pb-24 font-sans">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-10">
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex items-center gap-2 text-sm text-slate-500 dark:text-[#7a8296]"
          >
            <Link to="/" className="transition-colors hover:text-slate-900 dark:hover:text-[#eef0f5]">
              Home
            </Link>
            <span>/</span>
            <Link
              to="/blog"
              onClick={(event) =>
                handleBackToCollectionClick(
                  event,
                  navigate,
                  location.pathname,
                  "/blog",
                  backUrl || "/blog",
                )
              }
              className="transition-colors hover:text-slate-900 dark:hover:text-[#eef0f5]"
            >
              Blog
            </Link>
            <span>/</span>
            <span className="text-slate-800 dark:text-[#d1d5df]">URL Shortener System Design</span>
          </nav>

          <header className="mb-12 max-w-4xl border-b border-black/[0.08] pb-8 dark:border-white/[0.08]">
            <p className="mb-3 font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
              System Design · Key-Value Stores &amp; Caching
            </p>

            <h1 className="font-display text-3xl font-semibold leading-[1.16] tracking-[-0.025em] text-slate-900 dark:text-[#eef0f5] sm:text-4xl lg:text-[2.75rem]">
              URL Shortener System Design: Base62 Math, Redis LRU &amp; KGS
            </h1>

            <p className="mt-5 max-w-3xl text-base leading-[1.75] text-slate-600 dark:text-[#a3a9b8] sm:text-lg">
              Designing a link shortening service like TinyURL or Bitly to handle 1 billion daily redirects with ~1.2ms cache hits, zero key collisions, and accurate analytics.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-[#7a8296]">
              <span className="font-medium text-slate-900 dark:text-[#eef0f5]">Nikhil Agrahari</span>
              <span>·</span>
              <time dateTime="2026-10-14T09:00:00+05:30">Oct 2026</time>
              <span>·</span>
              <span className="tabular-nums">8 min read</span>
            </div>
          </header>

          {/* Mobile Anchor Strip */}
          <div className="sticky top-16 z-30 -mx-4 mb-10 border-y border-black/[0.08] bg-white/95 px-4 py-3 dark:border-white/[0.08] dark:bg-[#090a0f]/95 lg:hidden">
            <div
              className="flex items-center gap-2 overflow-x-auto"
              style={{ scrollbarWidth: "none" }}
            >
              {SECTIONS.map((sec) => {
                const isActive = activeTocId === sec.id;
                return (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(sec.id);
                    }}
                    className={clsx(
                      "shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                      isActive
                        ? "border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-slate-950"
                        : "border-black/[0.08] text-slate-600 dark:border-white/[0.08] dark:text-[#a3a9b8]",
                    )}
                  >
                    {sec.label}
                  </a>
                );
              })}
            </div>
          </div>

          <div className="relative grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="min-w-0 space-y-12 sm:space-y-14 lg:col-span-8">
              {/* 1. Core Problem */}
              <section id="overview" className="scroll-mt-28 space-y-6">
                <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] leading-[1.25] text-slate-900 dark:text-[#eef0f5] sm:text-[1.75rem]">
                  1. What Makes a URL Shortener Challenging?
                </h2>

                <p className="text-base leading-[1.8] text-slate-700 dark:text-[#d1d5df] sm:text-[17px]">
                  A URL shortener takes a long link, assigns a compact 7-character alias, and redirects visitors in under 2 milliseconds while recording click telemetry. At scale, the design hinges on three production constraints.
                </p>

                <dl className="divide-y divide-black/[0.08] border-y border-black/[0.08] dark:divide-white/[0.08] dark:border-white/[0.08]">
                  <div className="grid gap-1 py-4 sm:grid-cols-[220px_1fr] sm:items-baseline sm:gap-4">
                    <dt className="text-sm font-semibold text-slate-900 dark:text-[#eef0f5]">
                      100:1 Read-Heavy Load
                    </dt>
                    <dd className="text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8] sm:text-base">
                      For every link created, over 100 visitors open it. Redirect reads must stay off persistent disks behind in-memory caching.
                    </dd>
                  </div>
                  <div className="grid gap-1 py-4 sm:grid-cols-[220px_1fr] sm:items-baseline sm:gap-4">
                    <dt className="text-sm font-semibold text-slate-900 dark:text-[#eef0f5]">
                      Sub-2ms Redirect Target
                    </dt>
                    <dd className="text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8] sm:text-base">
                      Slow intermediate hops hurt user experience and link previews. Hot aliases resolve straight from Redis RAM.
                    </dd>
                  </div>
                  <div className="grid gap-1 py-4 sm:grid-cols-[220px_1fr] sm:items-baseline sm:gap-4">
                    <dt className="text-sm font-semibold text-slate-900 dark:text-[#eef0f5]">
                      Collision-Free Aliases
                    </dt>
                    <dd className="text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8] sm:text-base">
                      Distinct long URLs must never receive the same short alias, and uniqueness must not require expensive write-path row locks.
                    </dd>
                  </div>
                </dl>
              </section>

              {/* 2. Capacity Math */}
              <section id="capacity" className="scroll-mt-28 space-y-6">
                <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] leading-[1.25] text-slate-900 dark:text-[#eef0f5] sm:text-[1.75rem]">
                  2. Traffic &amp; Storage Sizing
                </h2>

                <div className="overflow-hidden rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#11141c]">
                  <div className="grid grid-cols-2 divide-y divide-black/[0.06] sm:grid-cols-5 sm:divide-x sm:divide-y-0 dark:divide-white/[0.06]">
                    {CAPACITY_METRICS.map((m) => (
                      <div key={m.label} className="p-4 sm:p-5">
                        <p className="text-xs text-slate-500 dark:text-[#7a8296]">{m.label}</p>
                        <p className="mt-1.5 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-[#eef0f5]">
                          {m.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="text-base leading-[1.8] text-slate-700 dark:text-[#d1d5df] sm:text-[17px]">
                  At 10 million new links per day (~116 writes/sec, ~580 peak) and 500 bytes per record, daily writes consume ~5 GB/day (~9.15 TB over 5 years). Reads reach 1 billion/day (~11,574 RPS average, ~60,000 RPS peak).
                </p>

                <div className="border-l-2 border-emerald-500 pl-5">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-[#eef0f5]">
                    80/20 Pareto Cache Budget (~100 GB RAM)
                  </h3>
                  <p className="mt-2 text-base leading-[1.8] text-slate-700 dark:text-[#d1d5df]">
                    Roughly 20% of URLs drive 80% of all clicks. Storing the hot 20% of 1 billion daily redirects (200M × 500 bytes) fits cleanly inside a 100 GB Redis cluster, answering 85%+ of traffic directly from memory.
                  </p>
                </div>
              </section>

              {/* 3. High-Level Architecture */}
              <section id="hld" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] leading-[1.25] text-slate-900 dark:text-[#eef0f5] sm:text-[1.75rem]">
                    3. High-Level Architecture (HLD)
                  </h2>
                  <p className="mt-3 text-base leading-[1.8] text-slate-700 dark:text-[#d1d5df] sm:text-[17px]">
                    Separating link creation from redirection ensures sudden viral traffic spikes never block new link writes.
                  </p>
                </div>

                <DiagramFrame
                  src="/images/system-design/url-shortener-hld.webp"
                  alt="High-Level Architecture Diagram for URL Shortener"
                  caption="Anycast DNS routes visitors through load balancers to stateless write/read services, Redis LRU cache, sharded storage, KGS, and Kafka analytics."
                />

                <dl className="divide-y divide-black/[0.06] border-y border-black/[0.06] dark:divide-white/[0.06] dark:border-white/[0.06]">
                  <div className="py-3.5 sm:grid sm:grid-cols-[230px_1fr] sm:items-baseline sm:gap-4">
                    <dt className="text-sm font-semibold text-slate-900 dark:text-[#eef0f5]">
                      CDN &amp; Load Balancers
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8] sm:mt-0 sm:text-base">
                      Anycast DNS terminates TLS near visitors, enforces token-bucket rate limits, and balances stateless app servers.
                    </dd>
                  </div>
                  <div className="py-3.5 sm:grid sm:grid-cols-[230px_1fr] sm:items-baseline sm:gap-4">
                    <dt className="text-sm font-semibold text-slate-900 dark:text-[#eef0f5]">
                      Key Generation Service
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8] sm:mt-0 sm:text-base">
                      Pre-generates unused 7-character Base62 tokens in background batches so API servers lease keys in microseconds.
                    </dd>
                  </div>
                  <div className="py-3.5 sm:grid sm:grid-cols-[230px_1fr] sm:items-baseline sm:gap-4">
                    <dt className="text-sm font-semibold text-slate-900 dark:text-[#eef0f5]">
                      Redis LRU Cache Cluster
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8] sm:mt-0 sm:text-base">
                      Uses Cache-Aside with <code className="font-mono text-xs">allkeys-lru</code> eviction to answer hot lookups in ~1.2ms.
                    </dd>
                  </div>
                  <div className="py-3.5 sm:grid sm:grid-cols-[230px_1fr] sm:items-baseline sm:gap-4">
                    <dt className="text-sm font-semibold text-slate-900 dark:text-[#eef0f5]">
                      Sharded Storage &amp; Kafka
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8] sm:mt-0 sm:text-base">
                      Shards mappings by <code className="font-mono text-xs">short_code</code> hash while Kafka streams click events off the critical path.
                    </dd>
                  </div>
                </dl>
              </section>

              {/* 4. Request Lifecycles */}
              <section id="request-flow" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] leading-[1.25] text-slate-900 dark:text-[#eef0f5] sm:text-[1.75rem]">
                    4. Request Lifecycles: Write vs. Read
                  </h2>
                  <p className="mt-3 text-base leading-[1.8] text-slate-700 dark:text-[#d1d5df] sm:text-[17px]">
                    Creation claims a pre-built token from worker memory; redirection reads Redis first and only queries disk on cold misses.
                  </p>
                </div>

                <DiagramFrame
                  src="/images/system-design/url-shortener-request-flow.webp"
                  alt="Request Flow Sequence for Creating and Redirecting URLs"
                  caption="Write path (token claim, database write, cache warm) alongside read path (cache lookup, HTTP 302 redirect, async telemetry)."
                />

                <div className="rounded-xl border border-black/[0.08] bg-white p-5 sm:p-6 dark:border-white/[0.08] dark:bg-[#11141c]">
                  <div className="mb-5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setActivePipeline("write")}
                      className={clsx(
                        "rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors",
                        activePipeline === "write"
                          ? "border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-slate-950"
                          : "border-black/[0.08] bg-[#f8fafc] text-slate-700 hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-[#a3a9b8]",
                      )}
                    >
                      Write Path (Creation)
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePipeline("read")}
                      className={clsx(
                        "rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors",
                        activePipeline === "read"
                          ? "border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-slate-950"
                          : "border-black/[0.08] bg-[#f8fafc] text-slate-700 hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-[#a3a9b8]",
                      )}
                    >
                      Read Path (Redirect)
                    </button>
                  </div>

                  <dl className="divide-y divide-black/[0.06] border-t border-black/[0.06] dark:divide-white/[0.06] dark:border-white/[0.06]">
                    {activeSteps.map((s) => (
                      <div
                        key={s.step}
                        className="py-4 sm:grid sm:grid-cols-[44px_190px_1fr] sm:items-baseline sm:gap-3"
                      >
                        <span className="font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                          {s.step}
                        </span>
                        <dt className="text-sm font-semibold text-slate-900 dark:text-[#eef0f5]">
                          {s.title}
                        </dt>
                        <dd className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-[#d1d5df] sm:mt-0 sm:text-base">
                          {s.desc}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </section>

              {/* 5. Base62 Math & Key Generation */}
              <section id="algorithms" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] leading-[1.25] text-slate-900 dark:text-[#eef0f5] sm:text-[1.75rem]">
                    5. Base62 Math &amp; Key Generation
                  </h2>
                  <p className="mt-3 text-base leading-[1.8] text-slate-700 dark:text-[#d1d5df] sm:text-[17px]">
                    Using <code className="font-mono text-sm">[0-9, a-z, A-Z]</code> gives 62 URL-safe characters with no <code className="font-mono text-sm">+</code> or <code className="font-mono text-sm">/</code> escaping issues. Seven characters create <strong className="font-semibold text-slate-900 dark:text-[#eef0f5]">62^7 ≈ 3.52 trillion</strong> keys, enough for 964+ years at 10 million new links every day.
                  </p>
                </div>

                <div className="overflow-hidden rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#11141c]">
                  <div className="grid divide-y divide-black/[0.06] sm:grid-cols-3 sm:divide-x sm:divide-y-0 dark:divide-white/[0.06]">
                    <div className="p-4 sm:p-5">
                      <p className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">6 Characters</p>
                      <p className="mt-1 font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-[#eef0f5]">
                        56.8 Billion
                      </p>
                    </div>
                    <div className="bg-emerald-500/[0.06] p-4 sm:p-5">
                      <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">7 Characters (Target)</p>
                      <p className="mt-1 font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-[#eef0f5]">
                        3.52 Trillion
                      </p>
                    </div>
                    <div className="p-4 sm:p-5">
                      <p className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">8 Characters</p>
                      <p className="mt-1 font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-[#eef0f5]">
                        218.3 Trillion
                      </p>
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-black/[0.08] border-y border-black/[0.08] dark:divide-white/[0.08] dark:border-white/[0.08]">
                  {KEY_GENERATION_OPTIONS.map((opt) => (
                    <div key={opt.name} className="py-5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-[#eef0f5]">
                          {opt.name}
                        </h3>
                        <span className="font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                          {opt.verdict}
                        </span>
                      </div>
                      <p className="mt-2 text-base leading-[1.8] text-slate-700 dark:text-[#d1d5df]">
                        {opt.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* 6. Database & OOP Design */}
              <section id="data-model" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] leading-[1.25] text-slate-900 dark:text-[#eef0f5] sm:text-[1.75rem]">
                    6. Database Schema &amp; OOP Class Design
                  </h2>
                  <p className="mt-3 text-base leading-[1.8] text-slate-700 dark:text-[#d1d5df] sm:text-[17px]">
                    Nearly every production query is a direct lookup by <code className="font-mono text-sm">short_code</code> with zero multi-table joins on the redirect path, making either sharded PostgreSQL (B+ Tree indexed) or distributed NoSQL (Cassandra / DynamoDB) straightforward to scale.
                  </p>
                </div>

                <DiagramFrame
                  src="/images/system-design/url-shortener-data-model.webp"
                  alt="Database Schema & Data Model Diagram"
                  caption="Compact relational schema (~500 bytes/row) storing short_code, original_url, user_id, expires_at, and soft-kill toggle."
                />

                <DiagramFrame
                  src="/images/system-design/url-shortener-lld-class.webp"
                  alt="Low-Level OOP Class Architecture Diagram"
                  caption="Object-oriented SOLID design separating URLService, RedirectService, IKeyGenerator, Base62Encoder, TokenBucketRateLimiter, and ICacheRepository."
                />
              </section>

              {/* 7. Caching & HTTP 302 */}
              <section id="scalability" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] leading-[1.25] text-slate-900 dark:text-[#eef0f5] sm:text-[1.75rem]">
                    7. Redis Caching &amp; HTTP 302 vs. 301
                  </h2>
                  <p className="mt-3 text-base leading-[1.8] text-slate-700 dark:text-[#d1d5df] sm:text-[17px]">
                    Multi-region DNS, Redis LRU eviction, and HTTP 302 redirects keep tail latency under 2ms without sacrificing link revocation or analytics.
                  </p>
                </div>

                <DiagramFrame
                  src="/images/system-design/url-shortener-scalability.webp"
                  alt="System Scalability, Redis Caching & Sharding Architecture"
                  caption="Regional edge CDNs feeding clustered Redis caches, consistent-hash database shards, and asynchronous Kafka workers."
                />

                <dl className="divide-y divide-black/[0.08] border-y border-black/[0.08] dark:divide-white/[0.08] dark:border-white/[0.08]">
                  <div className="py-4">
                    <dt className="text-base font-semibold text-slate-900 dark:text-[#eef0f5]">
                      HTTP 302 (Found) over HTTP 301 (Permanent)
                    </dt>
                    <dd className="mt-1.5 text-base leading-[1.75] text-slate-600 dark:text-[#d1d5df]">
                      HTTP 301 caches permanently inside browsers, blinding analytics and preventing malicious link takedowns. HTTP 302 resolves via Redis in ~1.2ms while retaining full telemetry and instant disable controls.
                    </dd>
                  </div>
                  <div className="py-4">
                    <dt className="text-base font-semibold text-slate-900 dark:text-[#eef0f5]">
                      Cache-Aside with Redis LRU
                    </dt>
                    <dd className="mt-1.5 text-base leading-[1.75] text-slate-600 dark:text-[#d1d5df]">
                      Application nodes read Redis first; misses fall back to database shards and backfill Redis under <code className="font-mono text-xs">allkeys-lru</code> so cold entries rotate out automatically.
                    </dd>
                  </div>
                </dl>
              </section>

              {/* 8. Failure Modes */}
              <section id="edge-cases" className="scroll-mt-28 space-y-6">
                <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] leading-[1.25] text-slate-900 dark:text-[#eef0f5] sm:text-[1.75rem]">
                  8. Failure Modes &amp; Safeguards
                </h2>

                <dl className="divide-y divide-black/[0.08] border-y border-black/[0.08] dark:divide-white/[0.08] dark:border-white/[0.08]">
                  <div className="py-4">
                    <dt className="text-base font-semibold text-slate-900 dark:text-[#eef0f5]">
                      Cache Stampede on Viral Expiry
                    </dt>
                    <dd className="mt-1.5 text-base leading-[1.75] text-slate-600 dark:text-[#d1d5df]">
                      Prevent 100k concurrent cache misses from flooding the database using single-flight distributed locks (Redlock) and early TTL refresh.
                    </dd>
                  </div>
                  <div className="py-4">
                    <dt className="text-base font-semibold text-slate-900 dark:text-[#eef0f5]">
                      KGS Single Point of Failure
                    </dt>
                    <dd className="mt-1.5 text-base leading-[1.75] text-slate-600 dark:text-[#d1d5df]">
                      Run active-passive KGS replicas coordinated by ZooKeeper paired with pre-fetched key buffers inside worker memory.
                    </dd>
                  </div>
                  <div className="py-4">
                    <dt className="text-base font-semibold text-slate-900 dark:text-[#eef0f5]">
                      Phishing Links &amp; Expired Record Bloat
                    </dt>
                    <dd className="mt-1.5 text-base leading-[1.75] text-slate-600 dark:text-[#d1d5df]">
                      Scan destinations asynchronously against Safe Browsing feeds, flip <code className="font-mono text-xs">is_active</code> immediately when flagged, and purge expired records during off-peak hours.
                    </dd>
                  </div>
                </dl>
              </section>

              {/* 9. Sources & FAQ */}
              <section id="sources" className="scroll-mt-28 space-y-6">
                <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] leading-[1.25] text-slate-900 dark:text-[#eef0f5] sm:text-[1.75rem]">
                  9. Sources &amp; Quick FAQ
                </h2>

                <dl className="divide-y divide-black/[0.08] border-y border-black/[0.08] dark:divide-white/[0.08] dark:border-white/[0.08]">
                  {FAQS.map((item) => (
                    <div key={item.question} className="py-4">
                      <dt className="text-base font-semibold text-slate-900 dark:text-[#eef0f5]">
                        {item.question}
                      </dt>
                      <dd className="mt-1.5 text-base leading-[1.75] text-slate-600 dark:text-[#a3a9b8]">
                        {item.answer}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="space-y-3 pt-2">
                  <h3 className="font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    References
                  </h3>
                  {SOURCES.map((source) => (
                    <div key={source.title}>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-base font-medium text-slate-900 underline decoration-black/20 underline-offset-4 transition-colors hover:text-emerald-600 dark:text-[#eef0f5] dark:decoration-white/20 dark:hover:text-emerald-400"
                      >
                        <span>{source.title}</span>
                        <ExternalLink size={14} strokeWidth={1.5} />
                      </a>
                      <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                        {source.publisher}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Support & Sharing */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.08] pt-6 dark:border-white/[0.08]">
                <button
                  type="button"
                  onClick={handleLikeClick}
                  className={clsx(
                    "inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
                    hasLiked
                      ? "border-emerald-600/35 bg-emerald-500/10 text-emerald-700 dark:border-emerald-500/35 dark:text-emerald-300"
                      : "border-black/[0.08] bg-white text-slate-700 hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#d1d5df]",
                  )}
                >
                  <Heart size={15} strokeWidth={1.5} className={hasLiked ? "fill-current" : ""} />
                  <span className="tabular-nums">Helpful ({likesCount})</span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleShareTwitter}
                    className="rounded-lg border border-black/[0.08] bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#d1d5df]"
                  >
                    Share on X
                  </button>
                  <button
                    type="button"
                    onClick={handleShareLinkedIn}
                    className="rounded-lg border border-black/[0.08] bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#d1d5df]"
                  >
                    LinkedIn
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-black/[0.08] bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#d1d5df]"
                  >
                    <Share2 size={14} strokeWidth={1.5} />
                    <span>{copied ? "Copied" : "Copy link"}</span>
                  </button>
                </div>
              </div>

              {/* Discussion / Comments */}
              <div className="space-y-6 pt-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageSquare size={18} strokeWidth={1.5} className="text-emerald-600 dark:text-emerald-400" />
                    <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-[#eef0f5]">
                      Discussion ({comments.length})
                    </h3>
                  </div>
                  {isLoggedIn && (
                    <span className="text-xs text-slate-500 dark:text-[#a3a9b8]">
                      Signed in as <strong className="text-slate-900 dark:text-[#eef0f5]">{user?.name}</strong>
                    </span>
                  )}
                </div>

                <form onSubmit={handleCommentSubmit} className="space-y-3">
                  <textarea
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    onFocus={handleCommentFocus}
                    aria-label={isLoggedIn ? "Comment" : "Sign in to comment"}
                    rows={3}
                    maxLength={1000}
                    className="w-full resize-none rounded-xl border border-black/[0.1] bg-white p-4 text-base text-slate-900 outline-none transition-colors focus:border-emerald-600 dark:border-white/[0.1] dark:bg-[#11141c] dark:text-[#eef0f5] dark:focus:border-emerald-500"
                  />
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-[#7a8296]">
                      {isLoggedIn
                        ? `${commentInput.length}/1000`
                        : "Sign in with Google or email to post"}
                    </span>
                    <button
                      type="submit"
                      disabled={submittingComment || (isLoggedIn && !commentInput.trim())}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-black/[0.08] bg-slate-950 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/[0.1] dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                    >
                      <Send size={14} strokeWidth={1.5} />
                      <span>{submittingComment ? "Posting..." : isLoggedIn ? "Post Comment" : "Sign in to Comment"}</span>
                    </button>
                  </div>
                </form>

                {comments.length > 0 ? (
                  <div className="space-y-4 pt-2">
                    {comments.map((c) => (
                      <div
                        key={c._id}
                        className="rounded-xl border border-black/[0.08] bg-white p-4 dark:border-white/[0.08] dark:bg-[#11141c] sm:p-5"
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-7 w-7 items-center justify-center rounded-full border border-emerald-600/25 bg-emerald-500/10 text-xs font-semibold text-emerald-700 dark:border-emerald-500/25 dark:text-emerald-300">
                              {c.userName ? c.userName.charAt(0).toUpperCase() : "U"}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-900 dark:text-[#eef0f5]">
                                {c.userName}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-[#7a8296]">
                                {formatCommentDate(c.createdAt)}
                              </p>
                            </div>
                          </div>

                          {(user?._id === c.userId || user?.role === "admin") && (
                            <button
                              type="button"
                              onClick={() => handleDeleteComment(c._id)}
                              className="inline-flex items-center gap-1 text-xs text-slate-500 transition-colors hover:text-rose-500"
                              title="Delete comment"
                            >
                              <Trash2 size={13} strokeWidth={1.5} />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                        <p className="whitespace-pre-wrap pl-9 text-sm leading-relaxed text-slate-700 dark:text-[#d1d5df]">
                          {c.content}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-xl border border-dashed border-black/[0.1] bg-[#f8fafc] py-4 text-center text-sm text-slate-500 dark:border-white/[0.1] dark:bg-[#0c0e14] dark:text-[#7a8296]">
                    No comments yet. Share a question or note below.
                  </p>
                )}
              </div>

              {/* Author & Prev/Next */}
              <div className="space-y-3 border-t border-black/[0.08] pt-8 dark:border-white/[0.08]">
                <p className="font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Written by
                </p>
                <h3 className="font-display text-2xl font-semibold text-slate-900 dark:text-[#eef0f5]">
                  Nikhil Agrahari
                </h3>
                <p className="max-w-2xl text-base leading-[1.75] text-slate-600 dark:text-[#a3a9b8]">
                  Full-stack software engineer building web applications with React, Node.js, and MongoDB alongside system design notes and application security labs.
                </p>
                <div className="flex flex-wrap items-center gap-5 pt-2 text-sm font-medium">
                  <a
                    href="https://github.com/nikhilxagr"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-800 transition-colors hover:text-emerald-600 dark:text-[#d1d5df] dark:hover:text-emerald-400"
                  >
                    GitHub
                  </a>
                  <a
                    href="https://www.linkedin.com/in/nikhilxagr/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-800 transition-colors hover:text-emerald-600 dark:text-[#d1d5df] dark:hover:text-emerald-400"
                  >
                    LinkedIn
                  </a>
                  <Link
                    to="/about"
                    className="text-slate-800 transition-colors hover:text-emerald-600 dark:text-[#d1d5df] dark:hover:text-emerald-400"
                  >
                    About
                  </Link>
                </div>
              </div>

              <div className="flex flex-col items-center justify-between gap-4 border-t border-black/[0.08] pt-8 dark:border-white/[0.08] sm:flex-row">
                {prevSystem ? (
                  <Link
                    to={`${baseRoute}/${prevSystem.id}`}
                    className="flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-950 dark:text-[#a3a9b8] dark:hover:text-[#eef0f5]"
                  >
                    <ChevronLeft size={16} strokeWidth={1.5} />
                    <div className="text-left">
                      <span className="block text-xs text-slate-400 dark:text-[#7a8296]">Previous</span>
                      <span>{prevSystem.title}</span>
                    </div>
                  </Link>
                ) : (
                  <div />
                )}

                <Link
                  to={backUrl}
                  onClick={(event) =>
                    handleBackToCollectionClick(
                      event,
                      navigate,
                      location.pathname,
                      "/blog",
                      backUrl || "/blog",
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-lg border border-black/[0.08] bg-slate-950 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 dark:border-white/[0.1] dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                >
                  {backLabel}
                </Link>

                {nextSystem ? (
                  <Link
                    to={`${baseRoute}/${nextSystem.id}`}
                    className="flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-950 dark:text-[#a3a9b8] dark:hover:text-[#eef0f5]"
                  >
                    <div className="text-right">
                      <span className="block text-xs text-slate-400 dark:text-[#7a8296]">Next</span>
                      <span>{nextSystem.title}</span>
                    </div>
                    <ChevronRight size={16} strokeWidth={1.5} />
                  </Link>
                ) : (
                  <div />
                )}
              </div>
            </div>

            {/* Desktop Sticky Anchor Sidebar */}
            <aside className="sticky top-28 z-20 hidden h-fit max-h-[calc(100vh-8.5rem)] self-start overflow-y-auto lg:col-span-4 lg:block">
              <div className="border-l border-black/[0.08] pl-5 dark:border-white/[0.08]">
                <p className="mb-3 font-mono text-xs font-medium text-slate-500 dark:text-[#7a8296]">
                  On this page
                </p>
                <nav aria-label="Article sections" className="space-y-1 text-sm">
                  {SECTIONS.map((sec) => {
                    const isActive = activeTocId === sec.id;
                    return (
                      <a
                        key={sec.id}
                        href={`#${sec.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToSection(sec.id);
                        }}
                        className={clsx(
                          "block rounded-lg border px-3 py-2 text-left leading-snug transition-colors duration-150",
                          isActive
                            ? "border-emerald-600/35 bg-emerald-500/10 font-medium text-emerald-700 dark:border-emerald-500/35 dark:text-emerald-300"
                            : "border-transparent text-slate-600 hover:bg-black/[0.03] hover:text-slate-900 dark:text-[#a3a9b8] dark:hover:bg-white/[0.04] dark:hover:text-[#eef0f5]",
                        )}
                      >
                        <span className="block truncate">{sec.label}</span>
                      </a>
                    );
                  })}
                </nav>
              </div>
            </aside>
          </div>
        </div>

        {showScrollTop ? (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="fixed bottom-20 right-6 z-40 rounded-lg border border-black/[0.1] bg-slate-950 p-2.5 text-white transition-colors duration-150 hover:bg-emerald-600 dark:border-white/[0.12] dark:bg-[#11141c] dark:hover:bg-emerald-500 dark:hover:text-slate-950"
            title="Scroll to top"
            aria-label="Scroll to top"
          >
            <ChevronUp size={18} strokeWidth={1.5} />
          </button>
        ) : null}
      </article>
    </>
  );
}
