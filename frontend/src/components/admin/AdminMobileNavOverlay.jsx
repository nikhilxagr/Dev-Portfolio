import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { ArrowUpRight, LogOut } from "lucide-react";
import {
  CURVED_EASE_OUT as EASE_OUT,
  CURVED_EASE_RETURN as EASE_RETURN,
  buildCurtainGeometry,
  buildCurvedTrackPath,
  computeTrackNodeFractions,
} from "@/utils/curvedOverlayMath";

const MotionDiv = motion.div;
const MotionPath = motion.path;
const MotionCircle = motion.circle;

const AdminMobileNavOverlay = ({
  open,
  onClose,
  isDark,
  navItems = [],
  activePanel,
  onSelectPanel,
  onLogout,
  adminEmail,
  dbConnected,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const viewportRef = useRef(null);
  const stageRef = useRef(null);
  const footerRef = useRef(null);
  const itemRefs = useRef([]);
  const trackPathRef = useRef(null);

  const openControlsRef = useRef([]);
  const closeControlsRef = useRef([]);
  const backtrackControlsRef = useRef([]);
  const backtrackTimersRef = useRef([]);
  const backtrackLockRef = useRef(false);

  const [prevOpen, setPrevOpen] = useState(open);
  const [rendered, setRendered] = useState(open);
  const [phase, setPhase] = useState(open ? "open" : "idle");
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [bounds, setBounds] = useState({ w: 390, h: 780 });
  const [metrics, setMetrics] = useState({
    width: 340,
    turnY: 500,
    nodes: [],
  });

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setRendered(true);
      setPhase("open");
      setSelectedIdx(null);
    } else if (rendered && phase !== "backtrack") {
      setPhase("closing");
    }
  }

  const curtainMv = useMotionValue(open ? 1 : 0);
  const sagDirMv = useMotionValue(1);
  const railLengthMv = useMotionValue(open ? 1 : 0);
  const tracerOffsetMv = useMotionValue(0.07);
  const tracerOpacityMv = useMotionValue(0);

  const panelClipPath = useTransform([curtainMv, sagDirMv], ([v, dir]) =>
    buildCurtainGeometry(v, bounds.w, bounds.h, dir).clip,
  );
  const curtainArcPath = useTransform([curtainMv, sagDirMv], ([v, dir]) =>
    buildCurtainGeometry(v, bounds.w, bounds.h, dir).arc,
  );
  const curtainArcOpacity = useTransform(curtainMv, [0, 0.04, 0.94, 1], [0, 0.95, 0.95, 0]);

  const stopOpenAnimations = useCallback(() => {
    openControlsRef.current.forEach((ctrl) => ctrl?.stop?.());
    openControlsRef.current = [];
  }, []);

  const stopCloseAnimations = useCallback(() => {
    closeControlsRef.current.forEach((ctrl) => ctrl?.stop?.());
    closeControlsRef.current = [];
  }, []);

  const stopBacktrackAnimations = useCallback(() => {
    backtrackTimersRef.current.forEach((id) => window.clearTimeout(id));
    backtrackTimersRef.current = [];
    backtrackControlsRef.current.forEach((ctrl) => ctrl?.stop?.());
    backtrackControlsRef.current = [];
    backtrackLockRef.current = false;
  }, []);

  useEffect(() => {
    return () => {
      stopOpenAnimations();
      stopCloseAnimations();
      stopBacktrackAnimations();
    };
  }, [stopOpenAnimations, stopCloseAnimations, stopBacktrackAnimations]);

  const railX = 24;
  const endX = Math.max(railX + 80, metrics.width - 14);
  const turnY = metrics.turnY;
  const navCount = navItems.length;

  const measureGeometry = useCallback(() => {
    const vp = viewportRef.current;
    if (vp) {
      const vpRect = vp.getBoundingClientRect();
      if (vpRect.width > 0 && vpRect.height > 0) {
        setBounds((prev) =>
          Math.abs(prev.w - vpRect.width) < 1 && Math.abs(prev.h - vpRect.height) < 1
            ? prev
            : { w: vpRect.width, h: vpRect.height },
        );
      }
    }

    const stage = stageRef.current;
    const footer = footerRef.current;
    if (!stage || !footer) return;

    const stageRect = stage.getBoundingClientRect();
    const footerRect = footer.getBoundingClientRect();
    if (stageRect.width <= 0 || stageRect.height <= 0) return;

    itemRefs.current.length = navCount;
    const nodes = Array.from({ length: navCount }, (_, idx) => {
      const el = itemRefs.current[idx];
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const y = rect.top - stageRect.top + rect.height / 2;
      const x = Number((railX + Math.sin(idx * 1.05) * 6.5).toFixed(1));
      return { x, y, fraction: (idx + 1) / (navCount + 2) };
    }).filter(Boolean);

    const nextTurnY = Math.max(240, footerRect.top - stageRect.top - 16);

    setMetrics((prev) => {
      const sameLength = prev.nodes.length === nodes.length;
      const sameNodes =
        sameLength &&
        prev.nodes.every(
          (n, i) => Math.abs(n.y - nodes[i].y) < 0.5 && Math.abs(n.x - nodes[i].x) < 0.5,
        );
      if (
        Math.abs(prev.width - stageRect.width) < 0.5 &&
        Math.abs(prev.turnY - nextTurnY) < 0.5 &&
        sameNodes
      ) {
        return prev;
      }
      return { width: stageRect.width, turnY: nextTurnY, nodes };
    });
  }, [navCount]);

  const trackPath = useMemo(
    () => buildCurvedTrackPath({ railX, endX, turnY, nodes: metrics.nodes }),
    [metrics.nodes, railX, endX, turnY],
  );

  const computeNodeFractions = useCallback(
    () => computeTrackNodeFractions(trackPathRef.current, metrics.nodes),
    [metrics.nodes],
  );

  useLayoutEffect(() => {
    if (!rendered) return undefined;

    measureGeometry();
    const rafId = window.requestAnimationFrame(measureGeometry);
    const stage = stageRef.current;
    let observer = null;
    if (stage && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(measureGeometry);
      observer.observe(stage);
    }
    window.addEventListener("resize", measureGeometry);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
      window.removeEventListener("resize", measureGeometry);
    };
  }, [rendered, navItems.length, measureGeometry]);

  // Smooth curtain & rail opening sequence
  useEffect(() => {
    if (!open || !rendered) return undefined;

    stopCloseAnimations();
    stopBacktrackAnimations();
    stopOpenAnimations();
    sagDirMv.set(1);

    if (prefersReducedMotion) {
      curtainMv.set(1);
      railLengthMv.set(1);
      tracerOpacityMv.set(0);
      return undefined;
    }

    curtainMv.set(0);
    railLengthMv.set(0);
    tracerOffsetMv.set(0.07);
    tracerOpacityMv.set(0);

    const curtainAnim = animate(curtainMv, 1, {
      duration: 0.62,
      ease: EASE_OUT,
    });
    const railAnim = animate(railLengthMv, 1, {
      duration: 1.0,
      delay: 0.08,
      ease: EASE_OUT,
    });
    const tracerMove = animate(tracerOffsetMv, -1, {
      duration: 1.14,
      delay: 0.08,
      ease: EASE_OUT,
    });
    const tracerFade = animate(tracerOpacityMv, [0, 0.95, 1, 1, 0], {
      duration: 1.14,
      delay: 0.08,
      times: [0, 0.06, 0.2, 0.86, 1],
      ease: "linear",
    });

    openControlsRef.current = [curtainAnim, railAnim, tracerMove, tracerFade];

    return () => {
      stopOpenAnimations();
    };
  }, [
    open,
    rendered,
    prefersReducedMotion,
    stopOpenAnimations,
    stopCloseAnimations,
    stopBacktrackAnimations,
    curtainMv,
    sagDirMv,
    railLengthMv,
    tracerOffsetMv,
    tracerOpacityMv,
  ]);

  // Close when hamburger X / Esc dismisses drawer
  useEffect(() => {
    if (open || !rendered || backtrackLockRef.current) return undefined;

    stopOpenAnimations();
    stopCloseAnimations();
    sagDirMv.set(-1);

    const finishClose = () => {
      setRendered(false);
      setPhase("idle");
    };

    if (prefersReducedMotion) {
      curtainMv.set(0);
      const timerId = window.setTimeout(finishClose, 0);
      return () => window.clearTimeout(timerId);
    }

    const currRail = Math.max(0.05, railLengthMv.get());
    tracerOffsetMv.set(-currRail + 0.03);
    tracerOpacityMv.set(1);

    const tracerBack = animate(tracerOffsetMv, 0.09, {
      duration: 0.42,
      ease: EASE_RETURN,
    });
    const tracerFade = animate(tracerOpacityMv, [1, 1, 0], {
      duration: 0.44,
      times: [0, 0.78, 1],
      ease: "linear",
    });
    const railBack = animate(railLengthMv, 0, {
      duration: 0.44,
      delay: 0.02,
      ease: EASE_RETURN,
    });
    const curtainClose = animate(curtainMv, 0, {
      duration: 0.52,
      delay: 0.14,
      ease: EASE_OUT,
      onComplete: finishClose,
    });

    closeControlsRef.current = [tracerBack, tracerFade, railBack, curtainClose];

    return () => {
      stopCloseAnimations();
    };
  }, [
    open,
    rendered,
    prefersReducedMotion,
    stopOpenAnimations,
    stopCloseAnimations,
    curtainMv,
    sagDirMv,
    railLengthMv,
    tracerOffsetMv,
    tracerOpacityMv,
  ]);

  const handleSelectItem = (item, idx) => {
    if (backtrackLockRef.current) return;
    backtrackLockRef.current = true;

    onSelectPanel?.(item.id);

    if (prefersReducedMotion) {
      backtrackLockRef.current = false;
      onClose?.();
      setRendered(false);
      setPhase("idle");
      return;
    }

    stopOpenAnimations();
    stopCloseAnimations();
    setPhase("backtrack");
    setSelectedIdx(idx);

    const fracs = computeNodeFractions();
    const fallbackFrac = (idx + 1) / (navItems.length + 2);
    const pointFrac = Math.min(0.92, Math.max(0.06, fracs[idx] ?? fallbackFrac));

    railLengthMv.set(pointFrac);
    tracerOffsetMv.set(-pointFrac + 0.04);
    tracerOpacityMv.set(1);

    const tracerReturn = animate(tracerOffsetMv, 0.09, {
      duration: 0.44,
      delay: 0.04,
      ease: EASE_RETURN,
    });
    const tracerFade = animate(tracerOpacityMv, [1, 1, 0], {
      duration: 0.46,
      delay: 0.04,
      times: [0, 0.82, 1],
      ease: "linear",
    });
    const railRetract = animate(railLengthMv, 0, {
      duration: 0.46,
      delay: 0.06,
      ease: EASE_RETURN,
    });

    const finishBacktrack = () => {
      backtrackTimersRef.current.forEach((id) => window.clearTimeout(id));
      backtrackTimersRef.current = [];
      backtrackControlsRef.current = [];
      backtrackLockRef.current = false;
      setRendered(false);
      setPhase("idle");
      setSelectedIdx(null);
    };

    backtrackControlsRef.current = [tracerReturn, tracerFade, railRetract];

    const liftTimer = window.setTimeout(() => {
      sagDirMv.set(-1);
      onClose?.();
      const curtainLift = animate(curtainMv, 0, {
        duration: 0.52,
        ease: EASE_OUT,
        onComplete: finishBacktrack,
      });
      backtrackControlsRef.current.push(curtainLift);
    }, 300);

    const safetyTimer = window.setTimeout(finishBacktrack, 1020);
    backtrackTimersRef.current = [liftTimer, safetyTimer];
  };

  if (typeof document === "undefined" || !rendered) return null;

  const isRetracting = phase === "backtrack" || phase === "closing";

  return createPortal(
    <div
      ref={viewportRef}
      className="fixed inset-x-0 bottom-0 top-[57px] z-[9990] xl:hidden"
    >
      <MotionDiv
        style={prefersReducedMotion ? undefined : { clipPath: panelClipPath }}
        className={clsx(
          "relative flex h-full w-full flex-col overflow-hidden will-change-[clip-path]",
          isDark ? "bg-[#090a0f] text-[#eef0f5]" : "bg-[#f5f7fa] text-slate-900",
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Admin workspace navigation"
      >
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div
            ref={stageRef}
            className="relative mx-auto flex min-h-full w-full max-w-md flex-col justify-between px-4 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
          >
            {/* Wavy SVG Guide Track & Interactive Node Dots */}
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              aria-hidden="true"
            >
              <MotionPath
                ref={trackPathRef}
                d={trackPath}
                pathLength={1}
                fill="none"
                stroke={isDark ? "rgba(255,255,255,0.32)" : "rgba(15,23,42,0.26)"}
                strokeWidth={1.35}
                strokeDasharray="4 5"
                style={{ pathLength: railLengthMv }}
              />
              <MotionPath
                d={trackPath}
                pathLength={1}
                fill="none"
                stroke={isDark ? "#ffffff" : "#047857"}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeDasharray="0.09 1"
                style={{
                  strokeDashoffset: tracerOffsetMv,
                  opacity: tracerOpacityMv,
                }}
              />
              {metrics.nodes.map((node, idx) => {
                const item = navItems[idx];
                const isRouteActive = Boolean(item && activePanel === item.id);
                const isSelectedTarget = selectedIdx === idx;
                const isHighlighted = selectedIdx !== null ? isSelectedTarget : isRouteActive;
                const hideLowerDuringBacktrack =
                  phase === "backtrack" && selectedIdx !== null && idx > selectedIdx;
                const fadeAboveDuringBacktrack =
                  phase === "backtrack" && selectedIdx !== null && idx <= selectedIdx;
                const climbOrder = selectedIdx !== null ? Math.max(0, selectedIdx - idx) : 0;

                return (
                  <MotionCircle
                    key={item?.id || idx}
                    cx={node.x}
                    cy={node.y}
                    r={isHighlighted ? 4.5 : 3.5}
                    fill={
                      isHighlighted
                        ? isDark
                          ? "#34d399"
                          : "#059669"
                        : isDark
                          ? "#090a0f"
                          : "#f5f7fa"
                    }
                    stroke={
                      isHighlighted
                        ? isDark
                          ? "#34d399"
                          : "#059669"
                        : isDark
                          ? "rgba(255,255,255,0.48)"
                          : "rgba(15,23,42,0.42)"
                    }
                    strokeWidth={1.4}
                    initial={prefersReducedMotion ? false : { scale: 0, opacity: 0 }}
                    animate={
                      hideLowerDuringBacktrack || phase === "closing"
                        ? { scale: 0.4, opacity: 0 }
                        : fadeAboveDuringBacktrack
                          ? {
                              scale: isSelectedTarget ? [1, 1.35, 0.5] : 0.45,
                              opacity: [1, 1, 0],
                            }
                          : { scale: 1, opacity: 1 }
                    }
                    transition={
                      hideLowerDuringBacktrack || phase === "closing"
                        ? { duration: 0.14, ease: "easeOut" }
                        : fadeAboveDuringBacktrack
                          ? {
                              duration: 0.24,
                              delay: 0.05 + climbOrder * 0.036,
                              ease: EASE_RETURN,
                            }
                          : {
                              duration: 0.26,
                              delay: 0.12 + idx * 0.038,
                              ease: EASE_OUT,
                            }
                    }
                  />
                );
              })}
            </svg>

            {/* Large Editorial Serif Navigation Rows */}
            <nav
              aria-label="Admin mobile navigation links"
              className="relative z-10 flex flex-col gap-0.5 pl-11 pr-2"
            >
              {navItems.map((item, idx) => {
                const isRouteActive = activePanel === item.id;
                const isSelectedTarget = selectedIdx === idx;
                const isActiveVisual =
                  selectedIdx !== null ? isSelectedTarget : isRouteActive;

                return (
                  <MotionDiv
                    key={item.id}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={
                      phase === "closing"
                        ? { opacity: 0, y: -6 }
                        : { opacity: 1, y: 0 }
                    }
                    transition={{
                      duration: phase === "closing" ? 0.15 : 0.36,
                      delay: phase === "closing" ? 0 : 0.08 + idx * 0.036,
                      ease: EASE_OUT,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectItem(item, idx)}
                      className={clsx(
                        "flex w-full items-center justify-between gap-3 py-2 text-left outline-none transition-colors duration-150 active:scale-[0.985] focus-visible:underline focus-visible:decoration-emerald-500/60 focus-visible:underline-offset-4 sm:py-2.5",
                        isActiveVisual
                          ? isDark
                            ? "text-white"
                            : "text-slate-950"
                          : isDark
                            ? "text-slate-300/85 hover:text-white"
                            : "text-slate-700 hover:text-slate-950",
                      )}
                    >
                      <span className="flex items-baseline gap-2.5">
                        <span
                          className={clsx(
                            "font-serif text-[25px] leading-[1.14] tracking-[-0.01em] sm:text-[28px]",
                            isActiveVisual &&
                              "border-b border-dashed border-emerald-500/70 pb-0.5 dark:border-emerald-400/70",
                          )}
                        >
                          {item.label}
                        </span>
                        {isActiveVisual ? (
                          <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                            Active
                          </span>
                        ) : null}
                      </span>

                      {item.badge !== null && item.badge !== undefined ? (
                        <span
                          className={clsx(
                            "rounded-md px-2 py-0.5 font-mono text-xs tabular-nums",
                            item.id === "messages" && item.badge > 0
                              ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                              : isDark
                                ? "bg-white/[0.06] text-[#a3a9b8]"
                                : "bg-black/[0.05] text-slate-600",
                          )}
                        >
                          {item.badge}
                        </span>
                      ) : null}
                    </button>
                  </MotionDiv>
                );
              })}
            </nav>

            {/* Bottom Split Actions + Admin Session Status */}
            <MotionDiv
              ref={footerRef}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={
                isRetracting ? { opacity: 0, y: 8 } : { opacity: 1, y: 0 }
              }
              transition={{
                duration: isRetracting ? 0.16 : 0.4,
                delay: isRetracting ? 0 : 0.36,
                ease: EASE_OUT,
              }}
              className="relative z-10 mt-6 space-y-3 pl-2"
            >
              <div
                className={clsx(
                  "flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs",
                  isDark
                    ? "border-white/[0.10] bg-[#11141c]"
                    : "border-black/[0.08] bg-white",
                )}
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-900 dark:text-[#eef0f5]">
                    {adminEmail || "Admin Session"}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-slate-500 dark:text-[#8b93a7]">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        dbConnected ? "bg-emerald-500" : "bg-amber-500"
                      }`}
                    />
                    {dbConnected ? "Database Connected" : "Fallback Mode"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <a
                  href="/"
                  target="_blank"
                  rel="noreferrer"
                  onClick={onClose}
                  className={clsx(
                    "group btn-craft inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border-0 text-sm font-medium",
                    isDark
                      ? "bg-[#eef0f5] text-[#090a0f] hover:bg-white"
                      : "bg-slate-900 text-white hover:bg-slate-800",
                  )}
                >
                  <span>View Site</span>
                  <ArrowUpRight size={15} strokeWidth={1.6} className="btn-icon-ext" />
                </a>

                <button
                  type="button"
                  onClick={() => {
                    onClose?.();
                    onLogout?.();
                  }}
                  className="btn-craft inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 text-sm font-medium text-rose-600 hover:bg-rose-500/20 dark:text-rose-400"
                >
                  <LogOut size={15} strokeWidth={1.5} />
                  <span>Logout</span>
                </button>
              </div>
            </MotionDiv>
          </div>
        </div>
      </MotionDiv>

      {/* Curved Dashed Leading Edge synchronized to curtain motion */}
      {!prefersReducedMotion ? (
        <svg
          className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <MotionPath
            d={curtainArcPath}
            fill="none"
            stroke={isDark ? "rgba(52, 211, 153, 0.58)" : "rgba(5, 150, 105, 0.48)"}
            strokeWidth={1.5}
            strokeDasharray="6 6"
            strokeLinecap="round"
            style={{ opacity: curtainArcOpacity }}
          />
        </svg>
      ) : null}
    </div>,
    document.body,
  );
};

export default AdminMobileNavOverlay;
