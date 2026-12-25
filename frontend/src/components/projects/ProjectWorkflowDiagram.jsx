import { memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { motion, useReducedMotion } from "framer-motion";
import { buildProjectWorkflow } from "@/utils/projectWorkflows";

const MotionPath = motion.path;

const EASE_OUT = [0.22, 1, 0.36, 1];
const STEP_MS = 1800;

const COL_CLASS = {
  1: "col-start-1",
  2: "col-start-2",
  3: "col-start-3",
  4: "col-start-4",
};

const ROW_CLASS = {
  1: "row-start-1",
  2: "row-start-2",
  3: "row-start-3",
};

const buildEdgePath = (a, b) => {
  const dx = b.cx - a.cx;
  const dy = b.cy - a.cy;

  // Straight horizontal connector (same row)
  if (Math.abs(dy) < 16) {
    const startX = dx >= 0 ? a.right + 4 : a.left - 4;
    const endX = dx >= 0 ? b.left - 6 : b.right + 6;
    return `M ${startX} ${a.cy} L ${endX} ${b.cy}`;
  }

  // Straight vertical connector (same column)
  if (Math.abs(dx) < 26) {
    const startY = dy >= 0 ? a.bottom + 4 : a.top - 4;
    const endY = dy >= 0 ? b.top - 6 : b.bottom + 6;
    return `M ${a.cx} ${startY} L ${b.cx} ${endY}`;
  }

  // Orthogonal fan-out / merge bus cleanly split down the middle of the column gutter
  if (dx > 0) {
    const startX = a.right + 4;
    const endX = b.left - 6;
    const midX = startX + (endX - startX) * 0.48;
    return `M ${startX} ${a.cy} L ${midX} ${a.cy} L ${midX} ${b.cy} L ${endX} ${b.cy}`;
  }

  const startY = dy >= 0 ? a.bottom + 4 : a.top - 4;
  const endY = dy >= 0 ? b.top - 6 : b.bottom + 6;
  const midY = startY + (endY - startY) * 0.5;
  return `M ${a.cx} ${startY} L ${a.cx} ${midY} L ${b.cx} ${midY} L ${b.cx} ${endY}`;
};

const ProjectWorkflowDiagram = ({ project }) => {
  const prefersReducedMotion = useReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const workflow = useMemo(() => buildProjectWorkflow(project), [project]);

  const nodes = workflow.nodes;
  const edges = workflow.edges;
  const sequence = useMemo(
    () => (Array.isArray(workflow.sequence) && workflow.sequence.length > 0 ? workflow.sequence : nodes.map((n) => n.id)),
    [nodes, workflow.sequence],
  );

  const [seqPos, setSeqPos] = useState(0);
  const [hoveredNodeId, setHoveredNodeId] = useState(null);
  const [edgePaths, setEdgePaths] = useState([]);
  const [svgBox, setSvgBox] = useState({ width: 0, height: 0 });

  const stageRef = useRef(null);
  const nodeRefs = useRef({});

  const activeNodeId = hoveredNodeId || sequence[seqPos] || nodes[0]?.id;

  useEffect(() => {
    if (prefersReducedMotion || hoveredNodeId !== null || sequence.length <= 1) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setSeqPos((prev) => (prev + 1) % sequence.length);
    }, STEP_MS);
    return () => window.clearInterval(timer);
  }, [hoveredNodeId, prefersReducedMotion, sequence.length]);

  const measureGeometry = useCallback(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const cRect = stageEl.getBoundingClientRect();
    if (cRect.width <= 0 || cRect.height <= 0) return;

    const rects = {};
    for (const node of nodes) {
      const el = nodeRefs.current[node.id];
      if (!el) return;
      const r = el.getBoundingClientRect();
      const left = r.left - cRect.left;
      const right = r.right - cRect.left;
      const top = r.top - cRect.top;
      const bottom = r.bottom - cRect.top;
      rects[node.id] = {
        left,
        right,
        top,
        bottom,
        cx: (left + right) / 2,
        cy: (top + bottom) / 2,
      };
    }

    const computed = edges
      .map(([fromId, toId]) => {
        const a = rects[fromId];
        const b = rects[toId];
        if (!a || !b) return null;
        return {
          id: `${fromId}->${toId}`,
          fromId,
          toId,
          d: buildEdgePath(a, b),
        };
      })
      .filter(Boolean);

    setSvgBox({ width: cRect.width, height: cRect.height });
    setEdgePaths(computed);
  }, [edges, nodes]);

  useLayoutEffect(() => {
    measureGeometry();
    const rafId = window.requestAnimationFrame(measureGeometry);
    const stageEl = stageRef.current;
    let observer = null;
    if (stageEl && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(measureGeometry);
      observer.observe(stageEl);
    }
    window.addEventListener("resize", measureGeometry);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
      window.removeEventListener("resize", measureGeometry);
    };
  }, [measureGeometry]);

  const activeNode = nodes.find((n) => n.id === activeNodeId) || nodes[0];
  const dimMarkerId = `bw-arrow-dim-${uid}`;
  const activeMarkerId = `bw-arrow-active-${uid}`;

  return (
    <figure
      aria-label={`Architecture workflow for ${project?.title || "project"}`}
      className="mt-8 overflow-hidden rounded-xl border border-black/[0.09] bg-[#fafafa] p-5 sm:p-8 dark:border-white/[0.08] dark:bg-[#090a0f]"
      style={{
        backgroundImage:
          "radial-gradient(circle, rgba(148, 163, 184, 0.18) 1px, transparent 1px)",
        backgroundSize: "18px 18px",
      }}
    >
      {/* Branched SVG Architecture Grid — horizontal scrollable viewport on mobile, full-width on desktop */}
      <div
        className="w-full overflow-x-auto overflow-y-hidden pb-2 touch-pan-x md:overflow-visible md:pb-0"
        style={{ scrollbarWidth: "thin" }}
      >
        <div
          ref={stageRef}
          className={clsx(
            "relative grid items-center gap-x-8 gap-y-5 md:mx-auto md:gap-x-10",
            workflow.cols === 4
              ? "min-w-[680px] grid-cols-4 md:min-w-0"
              : "min-w-[540px] grid-cols-3 md:min-w-0 md:max-w-4xl",
          )}
        >
          {/* Crisp Orthogonal SVG Connector Layer (All Viewports) */}
          {svgBox.width > 0 && edgePaths.length > 0 ? (
            <svg
              width={svgBox.width}
              height={svgBox.height}
              viewBox={`0 0 ${svgBox.width} ${svgBox.height}`}
              className="pointer-events-none absolute inset-0 overflow-visible"
              aria-hidden="true"
            >
            <defs>
              <marker
                id={dimMarkerId}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto"
              >
                <path
                  d="M 1.5 1.5 L 8.5 5 L 1.5 8.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-black/30 dark:text-white/28"
                />
              </marker>
              <marker
                id={activeMarkerId}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path
                  d="M 1.5 1.5 L 8.5 5 L 1.5 8.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-slate-900 dark:text-[#eef0f5]"
                />
              </marker>
            </defs>

            {/* Base muted orthogonal connectors */}
            {edgePaths.map((edge) => (
              <path
                key={edge.id}
                d={edge.d}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.1"
                markerEnd={`url(#${dimMarkerId})`}
                className="text-black/[0.16] dark:text-white/[0.18]"
              />
            ))}

            {/* Illuminated incoming edge(s) into the active monochrome focal node */}
            {edgePaths
              .filter((edge) => edge.toId === activeNodeId)
              .map((edge) => (
                <MotionPath
                  key={`${edge.id}-${activeNodeId}`}
                  d={edge.d}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  markerEnd={`url(#${activeMarkerId})`}
                  initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.42, ease: EASE_OUT }}
                  className="text-slate-900 dark:text-[#eef0f5]"
                />
              ))}
          </svg>
        ) : null}

        {/* Nodes rendered into exact architecture columns & rows */}
        {nodes.map((node) => {
          const isActive = node.id === activeNodeId;
          const posClass = clsx(
            COL_CLASS[node.col] || "",
            ROW_CLASS[node.row] || "",
          );

          return (
            <button
              key={node.id}
              ref={(el) => {
                nodeRefs.current[node.id] = el;
              }}
              type="button"
              onMouseEnter={() => setHoveredNodeId(node.id)}
              onMouseLeave={() => setHoveredNodeId(null)}
              onFocus={() => setHoveredNodeId(node.id)}
              onBlur={() => setHoveredNodeId(null)}
              onClick={() => {
                const idx = sequence.indexOf(node.id);
                if (idx !== -1) setSeqPos(idx);
              }}
              aria-pressed={isActive}
              className={clsx(
                "relative z-10 flex min-h-[60px] w-full flex-col items-center justify-center rounded-lg border px-3.5 py-2.5 text-center transition-[background-color,border-color,color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500",
                posClass,
                isActive
                  ? "border-slate-900 bg-slate-900 text-white shadow-sm dark:border-[#eef0f5] dark:bg-[#eef0f5] dark:text-[#090a0f]"
                  : "border-black/[0.10] bg-white text-slate-900 hover:border-black/[0.28] dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5] dark:hover:border-white/[0.28]",
              )}
            >
              <span className="text-xs font-medium leading-snug tracking-[-0.01em] sm:text-[13px]">
                {node.tech}
              </span>
              <span
                className={clsx(
                  "mt-0.5 font-mono text-[11px] leading-tight transition-colors duration-300",
                  isActive
                    ? "text-slate-300 dark:text-slate-600"
                    : "text-slate-500 dark:text-[#7a8296]",
                )}
              >
                {node.role}
              </span>
            </button>
          );
        })}
        </div>
      </div>

      {/* Quiet Monochrome Caption */}
      {activeNode ? (
        <figcaption className="mt-5 flex flex-col gap-1.5 border-t border-black/[0.06] pt-3.5 font-mono text-[11px] text-slate-500 sm:mt-6 sm:flex-row sm:items-center sm:justify-between sm:gap-3 dark:border-white/[0.06] dark:text-[#7a8296]">
          <span className="min-w-0 leading-relaxed sm:truncate">
            {activeNode.tech} — {activeNode.detail}
          </span>
          <span className="shrink-0 text-slate-400 dark:text-[#5e667b]">
            <span className="md:hidden">Scroll horizontally ↔ · </span>
            How {project?.title || "it"} fits together
          </span>
        </figcaption>
      ) : null}
    </figure>
  );
};

const MemoizedProjectWorkflowDiagram = memo(ProjectWorkflowDiagram);
MemoizedProjectWorkflowDiagram.displayName = "ProjectWorkflowDiagram";

export default MemoizedProjectWorkflowDiagram;
