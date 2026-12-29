import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/context/ThemeContext';
import { getPageAIContext } from './aiPromptContext';

const MotionButton = motion.button;
const MotionSpan = motion.span;

export const AskGlyph = ({ className = '' }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={`shrink-0 text-slate-800 transition-colors duration-150 group-hover:text-emerald-600 dark:text-[#eef0f5] dark:group-hover:text-emerald-400 ${className}`}
  >
    <path
      d="M14.6 5.25A7.25 7.25 0 1 0 19.2 11.35"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M4.5 19.2C8.8 14.1 13.6 9.3 19.6 4.4C15.2 10.4 10.4 15.2 4.5 19.2Z"
      fill="currentColor"
    />
  </svg>
);

const CircularAskMark = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className="shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
  >
    <path
      d="M18.9 14.4A7.5 7.5 0 1 0 15.4 18.2L19.05 18.55Z"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10.1 9.5a2.1 2.1 0 0 1 3.95.95c0 1.25-1.95 1.55-1.95 2.75"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
    />
    <circle
      cx="12.1"
      cy="15.7"
      r="1.05"
      fill="currentColor"
      className="text-emerald-600 dark:text-emerald-400"
    />
  </svg>
);

const AIFloatingButton = ({ isOpen, onClick }) => {
  const { isDark } = useTheme();
  const { pathname } = useLocation();
  const { pillLabel } = getPageAIContext(pathname);

  const prewarmWidget = () => {
    import('./NikhilAIWidget');
  };

  useEffect(() => {
    let idleId = null;
    let timerId = null;
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(prewarmWidget, { timeout: 1400 });
    } else {
      timerId = window.setTimeout(prewarmWidget, 1000);
    }
    return () => {
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, []);

  return (
    <AnimatePresence>
      {!isOpen && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[998] flex justify-center px-4 sm:bottom-6">
          <MotionButton
            type="button"
            onClick={() => onClick?.('')}
            onMouseEnter={prewarmWidget}
            onPointerDown={prewarmWidget}
            onFocus={prewarmWidget}
            aria-label={pillLabel}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-auto group inline-flex h-10 w-fit items-center gap-2 rounded-full border pl-1.5 pr-4 text-xs font-medium backdrop-blur-md transition-[transform,background-color,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 sm:h-11 sm:gap-2.5 sm:pl-1.5 sm:pr-5 sm:text-sm ${
              isDark
                ? 'border-white/[0.14] bg-[#0e1017]/95 text-[#eef0f5] shadow-[0_8px_24px_rgba(0,0,0,0.55)] hover:border-white/[0.24] hover:bg-[#141722]'
                : 'border-black/[0.12] bg-white/95 text-slate-900 shadow-[0_8px_24px_rgba(15,23,42,0.10)] hover:border-black/[0.22] hover:bg-slate-50'
            }`}
          >
            <span
              aria-hidden="true"
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 sm:h-8 sm:w-8 ${
                isDark
                  ? 'border-white/[0.12] bg-[#161a24] text-[#eef0f5] group-hover:border-emerald-400/40 group-hover:text-emerald-300'
                  : 'border-black/[0.08] bg-slate-100 text-slate-800 group-hover:border-emerald-600/35 group-hover:text-emerald-700'
              }`}
            >
              <CircularAskMark />
            </span>
            <AnimatePresence mode="wait" initial={false}>
              <MotionSpan
                key={pillLabel}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="whitespace-nowrap"
              >
                {pillLabel}
              </MotionSpan>
            </AnimatePresence>
          </MotionButton>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AIFloatingButton;
