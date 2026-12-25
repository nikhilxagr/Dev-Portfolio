import clsx from "clsx";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useTheme } from "@/context/ThemeContext";

const MotionSpan = motion.span;
const ORBITAL_EASE = [0.22, 1, 0.36, 1];

const ThemeToggleButton = ({
  size = 16,
  className = "",
  ariaLabel = "Toggle theme",
}) => {
  const { isDark, toggleTheme } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const hasViewTransition =
    typeof document !== "undefined" && typeof document.startViewTransition === "function";

  // Dark -> Light expands a sunrise circle from bottom-left toward the top-right toggle (~0.55s–0.75s to reach button)
  const enterDelay = prefersReducedMotion ? 0 : isDark ? 0.08 : hasViewTransition ? 0.48 : 0.06;
  const enterDuration = prefersReducedMotion ? 0 : isDark ? 0.92 : 0.88;

  return (
    <button
      type="button"
      data-theme-toggle-btn="true"
      onClick={toggleTheme}
      aria-label={ariaLabel}
      aria-pressed={!isDark}
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      className={clsx("group theme-toggle-btn relative overflow-hidden", className)}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {isDark ? (
          <MotionSpan
            key="sun-icon"
            data-theme-toggle-icon="true"
            initial={
              prefersReducedMotion
                ? false
                : { x: -24, y: 12, scale: 0.72, rotate: -55, opacity: 0 }
            }
            animate={
              prefersReducedMotion
                ? { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 }
                : {
                    x: [-24, -10, 0],
                    y: [12, -3.5, 0],
                    scale: [0.72, 1.04, 1],
                    rotate: [-55, -14, 0],
                    opacity: [0, 1, 1],
                  }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : {
                    x: -20,
                    y: 12,
                    scale: 0.72,
                    rotate: -40,
                    opacity: 0,
                    transition: { duration: 0.45, ease: ORBITAL_EASE },
                  }
            }
            transition={{
              duration: enterDuration,
              delay: enterDelay,
              ease: ORBITAL_EASE,
              times: [0, 0.56, 1],
            }}
            className="inline-flex items-center justify-center will-change-transform"
          >
            <svg
              width={size}
              height={size}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-[28deg]"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2" />
              <path d="M12 20v2" />
              <path d="m4.93 4.93 1.41 1.41" />
              <path d="m17.66 17.66 1.41 1.41" />
              <path d="M2 12h2" />
              <path d="M20 12h2" />
              <path d="m6.34 17.66-1.41 1.41" />
              <path d="m19.07 4.93-1.41 1.41" />
            </svg>
          </MotionSpan>
        ) : (
          <MotionSpan
            key="moon-icon"
            data-theme-toggle-icon="true"
            initial={
              prefersReducedMotion
                ? false
                : { x: 24, y: 12, scale: 0.72, rotate: 48, opacity: 0 }
            }
            animate={
              prefersReducedMotion
                ? { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 }
                : {
                    x: [24, 10, 0],
                    y: [12, -3.5, 0],
                    scale: [0.72, 1.04, 1],
                    rotate: [48, 12, 0],
                    opacity: [0, 1, 1],
                  }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : {
                    x: 20,
                    y: 12,
                    scale: 0.72,
                    rotate: 35,
                    opacity: 0,
                    transition: { duration: 0.45, ease: ORBITAL_EASE },
                  }
            }
            transition={{
              duration: enterDuration,
              delay: enterDelay,
              ease: ORBITAL_EASE,
              times: [0, 0.56, 1],
            }}
            className="inline-flex items-center justify-center will-change-transform"
          >
            <svg
              width={size}
              height={size}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-rotate-[18deg]"
            >
              <path d="M20.354 15.354A9 9 0 0 1 8.646 3.646 9.003 9.003 0 0 0 12 21a9.003 9.003 0 0 0 8.354-5.646Z" />
            </svg>
          </MotionSpan>
        )}
      </AnimatePresence>
    </button>
  );
};

export default ThemeToggleButton;
