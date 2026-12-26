import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { acquireScrollLock, releaseScrollLock } from "@/utils/scrollLock";

const MotionDiv = motion.div;
const EASE = [0.22, 1, 0.36, 1];

const AdminModalFrame = ({
  open,
  onClose,
  title,
  subtitle,
  icon: Icon,
  maxWidth = "max-w-3xl",
  children,
}) => {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return undefined;
    acquireScrollLock();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      releaseScrollLock();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, open]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-[9990] flex items-center justify-center p-3 sm:p-6"
        >
          <MotionDiv
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.18, ease: EASE }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
          />

          <MotionDiv
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 12, scale: 0.985 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 8, scale: 0.985 }
            }
            transition={{ duration: 0.2, ease: EASE }}
            className={`relative z-10 flex max-h-[90vh] w-full ${maxWidth} flex-col overflow-hidden rounded-2xl border border-black/[0.1] bg-white shadow-2xl dark:border-white/[0.1] dark:bg-[#11141c]`}
          >
            <div className="flex items-start justify-between gap-4 border-b border-black/[0.08] bg-[#f8fafc] px-5 py-4 sm:px-6 dark:border-white/[0.08] dark:bg-[#0c0e14]">
              <div className="flex min-w-0 items-center gap-3">
                {Icon ? (
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/[0.08] bg-white text-emerald-700 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-emerald-400">
                    <Icon size={16} strokeWidth={1.6} />
                  </span>
                ) : null}
                <div className="min-w-0">
                  <h2 className="truncate font-serif text-xl font-normal tracking-[0.01em] text-slate-900 dark:text-[#eef0f5]">
                    {title}
                  </h2>
                  {subtitle ? (
                    <p className="mt-0.5 truncate font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                      {subtitle}
                    </p>
                  ) : null}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-black/[0.08] bg-white text-slate-600 transition-colors hover:text-slate-950 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:text-[#eef0f5]"
              >
                <X size={15} strokeWidth={1.6} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
              {children}
            </div>
          </MotionDiv>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
};

export default AdminModalFrame;
