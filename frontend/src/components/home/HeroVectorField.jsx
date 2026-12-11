import { memo, useEffect, useRef } from "react";

/**
 * Seeded PRNG (mulberry32) so particle layout is crisp, balanced, and deterministic
 * across resizes and re-renders without random jitter flashes.
 */
const createSeededRandom = (seed = 4207) => {
  let a = seed;
  return () => {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const HeroVectorField = ({ containerRef }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef?.current;
    if (!canvas || !container || typeof window === "undefined") {
      return undefined;
    }

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return undefined;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReduced = motionQuery.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let nodes = [];
    let rafId = null;
    let inViewport = true;
    let lastTime = 0;

    const pointer = {
      active: false,
      targetX: 0,
      targetY: 0,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      strength: 0.38,
    };

    const readIsLight = () => document.documentElement.classList.contains("light");
    let isLightTheme = readIsLight();

    const buildNodes = (w, h) => {
      const rand = createSeededRandom(1337);
      const isCompact = w < 640;
      const cell = isCompact ? 38 : 42;
      const cols = Math.max(7, Math.ceil(w / cell));
      const rows = Math.max(6, Math.ceil(h / cell));
      const nextNodes = [];

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          // Staggered organic grid so resting dots feel balanced and rhythmic
          const offsetX = r % 2 === 0 ? 0.25 : 0.75;
          const ox = ((c + offsetX + (rand() - 0.5) * 0.48) / cols) * w;
          const oy = ((r + 0.5 + (rand() - 0.5) * 0.48) / rows) * h;

          // Keep immediate hero headline space slightly quieter on desktop
          const inHeadlineZone =
            w >= 768 && ox > w * 0.06 && ox < w * 0.44 && oy > h * 0.14 && oy < h * 0.72;
          if (inHeadlineZone && rand() < 0.3) {
            continue;
          }

          nextNodes.push({
            ox,
            oy,
            x: ox,
            y: oy,
            vx: 0,
            vy: 0,
            influence: 0,
            angle: 0,
            phase: rand() * Math.PI * 2,
            isAccent: rand() < 0.36,
            scale: 0.85 + rand() * 0.35,
          });
        }
      }

      nodes = nextNodes;
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      buildNodes(width, height);

      if (!pointer.active) {
        pointer.x = width * (width >= 768 ? 0.72 : 0.5);
        pointer.y = height * 0.48;
        pointer.targetX = pointer.x;
        pointer.targetY = pointer.y;
      }
    };

    const drawFrame = (time) => {
      if (width < 10 || height < 10) return;
      ctx.clearRect(0, 0, width, height);

      const rawDt = lastTime ? (time - lastTime) / 16.6667 : 1;
      lastTime = time || performance.now();
      const dt = Math.min(2.2, Math.max(0.35, rawDt));

      const t = time * 0.001;
      const radius = Math.min(340, Math.max(210, width * 0.27));
      const radiusSq = radius * radius;

      // Ambient gentle focus drift when cursor is idle/outside hero
      const ambientX =
        width * (width >= 768 ? 0.72 : 0.5) + Math.cos(t * 0.36) * (width * 0.085);
      const ambientY = height * 0.48 + Math.sin(t * 0.48) * (height * 0.13);

      if (!pointer.active || prefersReduced) {
        pointer.targetX = ambientX;
        pointer.targetY = ambientY;
      }

      const targetStrength = prefersReduced ? 0.25 : pointer.active ? 1 : 0.42;
      pointer.strength +=
        (targetStrength - pointer.strength) * (1 - Math.pow(0.93, dt));

      const pointerEase = 1 - Math.pow(pointer.active ? 0.85 : 0.94, dt);
      const prevX = pointer.x;
      const prevY = pointer.y;
      pointer.x += (pointer.targetX - pointer.x) * pointerEase;
      pointer.y += (pointer.targetY - pointer.y) * pointerEase;
      pointer.vx = (pointer.x - prevX) / dt;
      pointer.vy = (pointer.y - prevY) / dt;

      const speedFactor = Math.min(1, Math.hypot(pointer.vx, pointer.vy) / 15);
      const light = isLightTheme;

      const springK = 0.085 * dt;
      const damping = Math.pow(0.76, dt);
      const influenceEase = 1 - Math.pow(0.84, dt);

      ctx.lineCap = "round";

      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i];

        // Subtle breathing float around home dot anchor
        const driftX = Math.cos(t * 0.45 + node.phase) * 1.4;
        const driftY = Math.sin(t * 0.55 + node.phase) * 1.4;

        // Vector from home anchor TOWARD pointer for smooth magnetic attraction
        const toX = pointer.x - node.ox;
        const toY = pointer.y - node.oy;
        const distSq = toX * toX + toY * toY;

        let rawInfluence = 0;
        let targetX = node.ox + driftX;
        let targetY = node.oy + driftY;

        if (distSq < radiusSq && distSq > 0.01) {
          const dist = Math.sqrt(distSq);
          const norm = 1 - dist / radius;
          // Smoothstep C1 falloff eliminates hard edges at interaction boundary
          const smoothNorm = norm * norm * (3 - 2 * norm);
          rawInfluence = smoothNorm * pointer.strength;

          const ux = toX / dist;
          const uy = toY / dist;

          // Magnetic pull inward capped near cursor center so dots form an organic cluster
          const centerGuard = 1 - Math.exp(-dist / 54);
          const pull = Math.min(
            dist * 0.36,
            rawInfluence * (24 + speedFactor * 8) * centerGuard,
          );
          const swirl = rawInfluence * 4.5 * centerGuard;

          targetX += ux * pull - uy * swirl;
          targetY += uy * pull + ux * swirl;

          const attractAngle = Math.atan2(pointer.y - node.y, pointer.x - node.x);
          // Smoothly rotate dot orientation toward pointer direction
          const angleDiff =
            Math.atan2(
              Math.sin(attractAngle - node.angle),
              Math.cos(attractAngle - node.angle),
            );
          node.angle += angleDiff * (1 - Math.pow(0.8, dt));
        } else {
          const idleAngle = Math.atan2(driftY, driftX);
          const angleDiff = Math.atan2(
            Math.sin(idleAngle - node.angle),
            Math.cos(idleAngle - node.angle),
          );
          node.angle += angleDiff * 0.06 * dt;
        }

        // Smooth attraction glow & stretch factor
        node.influence += (rawInfluence - node.influence) * influenceEase;

        // Critically damped spring attraction toward target and smooth return to anchor
        node.vx = (node.vx + (targetX - node.x) * springK) * damping;
        node.vy = (node.vy + (targetY - node.y) * springK) * damping;
        node.x += node.vx * dt;
        node.y += node.vy * dt;

        // Gentle attenuation under hero copy so typography stays crisp
        const textCalm =
          width >= 768 && node.ox < width * 0.48
            ? 0.52 + 0.48 * Math.max(0, (node.ox - width * 0.1) / (width * 0.38))
            : 0.8;

        const inf = node.influence;
        // Resting particles are crisp tiny circular dots (length ~0);
        // attracted particles smoothly stretch into short dot-lines pointing at the cursor
        const stretch = Math.pow(inf, 1.1) * (5.6 + speedFactor * 2.2) * node.scale;
        const halfLen = stretch * 0.5;
        const cosA = Math.cos(node.angle);
        const sinA = Math.sin(node.angle);

        let alpha;
        let dotDiameter;

        if (node.isAccent) {
          alpha = (0.16 + inf * (light ? 0.56 : 0.66)) * textCalm;
          dotDiameter = (2.15 + inf * 1.15) * node.scale;
          ctx.strokeStyle = light
            ? `rgba(4, 120, 87, ${alpha.toFixed(3)})`
            : `rgba(52, 211, 153, ${alpha.toFixed(3)})`;
        } else {
          alpha = (0.11 + inf * (light ? 0.32 : 0.38)) * textCalm;
          dotDiameter = (1.85 + inf * 0.85) * node.scale;
          ctx.strokeStyle = light
            ? `rgba(15, 23, 42, ${alpha.toFixed(3)})`
            : `rgba(148, 163, 184, ${alpha.toFixed(3)})`;
        }

        ctx.lineWidth = dotDiameter;
        ctx.beginPath();
        // Tiny epsilon when stretch === 0 ensures Canvas renders a clean circular dot with lineCap="round"
        const dxHalf = halfLen > 0.08 ? cosA * halfLen : 0.04;
        const dyHalf = halfLen > 0.08 ? sinA * halfLen : 0;
        ctx.moveTo(node.x - dxHalf, node.y - dyHalf);
        ctx.lineTo(node.x + dxHalf, node.y + dyHalf);
        ctx.stroke();

        // Subtle crisp dot-head at the cursor-facing tip during strong attraction
        if (inf > 0.18) {
          const headAlpha = Math.min(0.95, alpha * 1.25);
          ctx.fillStyle = node.isAccent
            ? light
              ? `rgba(4, 120, 87, ${headAlpha.toFixed(3)})`
              : `rgba(110, 231, 183, ${headAlpha.toFixed(3)})`
            : light
              ? `rgba(15, 23, 42, ${headAlpha.toFixed(3)})`
              : `rgba(226, 232, 240, ${headAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(
            node.x + cosA * halfLen,
            node.y + sinA * halfLen,
            dotDiameter * 0.52,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }
    };

    const loop = (time) => {
      if (!inViewport || document.hidden || prefersReduced) {
        rafId = null;
        return;
      }
      drawFrame(time);
      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (prefersReduced) {
        drawFrame(0);
        return;
      }
      if (rafId === null && inViewport && !document.hidden) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const stopLoop = () => {
      lastTime = 0;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handlePointerMove = (e) => {
      if (!inViewport) return;
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= -40 && x <= rect.width + 40 && y >= -40 && y <= rect.height + 40) {
        pointer.active = true;
        pointer.targetX = x;
        pointer.targetY = y;
      } else {
        pointer.active = false;
      }
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const handleMotionChange = (e) => {
      prefersReduced = e.matches;
      stopLoop();
      startLoop();
    };

    const themeObserver = new MutationObserver(() => {
      isLightTheme = readIsLight();
      if (prefersReduced) {
        drawFrame(0);
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (prefersReduced) {
        drawFrame(0);
      }
    });
    resizeObserver.observe(container);

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        inViewport = Boolean(entry?.isIntersecting);
        if (inViewport) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.01 },
    );
    visibilityObserver.observe(container);

    resize();
    startLoop();

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerleave", handlePointerLeave);
    document.addEventListener("visibilitychange", handleVisibility);
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      stopLoop();
      themeObserver.disconnect();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, [containerRef]);

  return (
    <canvas
      ref={canvasRef}
      data-hero-field="true"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      style={{
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0%, black 10%, black 86%, transparent 100%)",
        maskImage:
          "linear-gradient(to bottom, transparent 0%, black 10%, black 86%, transparent 100%)",
      }}
    />
  );
};

const MemoizedHeroVectorField = memo(HeroVectorField);
MemoizedHeroVectorField.displayName = "HeroVectorField";

export default MemoizedHeroVectorField;
