import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { ArrowUpRight, LogOut } from "lucide-react";
import { NAV_LINKS, QUICK_CONTACT } from "@/constants/siteData";
import { prefetchRoute } from "@/utils/prefetchRoute";
import UserAvatar from "@/components/ui/UserAvatar";

const MotionDiv = motion.div;
const MotionPath = motion.path;
const MotionCircle = motion.circle;
const EASE_OUT = [0.22, 1, 0.36, 1];
const EASE_RETURN = [0.32, 0, 0.22, 1];

const buildCurtainGeometry = (progress, w, h, sagDir) => {
  const safeW = Math.max(w, 320);
  const safeH = Math.max(h, 520);
  const clamped = Math.min(1, Math.max(0, progress));
  const edgeY = clamped * (safeH + 28);
  const sag = sagDir * 52 * Math.sin(Math.PI * clamped);
  const ctrlY = Math.max(0, edgeY + sag);
  const midX = (safeW * 0.5).toFixed(1);
  const yStr = edgeY.toFixed(1);
  const ctrlStr = ctrlY.toFixed(1);
  const wStr = safeW.toFixed(1);

  return {
    clip: `path('M 0 0 L ${wStr} 0 L ${wStr} ${yStr} Q ${midX} ${ctrlStr} 0 ${yStr} Z')`,
    arc: `M 0 ${yStr} Q ${midX} ${ctrlStr} ${wStr} ${yStr}`,
  };
};

