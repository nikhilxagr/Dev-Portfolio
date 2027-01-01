import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigationType } from "react-router-dom";
import {
  getRouteKey,
  hasSavedScrollPosition,
  readPageState,
  writePageState,
} from "@/utils/navigationState";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileBadge,
  Images,
  Search,
  SlidersHorizontal,
  Trophy,
  X,
} from "lucide-react";
import SeoHead from "@/components/seo/SeoHead";
import FadeInUp from "@/components/animations/FadeInUp";
import { createBreadcrumbSchema } from "@/utils/seo";
import { JOURNEY_CATEGORIES as filterGroups } from "@/data/journeyData";
import { useSiteContent } from "@/context/SiteContentContext";
import { fuzzyQueryMatch } from "@/utils/fuzzyMatch";
import { acquireScrollLock } from "@/utils/scrollLock";

const MotionDiv = motion.div;

const PREVIEW_PHOTO_COUNT = 2;

const MONTH_NAME_INDEX = {
  january: 1,
  february: 2,
  march: 3,
  april: 4,
  may: 5,
  june: 6,
  july: 7,
  august: 8,
  september: 9,
  october: 10,
  november: 11,
  december: 12,
};

const getDurationScore = (event) => {
  const yearNum = Number(event?.year) || 0;
  const raw = String(event?.duration || "").trim();

  const isoMatch = raw.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/);
  if (isoMatch) {
    return (
      parseInt(isoMatch[1], 10) * 10000 +
      parseInt(isoMatch[2], 10) * 100 +
      parseInt(isoMatch[3] || "0", 10)
    );
  }

  const monthMatches = Array.from(
    raw
      .toLowerCase()
      .matchAll(
        /\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/g,
      ),
  );
  if (monthMatches.length > 0) {
    const lastMonthMatch = monthMatches[monthMatches.length - 1];
    const month = MONTH_NAME_INDEX[lastMonthMatch[1]] || 0;
    const afterOrAround = raw.slice(Math.max(0, (lastMonthMatch.index || 0) - 4));
    const dayMatch = afterOrAround.match(/\b([0-2]?\d|3[01])\b/);
    const day = dayMatch ? parseInt(dayMatch[1], 10) : 0;
    return yearNum * 10000 + month * 100 + day;
  }

  return yearNum * 10000;
};

const formatLabel = (value = "") => {
  if (!value) return "";
  const parts = value.split("-");
  if (parts.length >= 2) {
    const year = parts[0];
    const month = parts[1];
    const day = parts[2];
    const months = {
      "01": "January",
      "02": "February",
      "03": "March",
      "04": "April",
      "05": "May",
      "06": "June",
      "07": "July",
      "08": "August",
      "09": "September",
      "10": "October",
      "11": "November",
      "12": "December",
    };
    if (months[month]) {
      if (day) {
        return `${parseInt(day, 10)} ${months[month]} ${year}`;
      }
      return `${months[month]} ${year}`;
    }
  }
  return value;
};

const resolveMilestonePhotos = (event) => {
  const list = [];
  if (Array.isArray(event?.gallery)) {
    event.gallery.forEach((src) => {
      if (src && !list.includes(src)) list.push(src);
    });
  }
  if (event?.imageUrl && !list.includes(event.imageUrl)) {
    list.unshift(event.imageUrl);
  }
  return list;
};

