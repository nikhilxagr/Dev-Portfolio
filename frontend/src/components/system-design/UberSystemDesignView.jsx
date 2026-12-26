import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { handleBackToCollectionClick } from "../../utils/navigationState";
import clsx from "clsx";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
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
import {
  UBER_ARTICLE_SECTIONS,
  UBER_RIDE_STATES,
  UBER_SYSTEM_ARTICLE,
} from "@/data/uberSystemDesignData";

const DiagramFrame = ({ diagram }) => {
  if (!diagram?.src) return null;

  return (
    <figure className="mt-8 overflow-hidden rounded-2xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#11141c]">
      <div className="flex items-center justify-center bg-white p-5 sm:p-7">
        <img
          src={diagram.src}
          alt={diagram.alt}
          className="max-h-[480px] w-auto max-w-full rounded-lg object-contain"
          loading="lazy"
          decoding="async"
        />
      </div>
      {diagram.caption ? (
        <figcaption className="border-t border-black/[0.08] bg-[#f8fafc] px-5 py-3.5 text-sm leading-relaxed text-slate-600 dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-[#a3a9b8]">
          {diagram.caption}
        </figcaption>
      ) : null}
    </figure>
  );
};

export default function UberSystemDesignView({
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
  const [activeTocId, setActiveTocId] = useState(UBER_ARTICLE_SECTIONS[0].id);
  const [activeStateStep, setActiveStateStep] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const [likesCount, setLikesCount] = useState(0);
  const [hasLiked, setHasLiked] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentInput, setCommentInput] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [copied, setCopied] = useState(false);

  const articleId = system?.id || UBER_SYSTEM_ARTICLE.id;
  const canonicalPath = `/blog/${UBER_SYSTEM_ARTICLE.slug}`;
  const canonicalUrl = buildCanonicalUrl(canonicalPath);
  const activeStep = UBER_RIDE_STATES[activeStateStep] || UBER_RIDE_STATES[0];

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
      let currentActive = UBER_ARTICLE_SECTIONS[0].id;

      for (const sec of UBER_ARTICLE_SECTIONS) {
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
    const text = encodeURIComponent(`${UBER_SYSTEM_ARTICLE.title} by Nikhil Agrahari`);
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

  const diagramImages = Object.values(UBER_SYSTEM_ARTICLE.diagrams).map((d) =>
    toAbsoluteUrl(d.src),
  );

  const techArticleSchema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: UBER_SYSTEM_ARTICLE.title,
    alternativeHeadline: "Uber System Architecture, DISCO Dispatch, S2 Cells, HLD, and UML",
    description:
      "Clear breakdown of Uber system design architecture: requirements, 58 RPS capacity sizing, Google S2 3 km cells, DISCO consistent hashing, OSRM ETAs, HLD services, UML class diagram, ER schema, and failover.",
    image: diagramImages,
    datePublished: UBER_SYSTEM_ARTICLE.isoDate,
    dateModified: UBER_SYSTEM_ARTICLE.isoDate,
    author: {
      "@type": "Person",
      name: UBER_SYSTEM_ARTICLE.author,
      url: buildCanonicalUrl("/"),
    },
    publisher: {
      "@type": "Person",
      name: UBER_SYSTEM_ARTICLE.author,
      logo: {
        "@type": "ImageObject",
        url: toAbsoluteUrl(SEO_DEFAULTS.defaultImage),
      },
    },
    articleSection: "System Design",
    keywords:
      "uber system design architecture, uber system design, ride sharing architecture, disco dispatch uber, google s2 cells uber, uber hld lld, uber uml class diagram, ringpop uber",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    hasPart: UBER_ARTICLE_SECTIONS.map((sec) => ({
      "@type": "WebPageElement",
      name: sec.label,
      url: `${canonicalUrl}#${sec.id}`,
    })),
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: UBER_SYSTEM_ARTICLE.faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <SeoHead
        title="Uber System Design Architecture: DISCO, S2 Cells, HLD & UML | Nikhil Agrahari"
        description="A clear, structured guide to Uber system design architecture: functional requirements, 58 RPS sizing, DISCO geospatial matching with Google S2 cells, HLD services, UML class diagram, ER schema, and state-digest failover."
        pathname={canonicalPath}
        canonicalUrl={canonicalUrl}
        image={UBER_SYSTEM_ARTICLE.diagrams.hldServices.src}
        imageAlt="Uber High-Level System Architecture Diagram"
        type="article"
        publishedTime={UBER_SYSTEM_ARTICLE.isoDate}
        modifiedTime={UBER_SYSTEM_ARTICLE.isoDate}
        keywords={[
          "uber system design architecture",
          "uber system design",
          "uber architecture diagram",
          "uber hld and lld",
          "uber uml class diagram",
          "uber disco architecture",
          "google s2 library uber",
          "ringpop uber consistent hashing",
          "ride sharing system design",
        ]}
        jsonLd={[
          createBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Engineering Notes", path: "/blog" },
            { name: UBER_SYSTEM_ARTICLE.shortTitle, path: canonicalPath },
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
            <span className="text-slate-800 dark:text-[#d1d5df]">Uber System Design</span>
          </nav>

          <header className="mb-12 max-w-4xl border-b border-black/[0.08] pb-8 dark:border-white/[0.08]">
            <p className="mb-3 font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
              System Design · Geospatial &amp; Real-Time Dispatch
            </p>

            <h1 className="font-display text-3xl font-semibold leading-[1.16] tracking-[-0.025em] text-slate-900 dark:text-[#eef0f5] sm:text-4xl lg:text-[2.75rem]">
              {UBER_SYSTEM_ARTICLE.title}
            </h1>

            <p className="mt-5 max-w-3xl text-base leading-[1.75] text-slate-600 dark:text-[#a3a9b8] sm:text-lg">
              {UBER_SYSTEM_ARTICLE.subtitle}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-[#7a8296]">
              <span className="font-medium text-slate-900 dark:text-[#eef0f5]">
                {UBER_SYSTEM_ARTICLE.author}
              </span>
              <span>·</span>
              <time dateTime={UBER_SYSTEM_ARTICLE.isoDate}>
                {UBER_SYSTEM_ARTICLE.publishedDate}
              </time>
              <span>·</span>
              <span className="tabular-nums">{UBER_SYSTEM_ARTICLE.readingTime}</span>
            </div>
          </header>

          {/* Mobile Section Anchor Bar */}
          <div className="sticky top-16 z-30 -mx-4 mb-10 border-y border-black/[0.08] bg-white/95 px-4 py-3 dark:border-white/[0.08] dark:bg-[#090a0f]/95 lg:hidden">
            <div
              className="flex items-center gap-2 overflow-x-auto"
              style={{ scrollbarWidth: "none" }}
            >
              {UBER_ARTICLE_SECTIONS.map((sec) => {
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
              {/* 1. Overview & Architecture Shift */}
              <section id="overview" className="scroll-mt-28 space-y-6">
                <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] leading-[1.25] text-slate-900 dark:text-[#eef0f5] sm:text-[1.75rem]">
                  1. Architecture Shift
                </h2>

                <div className="space-y-4">
                  {UBER_SYSTEM_ARTICLE.overview.paragraphs.map((p) => (
                    <p
                      key={p.slice(0, 32)}
                      className="text-base leading-[1.8] text-slate-700 dark:text-[#d1d5df] sm:text-[17px]"
                    >
                      {p}
                    </p>
                  ))}
                </div>

                <div className="overflow-hidden rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#11141c]">
                  <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                    {UBER_SYSTEM_ARTICLE.overview.comparison.map((row) => (
                      <div
                        key={row.phase}
                        className="grid gap-2 p-5 sm:grid-cols-[120px_220px_1fr] sm:items-baseline sm:gap-4"
                      >
                        <span className="font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                          {row.phase}
                        </span>
                        <span className="text-sm font-semibold text-slate-900 dark:text-[#eef0f5]">
                          {row.model}
                        </span>
                        <span className="text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8]">
                          {row.scope}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* 2. Requirements */}
              <section id="requirements" className="scroll-mt-28 space-y-6">
                <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] leading-[1.25] text-slate-900 dark:text-[#eef0f5] sm:text-[1.75rem]">
                  2. System Requirements
                </h2>

                <div className="grid gap-8 sm:grid-cols-2">
                  <div>
                    <h3 className="mb-4 font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      Functional Features
                    </h3>
                    <ul className="space-y-3.5">
                      {UBER_SYSTEM_ARTICLE.requirements.functional.map((req) => (
                        <li
                          key={req}
                          className="flex items-start gap-3 text-base leading-[1.7] text-slate-700 dark:text-[#d1d5df]"
                        >
                          <CheckCircle2
                            size={18}
                            strokeWidth={1.5}
                            className="mt-1 shrink-0 text-emerald-600 dark:text-emerald-400"
                          />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="mb-4 font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      Non-Functional SLAs
                    </h3>
                    <dl className="divide-y divide-black/[0.06] border-t border-black/[0.06] dark:divide-white/[0.06] dark:border-white/[0.06]">
                      {UBER_SYSTEM_ARTICLE.requirements.nonFunctional.map((sla) => (
                        <div key={sla.name} className="py-3">
                          <dt className="text-sm font-semibold text-slate-900 dark:text-[#eef0f5]">
                            {sla.name}
                          </dt>
                          <dd className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8]">
                            {sla.detail}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </section>

              {/* 3. Capacity Estimation */}
              <section id="capacity" className="scroll-mt-28 space-y-6">
                <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] leading-[1.25] text-slate-900 dark:text-[#eef0f5] sm:text-[1.75rem]">
                  3. Traffic &amp; Storage Math
                </h2>

                <div className="overflow-hidden rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#11141c]">
                  <div className="grid grid-cols-2 divide-y divide-black/[0.06] sm:grid-cols-5 sm:divide-x sm:divide-y-0 dark:divide-white/[0.06]">
                    {UBER_SYSTEM_ARTICLE.capacity.headlineMetrics.map((m) => (
                      <div key={m.label} className="p-4 sm:p-5">
                        <p className="text-xs text-slate-500 dark:text-[#7a8296]">
                          {m.label}
                        </p>
                        <p className="mt-1.5 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-[#eef0f5]">
                          {m.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="text-base leading-[1.8] text-slate-700 dark:text-[#d1d5df] sm:text-[17px]">
                  {UBER_SYSTEM_ARTICLE.capacity.explanation}
                </p>
              </section>

              {/* 4. Ride Workflow & State Diagram */}
              <section id="ride-workflow" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] leading-[1.25] text-slate-900 dark:text-[#eef0f5] sm:text-[1.75rem]">
                    4. Ride State Workflow
                  </h2>
                  <p className="mt-3 text-base leading-[1.8] text-slate-700 dark:text-[#d1d5df] sm:text-[17px]">
                    Every trip follows six main stages, with cancellation and ride-denied exits handled cleanly before pickup starts. Select any stage below to see what happens behind the scenes.
                  </p>
                </div>

                <div className="rounded-xl border border-black/[0.08] bg-white p-5 sm:p-6 dark:border-white/[0.08] dark:bg-[#11141c]">
                  <div className="mb-5 flex flex-wrap gap-2">
                    {UBER_RIDE_STATES.map((item, idx) => (
                      <button
                        key={item.step}
                        type="button"
                        onClick={() => setActiveStateStep(idx)}
                        className={clsx(
                          "rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-colors",
                          activeStateStep === idx
                            ? "border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-slate-950"
                            : "border-black/[0.08] bg-[#f8fafc] text-slate-700 hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-[#a3a9b8]",
                        )}
                      >
                        {item.step}. {item.state}
                      </button>
                    ))}
                  </div>

                  <div className="border-t border-black/[0.06] pt-4 dark:border-white/[0.06]">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-[#eef0f5]">
                        {activeStep.state}
                      </h3>
                      <span className="font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        {activeStep.actor}
                      </span>
                    </div>
                    <p className="mt-2 text-base leading-[1.75] text-slate-700 dark:text-[#d1d5df]">
                      {activeStep.summary}
                    </p>
                  </div>
                </div>

                <DiagramFrame diagram={UBER_SYSTEM_ARTICLE.diagrams.rideWorkflow} />
              </section>

              {/* 5. DISCO & Geospatial Matching */}
              <section id="dispatch-disco" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] leading-[1.25] text-slate-900 dark:text-[#eef0f5] sm:text-[1.75rem]">
                    5. DISCO, S2 Cells &amp; Ringpop
                  </h2>
                  <p className="mt-3 text-base leading-[1.8] text-slate-700 dark:text-[#d1d5df] sm:text-[17px]">
                    DISCO (Dispatch Optimization) matches moving cabs with rider requests to cut extra driving, waiting time, and trip ETA.
                  </p>
                </div>

                <div className="divide-y divide-black/[0.08] border-y border-black/[0.08] dark:divide-white/[0.08] dark:border-white/[0.08]">
                  {UBER_SYSTEM_ARTICLE.dispatchSteps.map((step) => (
                    <div key={step.index} className="py-6 sm:grid sm:grid-cols-[48px_1fr] sm:gap-4">
                      <span className="font-mono text-sm font-medium text-emerald-700 dark:text-emerald-400">
                        {step.index}
                      </span>
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-[#eef0f5]">
                          {step.title}
                        </h3>
                        <p className="mt-2 text-base leading-[1.8] text-slate-700 dark:text-[#d1d5df] sm:text-[17px]">
                          {step.body}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <DiagramFrame diagram={UBER_SYSTEM_ARTICLE.diagrams.discoRing} />
              </section>

              {/* 6. Maps, Pickup Pins & ETA */}
              <section id="maps-eta" className="scroll-mt-28 space-y-6">
                <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] leading-[1.25] text-slate-900 dark:text-[#eef0f5] sm:text-[1.75rem]">
                  6. Map Regions, Pickups &amp; ETA Routing
                </h2>

                <div className="overflow-hidden rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#11141c]">
                  <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                    {UBER_SYSTEM_ARTICLE.mapsAndEta.regions.map((region) => (
                      <div
                        key={region.grade}
                        className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-baseline sm:gap-6"
                      >
                        <span className="w-24 shrink-0 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          {region.grade}
                        </span>
                        <span className="text-sm leading-relaxed text-slate-700 dark:text-[#d1d5df] sm:text-base">
                          {region.coverage}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {UBER_SYSTEM_ARTICLE.mapsAndEta.paragraphs.map((p) => (
                    <p
                      key={p.slice(0, 32)}
                      className="text-base leading-[1.8] text-slate-700 dark:text-[#d1d5df] sm:text-[17px]"
                    >
                      {p}
                    </p>
                  ))}
                </div>

                <DiagramFrame diagram={UBER_SYSTEM_ARTICLE.diagrams.pickupAccuracy} />
              </section>

              {/* 7. High-Level Services & Storage */}
              <section id="hld-architecture" className="scroll-mt-28 space-y-6">
                <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] leading-[1.25] text-slate-900 dark:text-[#eef0f5] sm:text-[1.75rem]">
                  7. High-Level Services &amp; Storage
                </h2>

                <DiagramFrame diagram={UBER_SYSTEM_ARTICLE.diagrams.hldServices} />

                <div className="grid gap-8 sm:grid-cols-2">
                  <div>
                    <h3 className="mb-3 font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      Core Domain Services
                    </h3>
                    <dl className="divide-y divide-black/[0.06] border-t border-black/[0.06] dark:divide-white/[0.06] dark:border-white/[0.06]">
                      {UBER_SYSTEM_ARTICLE.hldAndStorage.services.map((svc) => (
                        <div key={svc.name} className="py-3">
                          <dt className="text-sm font-semibold text-slate-900 dark:text-[#eef0f5]">
                            {svc.name}
                          </dt>
                          <dd className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8]">
                            {svc.detail}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div>
                    <h3 className="mb-3 font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      Database Stack
                    </h3>
                    <dl className="divide-y divide-black/[0.06] border-t border-black/[0.06] dark:divide-white/[0.06] dark:border-white/[0.06]">
                      {UBER_SYSTEM_ARTICLE.hldAndStorage.storageRows.map((db) => (
                        <div key={db.tech} className="py-3">
                          <dt className="text-sm font-semibold text-slate-900 dark:text-[#eef0f5]">
                            {db.tech}
                          </dt>
                          <dd className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8]">
                            {db.use}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>

                <div>
                  <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-[#eef0f5]">
                    Log Collection &amp; Fraud Analytics
                  </h3>
                  <p className="text-base leading-[1.8] text-slate-700 dark:text-[#d1d5df] sm:text-[17px]">
                    {UBER_SYSTEM_ARTICLE.hldAndStorage.analytics}
                  </p>
                </div>
              </section>

              {/* 8. Low-Level Design: UML & Database Schema */}
              <section id="uml-data-model" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] leading-[1.25] text-slate-900 dark:text-[#eef0f5] sm:text-[1.75rem]">
                    8. UML Class Diagram &amp; Database Schema
                  </h2>
                  <p className="mt-3 text-base leading-[1.8] text-slate-700 dark:text-[#d1d5df] sm:text-[17px]">
                    On the code and storage side, riders and drivers inherit shared user fields while trips coordinate vehicle assignment, coordinates, fare calculation, and ratings.
                  </p>
                </div>

                <DiagramFrame diagram={UBER_SYSTEM_ARTICLE.diagrams.umlDiagram} />
                <DiagramFrame diagram={UBER_SYSTEM_ARTICLE.diagrams.dataModel} />
              </section>

              {/* 9. Data Center Failover & Testing */}
              <section id="failover-testing" className="scroll-mt-28 space-y-6">
                <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] leading-[1.25] text-slate-900 dark:text-[#eef0f5] sm:text-[1.75rem]">
                  9. Data Center Failover &amp; Testing
                </h2>

                <div className="border-l-2 border-emerald-500 pl-5">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-[#eef0f5]">
                    Recovering Active Trips Without Live DB Replication
                  </h3>
                  <p className="mt-2 text-base leading-[1.8] text-slate-700 dark:text-[#d1d5df] sm:text-[17px]">
                    {UBER_SYSTEM_ARTICLE.failoverAndTesting.failover}
                  </p>
                </div>

                <div>
                  <h3 className="mb-3 font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    Verification Checklist
                  </h3>
                  <dl className="divide-y divide-black/[0.06] border-y border-black/[0.06] dark:divide-white/[0.06] dark:border-white/[0.06]">
                    {UBER_SYSTEM_ARTICLE.failoverAndTesting.tests.map((t) => (
                      <div
                        key={t.name}
                        className="grid gap-1 py-3.5 sm:grid-cols-[180px_1fr] sm:items-baseline sm:gap-4"
                      >
                        <dt className="text-sm font-semibold text-slate-900 dark:text-[#eef0f5]">
                          {t.name} Testing
                        </dt>
                        <dd className="text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8] sm:text-base">
                          {t.scope}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </section>

              {/* 10. FAQ */}
              <section id="faq" className="scroll-mt-28 space-y-5">
                <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] leading-[1.25] text-slate-900 dark:text-[#eef0f5] sm:text-[1.75rem]">
                  10. Common Questions
                </h2>

                <dl className="divide-y divide-black/[0.08] border-y border-black/[0.08] dark:divide-white/[0.08] dark:border-white/[0.08]">
                  {UBER_SYSTEM_ARTICLE.faqs.map((item) => (
                    <div key={item.question} className="py-5">
                      <dt className="text-base font-semibold text-slate-900 dark:text-[#eef0f5] sm:text-lg">
                        {item.question}
                      </dt>
                      <dd className="mt-2 text-base leading-[1.75] text-slate-600 dark:text-[#a3a9b8]">
                        {item.answer}
                      </dd>
                    </div>
                  ))}
                </dl>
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
                  {UBER_ARTICLE_SECTIONS.map((sec) => {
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
