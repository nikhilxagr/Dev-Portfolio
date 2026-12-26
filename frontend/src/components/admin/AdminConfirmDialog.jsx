import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, X } from "lucide-react";
import { acquireScrollLock, releaseScrollLock } from "@/utils/scrollLock";

const MotionDiv = motion.div;
const EASE = [0.22, 1, 0.36, 1];

const AdminConfirmDialog = ({
  open,
  title = "Confirm action",
  message = "Are you sure you want to continue?",
  confirmLabel = "Confirm",
  submitting = false,
  onConfirm,
  onCancel,
}) => {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return undefined;
    acquireScrollLock();

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !submitting) {
        onCancel?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      releaseScrollLock();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onCancel, open, submitting]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="admin-confirm-title"
          aria-describedby="admin-confirm-message"
          className="fixed inset-0 z-[9995] flex items-center justify-center p-4"
        >
          <MotionDiv
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: EASE }}
            onClick={() => !submitting && onCancel?.()}
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
          />

          <MotionDiv
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 10, scale: 0.985 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 6, scale: 0.985 }
            }
            transition={{ duration: 0.18, ease: EASE }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-black/[0.1] bg-white p-5 shadow-2xl sm:p-6 dark:border-white/[0.1] dark:bg-[#11141c]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400">
                  <AlertTriangle size={17} strokeWidth={1.6} />
                </span>
                <div>
                  <h3
                    id="admin-confirm-title"
                    className="font-serif text-xl font-normal tracking-[0.01em] text-slate-900 dark:text-[#eef0f5]"
                  >
                    {title}
                  </h3>
                  <p
                    id="admin-confirm-message"
                    className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8]"
                  >
                    {message}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={onCancel}
                aria-label="Close confirmation dialog"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-black/[0.04] hover:text-slate-900 disabled:opacity-50 dark:text-[#7a8296] dark:hover:bg-white/[0.06] dark:hover:text-[#eef0f5]"
              >
                <X size={15} strokeWidth={1.6} />
              </button>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={onCancel}
                className="btn-craft rounded-lg border border-black/[0.1] bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-white/[0.1] dark:bg-[#1a1e28] dark:text-[#d1d5df] dark:hover:bg-[#222734]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={onConfirm}
                className="btn-craft rounded-lg border border-rose-600/30 bg-rose-600 px-4 py-2 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-60 dark:border-rose-500/40 dark:bg-rose-500 dark:text-slate-950 dark:hover:bg-rose-400"
              >
                {submitting ? "Working..." : confirmLabel}
              </button>
            </div>
          </MotionDiv>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
};

export default AdminConfirmDialog;