// GALLERY LIGHTBOX (non-mutating scroll lock, zero navbar shift)
const GalleryLightbox = ({ images = [], startIndex = 0, title = "", onClose }) => {
  const safeImages = useMemo(
    () => (Array.isArray(images) ? images.filter(Boolean) : []),
    [images],
  );
  const [current, setCurrent] = useState(() =>
    Math.min(Math.max(0, startIndex), Math.max(0, safeImages.length - 1)),
  );
  const activeIndex = Math.min(Math.max(0, current), Math.max(0, safeImages.length - 1));

  const prev = useCallback(() => {
    if (safeImages.length <= 1) return;
    setCurrent((c) => (c - 1 + safeImages.length) % safeImages.length);
  }, [safeImages.length]);

  const next = useCallback(() => {
    if (safeImages.length <= 1) return;
    setCurrent((c) => (c + 1) % safeImages.length);
  }, [safeImages.length]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev, next, onClose]);

  useEffect(() => {
    const release = acquireScrollLock();
    return () => {
      if (typeof release === "function") release();
    };
  }, []);

  if (typeof document === "undefined" || safeImages.length === 0) return null;

  return createPortal(
    <div
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label={title ? `${title} image preview` : "Image preview"}
      className="fixed inset-0 z-[99999] flex flex-col items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <MotionDiv
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-0 bg-black/90"
        aria-hidden="true"
      />

      {/* Minimal Top Bar */}
      <div
        className="relative z-10 mb-3 flex w-full max-w-4xl items-center justify-between gap-4 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex min-w-0 items-baseline gap-3">
          {title ? (
            <p className="truncate font-serif text-base font-normal text-white/95 sm:text-lg">
              {title}
            </p>
          ) : null}
          {safeImages.length > 1 ? (
            <span className="shrink-0 font-mono text-xs tabular-nums text-white/60">
              {activeIndex + 1} / {safeImages.length}
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.08] text-white transition-colors hover:bg-white/[0.16]"
        >
          <X size={18} strokeWidth={1.6} />
        </button>
      </div>

      {/* Clean Full Preview Image */}
      <MotionDiv
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex max-h-[78vh] w-full max-w-4xl items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={safeImages[activeIndex]}
          alt={`${title || "Milestone"} photo ${activeIndex + 1}`}
          className="max-h-[78vh] w-auto max-w-full rounded-xl border border-white/[0.10] bg-[#0b0d14] object-contain select-none"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/images/placeholders/content-placeholder.svg";
          }}
        />

        {safeImages.length > 1 ? (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg border border-white/20 bg-black/70 text-white transition-colors hover:border-white/40 hover:bg-black/90"
            >
              <ChevronLeft size={18} strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={next}
              aria-label="Next image"
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg border border-white/20 bg-black/70 text-white transition-colors hover:border-white/40 hover:bg-black/90"
            >
              <ChevronRight size={18} strokeWidth={1.6} />
            </button>
          </>
        ) : null}
      </MotionDiv>

      {/* Bottom Thumbnail Strip */}
      {safeImages.length > 1 ? (
        <div
          className="relative z-10 mt-3 flex max-w-4xl items-center gap-2 overflow-x-auto pb-1"
          style={{ scrollbarWidth: "none" }}
          onClick={(e) => e.stopPropagation()}
        >
          {safeImages.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setCurrent(idx)}
              aria-label={`View photo ${idx + 1}`}
              className={`h-11 w-16 shrink-0 overflow-hidden rounded-md border transition-opacity ${
                idx === activeIndex
                  ? "border-emerald-400 opacity-100"
                  : "border-white/15 opacity-55 hover:opacity-90"
              }`}
            >
              <img
                src={src}
                alt={`Thumbnail ${idx + 1}`}
                className="h-full w-full object-cover"
                width={64}
                height={44}
                loading="lazy"
                decoding="async"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>,
    document.body,
  );
};

