import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

const MotionDiv = motion.div;
const MotionSpan = motion.span;

const DOCK_PLACEHOLDERS = [
  'Ask anything about Nikhil...',
  'Ask about WhatsApp Clone or VISTAGRAM...',
  'Ask about Kanoon-Mate or Smart LMS...',
  'Ask about TryHackMe Top 1% & AppSec...',
  'Ask about HackerRank #1666 & Hackfest...',
  'Ask about availability & freelance...',
];

export const AskGlyph = ({ className = '' }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={`shrink-0 text-slate-800 transition-colors duration-150 group-hover:text-emerald-600 dark:text-[#eef0f5] dark:group-hover:text-emerald-400 ${className}`}
  >
    {/* Open orbital aperture ring */}
    <path
      d="M14.6 5.25A7.25 7.25 0 1 0 19.2 11.35"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Tapered diagonal vector slash */}
    <path
      d="M4.5 19.2C8.8 14.1 13.6 9.3 19.6 4.4C15.2 10.4 10.4 15.2 4.5 19.2Z"
      fill="currentColor"
    />
  </svg>
);

const AIFloatingButton = ({ isOpen, onClick }) => {
  const { isDark } = useTheme();
  const [draft, setDraft] = useState('');
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);
  const hasDraft = Boolean(draft.trim());

  useEffect(() => {
    if (isOpen || draft.length > 0) return undefined;
    const timer = window.setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % DOCK_PLACEHOLDERS.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [isOpen, draft]);

  const prewarmWidget = () => {
    import('./NikhilAIWidget');
  };

  useEffect(() => {
    let idleId = null;
    let timerId = null;
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(prewarmWidget, { timeout: 3200 });
    } else {
      timerId = window.setTimeout(prewarmWidget, 2800);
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

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) {
      inputRef.current?.focus();
      return;
    }
    setDraft('');
    onClick?.(cleaned);
  };

  return (
    <AnimatePresence>
      {!isOpen && (
        <MotionDiv
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-x-0 bottom-4 z-[998] flex justify-center px-4 sm:bottom-6"
        >
          <div
            onMouseEnter={prewarmWidget}
            onFocus={prewarmWidget}
            className={`pointer-events-auto relative w-full max-w-[420px] sm:max-w-[460px] overflow-hidden rounded-full p-[1px] transition-colors duration-150 ${
              isDark
                ? 'bg-[#161a24] shadow-[0_14px_36px_rgba(0,0,0,0.65)]'
                : 'bg-black/[0.08] shadow-[0_10px_28px_rgba(15,23,42,0.12)]'
            }`}
          >
            {/* Slow, low-opacity black & emerald perimeter light trace */}
            <div aria-hidden="true" className="ask-dock-ring pointer-events-none" />

            <form
              onSubmit={handleSubmit}
              className={`group relative flex h-11 w-full items-center gap-2.5 rounded-full pl-3.5 pr-1.5 transition-colors duration-150 sm:h-12 ${
                isDark ? 'bg-[#090a0f]' : 'bg-white'
              }`}
            >
              <button
                type="button"
                onClick={() => onClick?.('')}
                aria-label="Open Nikhil AI assistant"
                title="Open Nikhil AI"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-transform duration-150 active:scale-95"
              >
                <AskGlyph
                  className={`h-[17px] w-[17px] ${
                    isDark ? 'text-[#eef0f5]' : 'text-slate-800'
                  }`}
                />
              </button>

              <div className="relative flex min-w-0 flex-1 items-center">
                {!draft && (
                  <div className="pointer-events-none absolute inset-0 flex items-center overflow-hidden">
                    <AnimatePresence mode="wait" initial={false}>
                      <MotionSpan
                        key={placeholderIndex}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: isFocused ? 0.6 : 0.9, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                        className={`truncate text-xs sm:text-sm ${
                          isDark ? 'text-[#9aa3b8]' : 'text-slate-500'
                        }`}
                      >
                        {DOCK_PLACEHOLDERS[placeholderIndex]}
                      </MotionSpan>
                    </AnimatePresence>
                  </div>
                )}

                <input
                  ref={inputRef}
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  aria-label="Ask Nikhil AI anything"
                  className={`w-full bg-transparent text-xs outline-none sm:text-sm ${
                    isDark ? 'text-[#eef0f5]' : 'text-slate-900'
                  }`}
                />
              </div>

              <button
                type="submit"
                disabled={!hasDraft}
                aria-label="Send question to Nikhil AI"
                title={hasDraft ? 'Send to Nikhil AI' : 'Type a question to ask Nikhil AI'}
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-[transform,background-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-9 sm:w-9 ${
                  hasDraft
                    ? isDark
                      ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 active:scale-95'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95'
                    : isDark
                    ? 'cursor-not-allowed bg-white/[0.06] text-[#666d80]'
                    : 'cursor-not-allowed bg-slate-200 text-slate-400'
                }`}
              >
                <ArrowUp size={16} strokeWidth={2} />
              </button>
            </form>
          </div>
        </MotionDiv>
      )}
    </AnimatePresence>
  );
};

export default AIFloatingButton;
