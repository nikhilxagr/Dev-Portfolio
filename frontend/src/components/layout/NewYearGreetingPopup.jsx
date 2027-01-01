import { memo, useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { normalizeNewYearSettings } from "@/constants/celebrationConfig";

const MotionDiv = motion.div;
const EASE_OUT = [0.22, 1, 0.36, 1];

const EngravedCompassMark = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className="shrink-0 text-emerald-700 dark:text-emerald-400"
  >
    <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.45" />
    <path
      d="M12 4.5V19.5M4.5 12H19.5"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
    />
    <circle cx="12" cy="12" r="1.75" fill="currentColor" />
  </svg>
);

const NewYearGreetingPopup = ({
  settings,
  isPreview = false,
  onClosePreview,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const { isDark } = useTheme();
  const config = normalizeNewYearSettings(settings);
  const [visible, setVisible] = useState(true);

  const dismiss = useCallback(() => {
    setVisible(false);
  }, []);

  useEffect(() => {
    if (!visible) return undefined;

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, config.durationMs);

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setVisible(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [config.durationMs, visible]);

  return (
    <AnimatePresence
      onExitComplete={() => {
        if (!visible && isPreview) {
          onClosePreview?.();
        }
      }}
    >
      {visible ? (
        <MotionDiv
          key="new-year-greeting-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.12 : 0.28, ease: EASE_OUT }}
          onClick={dismiss}
          role="dialog"
          aria-modal="true"
          aria-label={`${config.headline} ${config.yearLabel}`}
          className="fixed inset-0 z-[1200] flex items-center justify-center bg-slate-950/35 px-4 backdrop-blur-[2px] dark:bg-black/60"
        >
          <MotionDiv
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.985 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -8, scale: 0.985 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.12 : 0.34,
              ease: EASE_OUT,
            }}
            onClick={(event) => event.stopPropagation()}
            className={`relative w-full max-w-[440px] overflow-hidden rounded-2xl border p-7 sm:p-9 ${
              isDark
                ? "border-white/[0.10] bg-[#11141c] text-[#eef0f5] shadow-[0_24px_60px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]"
                : "border-black/[0.10] bg-white text-slate-900 shadow-[0_20px_50px_rgba(15,23,42,0.12)]"
            }`}
          >
            {/* Header row: Engraved emblem + dateline + quiet close */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <EngravedCompassMark />
                <span className="font-mono text-xs text-slate-500 dark:text-[#8b93a7]">
                  {config.eyebrow}
                </span>
              </div>

              <button
                type="button"
                onClick={dismiss}
                aria-label="Close greeting"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/[0.08] bg-[#f8fafc] text-slate-500 transition-colors duration-150 hover:border-black/[0.2] hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 dark:border-white/[0.08] dark:bg-[#0c0e14] dark:text-[#8b93a7] dark:hover:border-white/[0.2] dark:hover:text-[#eef0f5]"
              >
                <X size={14} strokeWidth={1.6} />
              </button>
            </div>

            {/* Expressive Editorial Display Type */}
            <div className="mt-6">
              <h2 className="font-celebration text-[40px] font-medium italic leading-[1.02] tracking-[-0.015em] text-slate-950 sm:text-[48px] dark:text-[#eef0f5]">
                {config.headline}
              </h2>

              <div className="mt-3 flex items-center gap-3.5">
                <span
                  aria-hidden="true"
                  className="h-[1.5px] w-10 bg-emerald-600/75 dark:bg-emerald-400/75"
                />
                <span className="font-celebration text-[52px] font-semibold italic leading-none tracking-[-0.02em] text-emerald-700 tabular-nums sm:text-[60px] dark:text-emerald-400">
                  {config.yearLabel}
                </span>
              </div>
            </div>

            {/* Calm Message */}
            <p className="mt-5 text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8]">
              {config.message}
            </p>

            {/* Footer Signature */}
            <div className="mt-6 flex items-center justify-between gap-3 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
              <span className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                — {config.signature}
              </span>
              <span className="font-mono text-[11px] tabular-nums text-slate-400 dark:text-[#666d80]">
                {(config.durationMs / 1000).toFixed(1)}s
              </span>
            </div>

            {/* Smooth hairline timer along bottom edge */}
            <MotionDiv
              aria-hidden="true"
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{
                duration: config.durationMs / 1000,
                ease: "linear",
              }}
              style={{ transformOrigin: "left center" }}
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-emerald-600/75 dark:bg-emerald-400/75"
            />
          </MotionDiv>
        </MotionDiv>
      ) : null}
    </AnimatePresence>
  );
};

export default memo(NewYearGreetingPopup);