const MobileNavOverlay = ({
  open,
  onClose,
  isDark,
  user,
  logout,
  profile,
  loginHref,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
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
    turnY: 460,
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

    itemRefs.current.length = NAV_LINKS.length;
    const nodes = NAV_LINKS.map((_, idx) => {
      const el = itemRefs.current[idx];
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const y = rect.top - stageRect.top + rect.height / 2;
      const x = Number((railX + Math.sin(idx * 1.05) * 6.5).toFixed(1));
      return { x, y, fraction: (idx + 1) / (NAV_LINKS.length + 2) };
    }).filter(Boolean);

    const nextTurnY = Math.max(220, footerRect.top - stageRect.top - 16);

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
  }, []);

  const trackPath = useMemo(() => {
    const startX = 28;
    const cornerR = 16;
    const endHookY = Math.max(turnY - 10, 48);
    const pts = metrics.nodes;

    if (pts.length === 0) {
      return [
        `M ${startX} 0`,
        `C ${startX} 18, ${railX} 22, ${railX} 42`,
        `L ${railX} ${Math.max(54, turnY - cornerR)}`,
        `Q ${railX} ${turnY}, ${railX + cornerR} ${turnY}`,
        `L ${endX} ${turnY}`,
        `L ${endX} ${endHookY}`,
      ].join(" ");
    }

    const segments = [`M ${startX} 0`];
    const first = pts[0];
    const midY0 = (first.y * 0.45).toFixed(1);
    segments.push(`C ${startX} ${midY0}, ${first.x} ${midY0}, ${first.x} ${first.y.toFixed(1)}`);

    for (let i = 1; i < pts.length; i += 1) {
      const prevPt = pts[i - 1];
      const currPt = pts[i];
      const midY = ((prevPt.y + currPt.y) * 0.5).toFixed(1);
      segments.push(
        `C ${prevPt.x} ${midY}, ${currPt.x} ${midY}, ${currPt.x} ${currPt.y.toFixed(1)}`,
      );
    }

    const lastPt = pts[pts.length - 1];
    const curveEntryY = Math.max(lastPt.y + 24, turnY - cornerR);
    const midEndY = ((lastPt.y + curveEntryY) * 0.5).toFixed(1);
    segments.push(`C ${lastPt.x} ${midEndY}, ${railX} ${midEndY}, ${railX} ${curveEntryY.toFixed(1)}`);
    segments.push(`Q ${railX} ${turnY.toFixed(1)}, ${railX + cornerR} ${turnY.toFixed(1)}`);
    segments.push(`L ${endX.toFixed(1)} ${turnY.toFixed(1)}`);
    segments.push(`L ${endX.toFixed(1)} ${endHookY.toFixed(1)}`);
    return segments.join(" ");
  }, [metrics.nodes, railX, endX, turnY]);

  const computeNodeFractions = useCallback(() => {
    const pathEl = trackPathRef.current;
    const pts = metrics.nodes;
    if (!pathEl || typeof pathEl.getTotalLength !== "function" || pts.length === 0) {
      return [];
    }
    const totalLen = pathEl.getTotalLength();
    if (!totalLen) return pts.map((_, idx) => (idx + 1) / (pts.length + 2));

    const samples = 140;
    const samplePts = [];
    for (let i = 0; i <= samples; i += 1) {
      const frac = i / samples;
      const p = pathEl.getPointAtLength(frac * totalLen);
      samplePts.push({ frac, x: p.x, y: p.y });
    }

    return pts.map((node) => {
      let bestFrac = node.fraction;
      let bestDist = Infinity;
      for (let i = 0; i < samplePts.length; i += 1) {
        const dy = samplePts[i].y - node.y;
        const dx = samplePts[i].x - node.x;
        const d2 = dy * dy + dx * dx * 0.35;
        if (d2 < bestDist) {
          bestDist = d2;
          bestFrac = samplePts[i].frac;
        }
      }
      return bestFrac;
    });
  }, [metrics.nodes]);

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
  }, [rendered, user, measureGeometry]);

  // Forward reveal animation ONLY when menu opens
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
      duration: 0.64,
      ease: EASE_OUT,
    });
    const railAnim = animate(railLengthMv, 1, {
      duration: 1.05,
      delay: 0.08,
      ease: EASE_OUT,
    });
    const tracerMove = animate(tracerOffsetMv, -1, {
      duration: 1.18,
      delay: 0.08,
      ease: EASE_OUT,
    });
    const tracerFade = animate(tracerOpacityMv, [0, 0.95, 1, 1, 0], {
      duration: 1.18,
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

  // Standard close when X / Esc closes drawer (never interrupts page-select backtrack)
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
      duration: 0.54,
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

  const handlePageSelect = (event, item, idx) => {
    event.preventDefault();
    if (backtrackLockRef.current) return;
    backtrackLockRef.current = true;

    // Immediately switch route behind the curtain so target page is ready before reveal
    prefetchRoute(item.to);
    if (location.pathname !== item.to) {
      navigate(item.to);
    }

    if (prefersReducedMotion) {
      backtrackLockRef.current = false;
      onClose();
      setRendered(false);
      setPhase("idle");
      return;
    }

    stopOpenAnimations();
    stopCloseAnimations();
    setPhase("backtrack");
    setSelectedIdx(idx);

    const fracs = computeNodeFractions();
    const fallbackFrac = (idx + 1) / (NAV_LINKS.length + 2);
    const pointFrac = Math.min(0.92, Math.max(0.06, fracs[idx] ?? fallbackFrac));

    // Snap rail endpoint to clicked item dot, then smoothly trace back up to top button
    railLengthMv.set(pointFrac);
    tracerOffsetMv.set(-pointFrac + 0.04);
    tracerOpacityMv.set(1);

    const tracerReturn = animate(tracerOffsetMv, 0.09, {
      duration: 0.46,
      delay: 0.04,
      ease: EASE_RETURN,
    });
    const tracerFade = animate(tracerOpacityMv, [1, 1, 0], {
      duration: 0.48,
      delay: 0.04,
      times: [0, 0.82, 1],
      ease: "linear",
    });
    const railRetract = animate(railLengthMv, 0, {
      duration: 0.48,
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

    // Flip Navbar icon X -> 6-dash & smoothly lift the arched curtain completely off screen
    const liftTimer = window.setTimeout(() => {
      sagDirMv.set(-1);
      onClose();
      const curtainLift = animate(curtainMv, 0, {
        duration: 0.54,
        ease: EASE_OUT,
        onComplete: finishBacktrack,
      });
      backtrackControlsRef.current.push(curtainLift);
    }, 320);

    // Safety guarantee so the menu overlay can never remain stuck even under rapid interruption
    const safetyTimer = window.setTimeout(finishBacktrack, 1050);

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
        aria-label="Mobile navigation"
      >
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div
            ref={stageRef}
            className="relative mx-auto flex min-h-full w-full max-w-md flex-col justify-between px-4 pt-6 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
          >
            {/* Wavy SVG guide track, backtrack packet tracer & interactive node dots */}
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
                const navItem = NAV_LINKS[idx];
                const routeActive =
                  navItem?.to === "/"
                    ? location.pathname === "/"
                    : Boolean(navItem?.to && location.pathname.startsWith(navItem.to));
                const isSelectedTarget = selectedIdx === idx;
                const isHighlighted = selectedIdx !== null ? isSelectedTarget : routeActive;
                const hideLowerDuringBacktrack =
                  phase === "backtrack" && selectedIdx !== null && idx > selectedIdx;
                const fadeAboveDuringBacktrack =
                  phase === "backtrack" && selectedIdx !== null && idx <= selectedIdx;
                const climbOrder = selectedIdx !== null ? Math.max(0, selectedIdx - idx) : 0;

                return (
                  <MotionCircle
                    key={navItem?.label || idx}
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
                              delay: 0.06 + climbOrder * 0.045,
                              ease: EASE_RETURN,
                            }
                          : {
                              duration: 0.28,
                              delay: 0.14 + idx * 0.048,
                              ease: EASE_OUT,
                            }
                    }
                  />
                );
              })}
            </svg>

            {/* Large Editorial Serif Page Links */}
            <nav
              aria-label="Mobile navigation links"
              className="relative z-10 flex flex-col gap-1.5 pl-11 pr-2"
            >
              {NAV_LINKS.map((item, idx) => {
                const routeActive =
                  item.to === "/"
                    ? location.pathname === "/"
                    : location.pathname.startsWith(item.to);
                const isSelectedTarget = selectedIdx === idx;
                const isActiveVisual =
                  selectedIdx !== null ? isSelectedTarget : routeActive;

                return (
                  <MotionDiv
                    key={item.to}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={
                      phase === "closing"
                        ? { opacity: 0, y: -6 }
                        : { opacity: 1, y: 0 }
                    }
                    transition={{
                      duration: phase === "closing" ? 0.16 : 0.4,
                      delay: phase === "closing" ? 0 : 0.1 + idx * 0.048,
                      ease: EASE_OUT,
                    }}
                  >
                    <a
                      href={item.to}
                      onClick={(event) => handlePageSelect(event, item, idx)}
                      onTouchStart={() => prefetchRoute(item.to)}
                      className={clsx(
                        "flex w-full items-center gap-3 py-2.5 sm:py-3 outline-none focus:outline-none focus-visible:underline focus-visible:decoration-emerald-500/60 focus-visible:underline-offset-4 transition-colors duration-150 active:scale-[0.985]",
                        isActiveVisual
                          ? isDark
                            ? "text-white"
                            : "text-slate-950"
                          : isDark
                            ? "text-slate-300/85 hover:text-white"
                            : "text-slate-700 hover:text-slate-950",
                      )}
                    >
                      <span
                        className={clsx(
                          "font-serif text-[31px] sm:text-[34px] leading-[1.12] tracking-[-0.01em]",
                          isActiveVisual &&
                            "border-b border-dashed border-emerald-500/70 pb-0.5 dark:border-emerald-400/70",
                        )}
                      >
                        {item.label}
                      </span>
                      {isActiveVisual ? (
                        <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                          You are here
                        </span>
                      ) : null}
                    </a>
                  </MotionDiv>
                );
              })}
            </nav>

            {/* Bottom Split Action Bar: Resume ↗ + Sign in */}
            <MotionDiv
              ref={footerRef}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={
                isRetracting ? { opacity: 0, y: 8 } : { opacity: 1, y: 0 }
              }
              transition={{
                duration: isRetracting ? 0.16 : 0.42,
                delay: isRetracting ? 0 : 0.44,
                ease: EASE_OUT,
              }}
              className="relative z-10 mt-8 space-y-3 pl-2"
            >
              {user ? (
                <div
                  className={clsx(
                    "flex items-center justify-between gap-3 rounded-xl border px-3 py-2",
                    isDark
                      ? "border-white/[0.10] bg-[#11141c]"
                      : "border-black/[0.08] bg-white",
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <UserAvatar user={user} className="h-7 w-7 text-xs" />
                    <div className="min-w-0">
                      <p
                        className={clsx(
                          "truncate text-xs font-medium",
                          isDark ? "text-slate-100" : "text-slate-900",
                        )}
                      >
                        {user.name}
                      </p>
                      <p
                        className={clsx(
                          "truncate text-[11px]",
                          isDark ? "text-slate-400" : "text-slate-500",
                        )}
                      >
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/profile"
                    onClick={onClose}
                    className={clsx(
                      "shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                      isDark
                        ? "bg-white/[0.08] text-slate-100 hover:bg-white/[0.14]"
                        : "bg-slate-100 text-slate-900 hover:bg-slate-200",
                    )}
                  >
                    Profile
                  </Link>
                </div>
              ) : null}

              <div className="grid grid-cols-2 gap-3">
                <a
                  href={
                    profile?.resumeFullStack ||
                    QUICK_CONTACT.resumeFullStack ||
                    "/images/resume/Nikhil_Agrahari_Resume.pdf"
                  }
                  target="_blank"
                  rel="noreferrer"
                  onClick={onClose}
                  className={clsx(
                    "group btn-craft inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border-0 text-sm font-medium",
                    isDark
                      ? "bg-[#eef0f5] text-[#090a0f] hover:bg-white"
                      : "bg-slate-900 text-white hover:bg-slate-800",
                  )}
                  aria-label="Open Resume"
                >
                  <span>Resume</span>
                  <ArrowUpRight size={15} strokeWidth={1.6} className="btn-icon-ext" />
                </a>

                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      onClose();
                    }}
                    className="btn-craft inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 text-sm font-medium text-rose-600 hover:bg-rose-500/20 dark:text-rose-400"
                  >
                    <LogOut size={15} strokeWidth={1.5} />
                    <span>Logout</span>
                  </button>
                ) : (
                  <Link
                    to={loginHref}
                    onClick={onClose}
                    onMouseEnter={() => import("@/pages/LoginPage.jsx")}
                    onFocus={() => import("@/pages/LoginPage.jsx")}
                    className={clsx(
                      "btn-craft inline-flex h-11 items-center justify-center rounded-xl border text-sm font-medium",
                      isDark
                        ? "border-white/[0.10] bg-[#11141c] text-[#eef0f5] hover:border-white/[0.22]"
                        : "border-black/[0.10] bg-white text-slate-900 hover:border-black/[0.22]",
                    )}
                    aria-label="Sign in"
                  >
                    Sign in
                  </Link>
                )}
              </div>
            </MotionDiv>
          </div>
        </div>
      </MotionDiv>

      {/* Curved Dashed Leading Edge synchronized to the curtain sweep */}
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

export default MobileNavOverlay;