// DETAILS PANEL INSIDE MODAL
const DetailsPanel = ({ d, onOpenLightbox }) => {
  const photos = d.gallery?.length ? d.gallery : d.galleryPreview || [];

  return (
    <div className="space-y-5">
      {/* Meta Row */}
      <dl className="grid grid-cols-2 gap-4 border-y border-black/[0.08] py-3.5 sm:grid-cols-4 dark:border-white/[0.08]">
        {[
          { label: "Organization", value: d.university || d.organization },
          { label: "Role / Track", value: d.course || d.title },
          { label: "Status", value: d.status },
          { label: "Completed", value: d.expectedGraduation },
        ]
          .filter(({ value }) => Boolean(value))
          .map(({ label, value }) => (
            <div key={label}>
              <dt className="font-mono text-[11px] text-slate-500 dark:text-[#7a8296]">
                {label}
              </dt>
              <dd className="mt-0.5 text-xs font-medium leading-snug tabular-nums text-slate-900 dark:text-[#eef0f5]">
                {value}
              </dd>
            </div>
          ))}
      </dl>

      {d.journeyTitle ? (
        <p className="font-display text-sm font-medium text-emerald-700 dark:text-emerald-400">
          {d.journeyTitle}
        </p>
      ) : null}

      {d.achievement ? (
        <div className="flex items-center gap-2 font-mono text-xs text-emerald-700 dark:text-emerald-400">
          <Trophy size={14} strokeWidth={1.6} className="shrink-0" />
          <span>{d.achievement}</span>
        </div>
      ) : null}

      {d.projectLinks?.length > 0 || d.team ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] pt-3.5 dark:border-white/[0.06]">
          {d.team ? (
            <div className="min-w-0">
              <p className="font-mono text-[11px] text-slate-500 dark:text-[#7a8296]">
                Team {d.team.name}
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-800 dark:text-[#d1d5df]">
                {Array.isArray(d.team.members) ? d.team.members.join(" · ") : d.team}
              </p>
            </div>
          ) : null}

          {d.projectLinks?.length > 0 ? (
            <div className="flex flex-wrap items-center gap-4 text-xs">
              {d.projectLinks.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-slate-900 underline decoration-black/30 underline-offset-4 transition-colors hover:text-emerald-700 hover:decoration-emerald-600 dark:text-[#eef0f5] dark:decoration-white/35 dark:hover:text-emerald-400 dark:hover:decoration-emerald-400"
                >
                  {link.label}
                </a>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {[
        { key: "overview", label: "Overview", text: d.overview },
        { key: "problem", label: "Problem", text: d.problem },
        { key: "solution", label: "Solution", text: d.solution },
        { key: "objectives", label: "Objectives", text: d.objectives },
        { key: "outcomes", label: "Outcomes", text: d.outcomes },
        { key: "challenge", label: "Challenge", text: d.challenge },
        { key: "reflection", label: "Reflection", text: d.reflection },
      ]
        .filter(({ text }) => Boolean(text))
        .map(({ key, label, text }) => (
          <div key={key}>
            <p className="mb-1.5 font-mono text-xs text-slate-500 dark:text-[#7a8296]">
              {label}
            </p>
            {Array.isArray(text) ? (
              <ul className="space-y-1.5">
                {text.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm leading-relaxed text-slate-700 dark:text-[#d1d5df]"
                  >
                    <span className="mt-[2px] shrink-0 text-xs text-emerald-700 dark:text-emerald-400">
                      ·
                    </span>
                    <span>
                      {typeof item === "string"
                        ? item
                        : item.name
                          ? `${item.name}: ${item.description}`
                          : item.title || ""}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm leading-relaxed text-slate-700 dark:text-[#d1d5df]">
                {text}
              </p>
            )}
          </div>
        ))}

      {d.keyFeatures?.length > 0 || d.eventHighlights?.length > 0 ? (
        <div>
          <p className="mb-2 font-mono text-xs text-slate-500 dark:text-[#7a8296]">
            {d.keyFeatures?.length > 0 ? "Key features" : "Highlights"}
          </p>
          <ul className="space-y-1.5">
            {(d.keyFeatures || d.eventHighlights).map((item, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm leading-relaxed text-slate-700 dark:text-[#d1d5df]"
              >
                <span className="mt-[2px] shrink-0 text-xs text-emerald-700 dark:text-emerald-400">
                  →
                </span>
                <span>
                  {typeof item === "string"
                    ? item
                    : item.name
                      ? `${item.name}: ${item.description}`
                      : item.title || ""}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {d.areasOfStudy?.length > 0 ? (
        <div>
          <p className="mb-2 font-mono text-xs text-slate-500 dark:text-[#7a8296]">
            Areas covered
          </p>
          <ul className="space-y-1.5">
            {d.areasOfStudy.map((item, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm leading-relaxed text-slate-700 dark:text-[#d1d5df]"
              >
                <span className="mt-[2px] shrink-0 text-xs text-emerald-700 dark:text-emerald-400">
                  →
                </span>
                <span>
                  {typeof item === "string" ? (
                    item
                  ) : item.name ? (
                    <>
                      <strong className="font-medium text-slate-900 dark:text-[#eef0f5]">
                        {item.name}:
                      </strong>{" "}
                      {item.description}
                    </>
                  ) : (
                    item.description || item.title || ""
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {photos.length > 0 ? (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
              Photos ({photos.length})
            </p>
            {photos.length > 1 ? (
              <button
                type="button"
                onClick={() => onOpenLightbox?.(0)}
                className="font-mono text-xs text-emerald-700 hover:underline dark:text-emerald-400"
              >
                Open fullscreen viewer
              </button>
            ) : null}
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {photos.map((src, i) => (
              <button
                key={`${src}-${i}`}
                type="button"
                onClick={() => onOpenLightbox?.(i)}
                className="group/thumb aspect-[4/3] overflow-hidden rounded-lg border border-black/[0.08] bg-slate-100 transition-colors hover:border-emerald-600/45 dark:border-white/[0.08] dark:bg-[#0b0d14] dark:hover:border-emerald-500/45"
              >
                <img
                  src={src}
                  alt={`Event photo ${i + 1}`}
                  className="h-full w-full object-cover transition-transform duration-200 group-hover/thumb:scale-[1.03]"
                  width={160}
                  height={120}
                  loading="lazy"
                  decoding="async"
                />
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {d.skills?.length > 0 || d.skillsGained?.length > 0 ? (
        <div>
          <p className="mb-2 font-mono text-xs text-slate-500 dark:text-[#7a8296]">
            Skills &amp; takeaways
          </p>
          <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-emerald-700 dark:text-emerald-400">
            {(d.skills || d.skillsGained).map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
        </div>
      ) : null}

      {d.technologies?.length > 0 || d.technologiesCovered?.length > 0 ? (
        <div>
          <p className="mb-2 font-mono text-xs text-slate-500 dark:text-[#7a8296]">
            Stack &amp; tooling
          </p>
          <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-slate-600 dark:text-[#a3a9b8]">
            {(d.technologies || d.technologiesCovered).map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
};

// DETAILS POPUP MODAL (uses non-mutating acquireScrollLock -> zero navbar shrink)
const JourneyDetailsModal = ({ event, onClose }) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const modalPhotos = useMemo(() => resolveMilestonePhotos(event), [event]);

  useEffect(() => {
    const release = acquireScrollLock();

    const onKey = (e) => {
      if (e.key === "Escape" && !lightboxOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      release();
    };
  }, [lightboxOpen, onClose]);

  if (!event || typeof document === "undefined") return null;

  return (
    <>
      <AnimatePresence>
        {lightboxOpen && modalPhotos.length > 0 ? (
          <GalleryLightbox
            images={modalPhotos}
            startIndex={lightboxIndex}
            title={event.title}
            onClose={() => setLightboxOpen(false)}
          />
        ) : null}
      </AnimatePresence>

      {createPortal(
        <div
          className="fixed inset-0 z-[9998] flex items-center justify-center p-3 sm:p-6"
          data-lenis-prevent
        >
          {/* Non-blurred GPU opacity backdrop */}
          <MotionDiv
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75"
            aria-hidden="true"
          />

          <MotionDiv
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label={event.title}
            className="relative z-10 flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-black/[0.10] bg-white text-slate-900 shadow-2xl dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5]"
          >
            {/* Header Bar */}
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-black/[0.08] bg-[#f8fafc] px-5 py-4 sm:px-6 dark:border-white/[0.08] dark:bg-[#0c0e14]">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-xs text-slate-500 dark:text-[#8b93a7]">
                  {event.duration ? <span>{formatLabel(event.duration)}</span> : null}
                  {event.tag || event.category ? <span>{event.tag || event.category}</span> : null}
                </div>
                <h2 className="mt-1 font-serif text-xl font-normal leading-snug text-slate-900 sm:text-2xl dark:text-[#eef0f5]">
                  {event.title}
                </h2>
                <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-[#8b93a7]">
                  {event.organization}
                  {event.location ? ` · ${event.location}` : ""}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {event.hasCertificate ? (
                  <a
                    href={event.certificateUrl || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden sm:inline-flex h-8 items-center gap-1.5 rounded-lg border border-black/[0.10] bg-white px-3 font-mono text-xs text-slate-700 transition-colors hover:border-emerald-600/40 hover:text-emerald-700 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#d1d5df] dark:hover:border-emerald-500/40 dark:hover:text-emerald-400"
                  >
                    <FileBadge size={13} strokeWidth={1.5} />
                    <span>Certificate</span>
                  </a>
                ) : null}

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close details popup"
                  title="Close (Esc)"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/[0.10] bg-white text-slate-600 transition-colors hover:text-slate-950 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:text-white"
                >
                  <X size={15} strokeWidth={1.6} />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div
              data-lenis-prevent
              className="flex-1 space-y-5 overflow-y-auto overscroll-contain p-5 sm:p-6"
            >
              {event.imageUrl ? (
                <button
                  type="button"
                  onClick={() => {
                    setLightboxIndex(0);
                    setLightboxOpen(true);
                  }}
                  className="group relative block h-48 w-full overflow-hidden rounded-lg border border-black/[0.08] bg-slate-100 sm:h-56 dark:border-white/[0.08] dark:bg-[#090a0f]"
                >
                  <img
                    src={event.imageUrl}
                    alt={event.title}
                    className={`h-full w-full ${
                      event.imageFit === "contain"
                        ? "bg-white object-contain p-4"
                        : event.imageFit === "contain-dark"
                          ? "bg-[#090a0f] object-contain p-4"
                          : "object-cover"
                    }`}
                  />
                  {modalPhotos.length > 1 ? (
                    <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-black/75 px-2.5 py-1 font-mono text-[11px] text-white">
                      <Images size={12} strokeWidth={1.5} />
                      <span>All {modalPhotos.length} photos</span>
                    </span>
                  ) : null}
                </button>
              ) : null}

              <p className="text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8]">
                {event.description}
              </p>

              {event.details ? (
                <DetailsPanel
                  d={{ ...event.details, gallery: modalPhotos }}
                  onOpenLightbox={(idx) => {
                    setLightboxIndex(idx);
                    setLightboxOpen(true);
                  }}
                />
              ) : null}

              {event.hasCertificate ? (
                <div className="sm:hidden pt-1">
                  <a
                    href={event.certificateUrl || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-black/[0.10] bg-[#f8fafc] px-4 font-mono text-xs text-slate-800 dark:border-white/[0.10] dark:bg-[#0c0e14] dark:text-[#d1d5df]"
                  >
                    <FileBadge size={14} strokeWidth={1.5} />
                    <span>View Certificate</span>
                  </a>
                </div>
              ) : null}
            </div>
          </MotionDiv>
        </div>,
        document.body,
      )}
    </>
  );
};

// EDITORIAL MILESTONE ROW (Vertical dashed rail + dot + serif heading + large photos + generous spacing)
const JourneyMilestoneRow = ({
  event,
  index,
  isLast = false,
  isExpanded = false,
  onToggleExpand,
  onOpenDetails,
  onOpenLightbox,
}) => {
  const [localShowAllPhotos, setLocalShowAllPhotos] = useState(false);
  const showAllPhotos = onToggleExpand ? isExpanded : localShowAllPhotos;
  const setShowAllPhotos = useCallback(
    (nextValue) => {
      if (onToggleExpand) {
        const resolved =
          typeof nextValue === "function" ? nextValue(showAllPhotos) : nextValue;
        onToggleExpand(event.id, Boolean(resolved));
      } else {
        setLocalShowAllPhotos(nextValue);
      }
    },
    [event.id, onToggleExpand, showAllPhotos],
  );
  const photos = useMemo(() => resolveMilestonePhotos(event), [event]);
  const hasMultiplePhotos = photos.length > 1;
  const visiblePhotos = showAllPhotos ? photos : photos.slice(0, PREVIEW_PHOTO_COUNT);
  const hasDetails = Boolean(event.details || event.description);
  const venueLine = event.location || event.mode || "";

  return (
    <FadeInUp delay={Math.min(index * 0.025, 0.14)}>
      <article
        id={event.id}
        className={`relative scroll-mt-28 ${isLast ? "pb-4" : "pb-14 sm:pb-16"}`}
      >
        {/* Timeline Node on vertical dashed line */}
        <span
          aria-hidden="true"
          className={`absolute -left-[29px] top-[5px] h-2.5 w-2.5 rounded-full sm:-left-[37px] ${
            index === 0
              ? "bg-slate-900 dark:bg-[#eef0f5]"
              : "border border-black/[0.35] bg-[#f5f7fa] dark:border-white/[0.45] dark:bg-[#090a0f]"
          }`}
        />

        {/* Mono Date + Location Line */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs leading-relaxed text-slate-500 dark:text-[#8b93a7]">
          {event.duration ? <span>{formatLabel(event.duration)}</span> : null}
          {venueLine ? <span>{venueLine}</span> : null}
        </div>

        {/* Serif Milestone Heading */}
        <h3 className="mt-2.5 font-serif text-2xl font-normal leading-[1.22] tracking-[0.01em] text-slate-900 sm:text-[26px] dark:text-[#eef0f5]">
          {event.title}
        </h3>

        {/* Organization Subtitle */}
        {event.organization ? (
          <p className="mt-1 text-sm text-slate-500 dark:text-[#8b93a7]">
            {event.organization}
          </p>
        ) : null}

        {/* Inline Rank Highlight (when available) */}
        {event.rankCard ? (
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-slate-500 dark:text-[#8b93a7]">
            <span className="font-medium text-emerald-700 dark:text-emerald-400">
              Rank {event.rankCard.rank} / {event.rankCard.participants}
            </span>
            {event.rankCard.percentile ? <span>{event.rankCard.percentile}</span> : null}
            {event.rankCard.challenge ? <span>{event.rankCard.challenge}</span> : null}
          </div>
        ) : null}

        {/* Calm Narrative Description */}
        <p className="mt-3.5 max-w-3xl text-sm leading-[1.72] text-slate-700 dark:text-[#c2c7d4]">
          {event.description}
        </p>

        {/* Reference Photo Strip: Big 2-column image frames */}
        {hasMultiplePhotos ? (
          <div className="mt-5 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2">
            {visiblePhotos.map((src, photoIdx) => (
              <button
                key={`${src}-${photoIdx}`}
                type="button"
                onClick={() => onOpenLightbox(photos, photoIdx, event.title)}
                aria-label={`View ${event.title} photo ${photoIdx + 1} of ${photos.length}`}
                className="group/img relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-black/[0.08] bg-slate-100 transition-colors hover:border-emerald-600/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-white/[0.10] dark:bg-[#0b0d14] dark:hover:border-emerald-500/45"
              >
                <img
                  src={src}
                  alt={`${event.title} moment ${photoIdx + 1}`}
                  width={480}
                  height={300}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-center transition-transform duration-200 group-hover/img:scale-[1.02]"
                />
              </button>
            ))}
          </div>
        ) : photos.length === 1 ? (
          <div className="mt-5">
            <button
              type="button"
              onClick={() => onOpenLightbox(photos, 0, event.title)}
              aria-label={`View ${event.title} photo`}
              className="group/img relative aspect-[16/10] w-full max-w-md overflow-hidden rounded-xl border border-black/[0.08] bg-slate-100 transition-colors hover:border-emerald-600/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-white/[0.10] dark:bg-[#0b0d14] dark:hover:border-emerald-500/45"
            >
              <img
                src={photos[0]}
                alt={event.title}
                width={480}
                height={300}
                loading="lazy"
                decoding="async"
                className={`h-full w-full transition-transform duration-200 group-hover/img:scale-[1.02] ${
                  event.imageFit === "contain"
                    ? "bg-white object-contain p-3"
                    : event.imageFit === "contain-dark"
                      ? "bg-[#090a0f] object-contain p-3"
                      : "object-cover object-center"
                }`}
              />
            </button>
          </div>
        ) : null}

        {/* Clean Underlined Text Links Row ("What I did" + "Show all X images") */}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-[13px]">
          {hasDetails ? (
            <button
              type="button"
              onClick={() => onOpenDetails(event.id)}
              className="font-medium text-slate-900 underline decoration-black/30 underline-offset-4 transition-colors duration-150 hover:text-emerald-700 hover:decoration-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:text-[#eef0f5] dark:decoration-white/35 dark:hover:text-emerald-400 dark:hover:decoration-emerald-400"
            >
              What I did
            </button>
          ) : null}

          {photos.length > PREVIEW_PHOTO_COUNT ? (
            <button
              type="button"
              onClick={() => setShowAllPhotos((prev) => !prev)}
              className="font-medium text-slate-600 underline decoration-black/25 underline-offset-4 transition-colors duration-150 hover:text-slate-950 hover:decoration-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:text-[#a3a9b8] dark:decoration-white/25 dark:hover:text-[#eef0f5] dark:hover:decoration-emerald-400"
            >
              {showAllPhotos ? "Show fewer images" : `Show all ${photos.length} images`}
            </button>
          ) : null}

          {event.hasCertificate ? (
            <a
              href={event.certificateUrl || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-slate-600 underline decoration-black/25 underline-offset-4 transition-colors duration-150 hover:text-emerald-700 hover:decoration-emerald-600 dark:text-[#a3a9b8] dark:decoration-white/25 dark:hover:text-emerald-400 dark:hover:decoration-emerald-400"
            >
              Certificate
            </a>
          ) : null}

          {event.detailsUrl ? (
            <a
              href={event.detailsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-slate-600 underline decoration-black/25 underline-offset-4 transition-colors duration-150 hover:text-emerald-700 hover:decoration-emerald-600 dark:text-[#a3a9b8] dark:decoration-white/25 dark:hover:text-emerald-400 dark:hover:decoration-emerald-400"
            >
              Reference
            </a>
          ) : null}
        </div>
      </article>
    </FadeInUp>
  );
};

// MAIN PAGE
const JourneyPage = () => {
  const { journeyItems: journeyData } = useSiteContent();
  const location = useLocation();
  const navigationType = useNavigationType();
  const defaultYear =
    journeyData.reduce(
      (maxY, item) => Math.max(maxY, Number(item.year) || 0),
      0,
    ) || new Date().getFullYear();
  const [savedJourneyState] = useState(() =>
    readPageState("journey", {
      search: "",
      activeFilter: "All",
      activeYear: defaultYear,
      showCategoryFilters: true,
      expandedIds: [],
    }),
  );
  const [search, setSearch] = useState(() => savedJourneyState.search || "");
  const [activeFilter, setActiveFilter] = useState(
    () => savedJourneyState.activeFilter || "All",
  );
  const [activeYear, setActiveYear] = useState(() => {
    const savedYear = Number(savedJourneyState.activeYear);
    return Number.isFinite(savedYear) && savedYear > 0 ? savedYear : defaultYear;
  });
  const [selectedDetailId, setSelectedDetailId] = useState(null);
  const [showCategoryFilters, setShowCategoryFilters] = useState(() =>
    typeof savedJourneyState.showCategoryFilters === "boolean"
      ? savedJourneyState.showCategoryFilters
      : true,
  );
  const [expandedIds, setExpandedIds] = useState(() =>
    Array.isArray(savedJourneyState.expandedIds)
      ? savedJourneyState.expandedIds
      : [],
  );
  const expandedIdSet = useMemo(() => new Set(expandedIds), [expandedIds]);
  const [lightboxState, setLightboxState] = useState(null); // { images, index, title }
  const isScrollingLocked = useRef(false);

  const handleToggleRowPhotos = useCallback((eventId, shouldExpand) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (shouldExpand) {
        next.add(eventId);
      } else {
        next.delete(eventId);
      }
      return Array.from(next);
    });
  }, []);

  useEffect(() => {
    writePageState("journey", {
      search,
      activeFilter,
      activeYear,
      showCategoryFilters,
      expandedIds,
    });
  }, [activeFilter, activeYear, expandedIds, search, showCategoryFilters]);

  const selectedDetailEvent = useMemo(
    () => journeyData.find((item) => item.id === selectedDetailId) || null,
    [journeyData, selectedDetailId],
  );

  // Support URL hash or ?selected=id from Home page Journey links
  useEffect(() => {
    const hashId = location.hash ? location.hash.replace("#", "") : null;
    const searchParams = new URLSearchParams(location.search);
    const selectedParam = searchParams.get("selected") || searchParams.get("id");
    const targetId = hashId || selectedParam;

    if (
      !targetId ||
      (navigationType === "POP" &&
        hasSavedScrollPosition(
          location.key,
          getRouteKey({
            pathname: location.pathname,
            search: location.search,
          }),
        ))
    ) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setActiveFilter("All");
      setSearch("");
      setSelectedDetailId(targetId);

      setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 80);
    }, 220);

    return () => clearTimeout(timer);
  }, [
    location.hash,
    location.key,
    location.pathname,
    location.search,
    navigationType,
  ]);

  const filteredData = useMemo(() => {
    const keyword = search.trim();
    const indexMap = new Map(journeyData.map((item, idx) => [item, idx]));

    return journeyData
      .filter((event) => {
        const matchesCategory =
          activeFilter === "All" ||
          event.category === activeFilter ||
          (activeFilter === "Education" && event.category === "Academic Programs") ||
          (activeFilter === "Conferences" && event.category === "Hackathons");
        if (!keyword) return matchesCategory;
        const searchable = [
          event.title,
          event.subtitle,
          event.organization,
          event.description,
          event.location,
          event.year,
          event.category,
          event.rankCard?.challenge,
          event.details?.journeyTitle,
          ...(event.details?.skills || []),
          ...(event.details?.technologies || []),
        ]
          .filter(Boolean)
          .join(" ");
        return matchesCategory && fuzzyQueryMatch(searchable, keyword);
      })
      .sort((a, b) => {
        const scoreDiff = getDurationScore(b) - getDurationScore(a);
        if (scoreDiff !== 0) return scoreDiff;
        return (indexMap.get(b) ?? 0) - (indexMap.get(a) ?? 0);
      });
  }, [activeFilter, journeyData, search]);

  const allYears = useMemo(
    () => Array.from(new Set(journeyData.map((e) => e.year))).sort((a, b) => b - a),
    [journeyData],
  );

  const groupedByYear = useMemo(() => {
    const map = new Map();
    filteredData.forEach((event) => {
      const list = map.get(event.year) || [];
      list.push(event);
      map.set(event.year, list);
    });
    return allYears
      .filter((y) => map.has(y))
      .map((year) => ({ year, items: map.get(year) }));
  }, [filteredData, allYears]);

  const scrollToYear = useCallback((year) => {
    const el = document.getElementById(`year-${year}`);
    if (!el) return;
    const header = document.querySelector("header") || document.querySelector("nav");
    const headerH = header ? header.getBoundingClientRect().height : 80;
    const top = el.getBoundingClientRect().top + window.scrollY - headerH - 24;
    window.scrollTo({ top, behavior: "smooth" });
  }, []);

  const handleYearClick = useCallback(
    (e, year) => {
      e.preventDefault();
      isScrollingLocked.current = true;
      setActiveYear(year);

      const hasYear = groupedByYear.some((g) => g.year === year);
      if (!hasYear) {
        setActiveFilter("All");
        setTimeout(() => {
          scrollToYear(year);
          setTimeout(() => {
            isScrollingLocked.current = false;
          }, 800);
        }, 80);
      } else {
        scrollToYear(year);
        setTimeout(() => {
          isScrollingLocked.current = false;
        }, 800);
      }
    },
    [groupedByYear, scrollToYear],
  );

  useEffect(() => {
    if (allYears.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isScrollingLocked.current) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const year = parseInt(entry.target.id.replace("year-", ""), 10);
            if (!isNaN(year)) setActiveYear(year);
          }
        });
      },
      { root: null, rootMargin: "-15% 0px -70% 0px", threshold: 0 },
    );

    allYears.forEach((year) => {
      const el = document.getElementById(`year-${year}`);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [allYears, filteredData]);

  const handleOpenLightbox = useCallback((images, index = 0, title = "") => {
    setLightboxState({ images, index, title });
  }, []);

  return (
    <>
      <SeoHead
        title="Professional Journey | Nikhil Agrahari"
        noTitleSuffix
        description="Timeline of Nikhil Agrahari's internships, hackathons, workshops, certifications, open-source contributions, and software engineering milestones."
        pathname="/journey"
        keywords={[
          "Nikhil journey timeline",
          "portfolio timeline",
          "internships certifications hackathons",
          "professional journey",
        ]}
        jsonLd={createBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Journey", path: "/journey" },
        ])}
      />

      <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-20 lg:px-10">
        {/* Editorial Page Header */}
        <header className="pb-8">
          <h1 className="font-serif text-4xl font-normal leading-[1.08] tracking-[0.01em] text-slate-900 sm:text-5xl dark:text-[#eef0f5]">
            Journey
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-[#a3a9b8]">
            Hackathons, internships, certifications, open-source programs, and community workshops across 2024–2027.
          </p>

          {/* Search & Year Controls */}
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                size={15}
                strokeWidth={1.5}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400 dark:text-[#7a8296]"
              />
              <input
                aria-label="Search journey milestones"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-10 w-full rounded-lg border border-black/[0.10] bg-white pl-9 pr-9 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-600 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5] dark:focus:border-emerald-500"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:text-[#7a8296] dark:hover:text-[#eef0f5]"
                >
                  <X size={14} strokeWidth={1.5} />
                </button>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowCategoryFilters(!showCategoryFilters)}
                className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors duration-150 ${
                  showCategoryFilters
                    ? "border-emerald-600/45 bg-emerald-500/[0.08] text-slate-950 dark:border-emerald-500/45 dark:bg-emerald-500/12 dark:text-white"
                    : "border-black/[0.10] bg-white text-slate-600 hover:border-black/[0.20] hover:text-slate-950 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.20] dark:hover:text-[#eef0f5]"
                }`}
              >
                <SlidersHorizontal size={13} strokeWidth={1.5} />
                <span>Filters</span>
                <ChevronDown
                  size={12}
                  className={`transition-transform duration-150 ${
                    showCategoryFilters ? "rotate-180" : ""
                  }`}
                />
              </button>

              {allYears.map((year) => {
                const isSelected = activeYear === year;
                return (
                  <button
                    key={year}
                    type="button"
                    onClick={(e) => handleYearClick(e, year)}
                    className={`inline-flex h-10 items-center rounded-lg border px-3 font-mono text-xs tabular-nums transition-colors duration-150 ${
                      isSelected
                        ? "border-emerald-600/45 bg-emerald-500/[0.08] text-emerald-800 dark:border-emerald-500/45 dark:bg-emerald-500/12 dark:text-emerald-300"
                        : "border-black/[0.08] bg-white text-slate-600 hover:border-black/[0.18] hover:text-slate-950 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.18] dark:hover:text-[#eef0f5]"
                    }`}
                  >
                    {year}
                  </button>
                );
              })}
            </div>
          </div>

          {showCategoryFilters ? (
            <div className="mt-3.5 flex flex-wrap items-center gap-1.5 sm:gap-2">
              {filterGroups.map((item) => {
                const isSelected = activeFilter === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setActiveFilter(item)}
                    className={`inline-flex h-8 items-center rounded-lg border px-3 text-xs font-medium transition-colors duration-150 ${
                      isSelected
                        ? "border-emerald-600/45 bg-emerald-500/[0.08] text-slate-950 dark:border-emerald-500/45 dark:bg-emerald-500/12 dark:text-white"
                        : "border-black/[0.08] bg-white text-slate-600 hover:border-black/[0.18] hover:text-slate-950 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.18] dark:hover:text-[#eef0f5]"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          ) : null}
        </header>

        {/* Grouped Yearly Milestones */}
        {groupedByYear.length === 0 ? (
          <div className="border-t border-black/[0.08] py-12 text-center font-mono text-xs text-slate-500 dark:border-white/[0.08] dark:text-[#7a8296]">
            No milestones match your current filter.
          </div>
        ) : (
          <div className="space-y-12">
            {groupedByYear.map(({ year, items }) => (
              <section key={year} id={`year-${year}`} className="scroll-mt-24">
                <div className="mb-6 flex items-center gap-3">
                  <h2 className="font-mono text-xs font-medium tabular-nums text-slate-500 sm:text-sm dark:text-[#8b93a7]">
                    {year}
                  </h2>
                  <span
                    aria-hidden="true"
                    className="h-px flex-1 border-t border-dashed border-black/[0.12] dark:border-white/[0.14]"
                  />
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-slate-500 dark:text-[#8b93a7]">
                    <CalendarDays size={13} strokeWidth={1.5} />
                    <span>
                      {items.length} {items.length === 1 ? "milestone" : "milestones"}
                    </span>
                  </span>
                </div>

                {/* Vertical Dashed Rail Container (matches Image 1 & 2 references) */}
                <div className="relative ml-2 border-l border-dashed border-black/[0.16] pl-6 sm:ml-2.5 sm:pl-8 dark:border-white/[0.16]">
                  {items.map((event, idx) => (
                    <JourneyMilestoneRow
                      key={event.id}
                      event={event}
                      index={idx}
                      isLast={idx === items.length - 1}
                      isExpanded={expandedIdSet.has(event.id)}
                      onToggleExpand={handleToggleRowPhotos}
                      onOpenDetails={setSelectedDetailId}
                      onOpenLightbox={handleOpenLightbox}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedDetailEvent ? (
          <JourneyDetailsModal
            key={selectedDetailEvent.id}
            event={selectedDetailEvent}
            onClose={() => setSelectedDetailId(null)}
          />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {lightboxState ? (
          <GalleryLightbox
            key={`lb-${lightboxState.title}`}
            images={lightboxState.images}
            startIndex={lightboxState.index}
            title={lightboxState.title}
            onClose={() => setLightboxState(null)}
          />
        ) : null}
      </AnimatePresence>
    </>
  );
};

export default JourneyPage;
