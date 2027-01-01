import { memo, useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { normalizeNewYearSettings } from "@/constants/celebrationConfig";

const MotionDiv = motion.div;
const EASE_OUT = [0.22, 1, 0.36, 1];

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
        <div
          className="pointer-events-none fixed inset-x-0 top-[60px] z-[1100] flex justify-center px-4 sm:top-[66px]"
          role="status"
          aria-live="polite"
        >
          <MotionDiv
            key="new-year-greeting-pill"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -8, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -6, scale: 0.97 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.12 : 0.24,
              ease: EASE_OUT,
            }}
            className={`pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-full border pl-2.5 pr-1.5 backdrop-blur-md sm:h-8 sm:gap-2 sm:pl-3.5 sm:pr-2 ${
              isDark
                ? "border-white/[0.12] bg-[#11141c]/95 text-[#eef0f5] shadow-[0_6px_18px_rgba(0,0,0,0.4)]"
                : "border-black/[0.10] bg-white/95 text-slate-900 shadow-[0_6px_18px_rgba(15,23,42,0.08)]"
            }`}
          >
            <span aria-hidden="true" className="text-xs leading-none sm:text-[13px]">
              🎉
            </span>

            <p className="font-serif text-[15px] font-normal italic leading-none tracking-[0.01em] whitespace-nowrap sm:text-[17px]">
              {config.headline}{" "}
              <span className="not-italic text-emerald-700 tabular-nums dark:text-emerald-400">
                {config.yearLabel}
              </span>
            </p>

            <span aria-hidden="true" className="text-xs leading-none sm:text-[13px]">
              ✨
            </span>

            <button
              type="button"
              onClick={dismiss}
              aria-label="Dismiss greeting"
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors duration-150 hover:bg-black/[0.06] hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 dark:text-[#7a8296] dark:hover:bg-white/[0.08] dark:hover:text-[#eef0f5]"
            >
              <X size={11} strokeWidth={1.6} />
            </button>
          </MotionDiv>
        </div>
      ) : null}
    </AnimatePresence>
  );
};

export default memo(NewYearGreetingPopup);
