import { memo, useEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { useSiteContent } from "@/context/SiteContentContext";
import { useTheme } from "@/context/ThemeContext";
import { resolveEffectiveSeason } from "@/constants/seasonConfig";

const randBetween = (min, max) => min + Math.random() * (max - min);

// Crisp bright-core snowflake sprite (delicate snow dot with tight anti-aliased edge, never hazy fog blobs)
const createSnowCrystalSprite = (rgb) => {
  if (typeof document === "undefined") return null;
  const size = 32;
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const sCtx = sprite.getContext("2d");
  if (!sCtx) return null;

  const half = size / 2;
  const grad = sCtx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, `rgba(${rgb}, 1)`);
  grad.addColorStop(0.45, `rgba(${rgb}, 0.86)`);
  grad.addColorStop(0.76, `rgba(${rgb}, 0.24)`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);
  sCtx.fillStyle = grad;
  sCtx.beginPath();
  sCtx.arc(half, half, half, 0, Math.PI * 2);
  sCtx.fill();
  return sprite;
};

const createGlowSprite = (rgb, softStop = 0.5) => {
  if (typeof document === "undefined") return null;
  const size = 36;
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const sCtx = sprite.getContext("2d");
  if (!sCtx) return null;

  const half = size / 2;
  const grad = sCtx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, `rgba(${rgb}, 1)`);
  grad.addColorStop(softStop, `rgba(${rgb}, 0.38)`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);
  sCtx.fillStyle = grad;
  sCtx.beginPath();
  sCtx.arc(half, half, half, 0, Math.PI * 2);
  sCtx.fill();
  return sprite;
};

const createParticle = (season, width, height, scatterY = true) => {
  const depth = randBetween(0.35, 1.0);
  const startY = scatterY ? randBetween(-height * 0.08, height * 1.02) : -14;

  if (season === "summer") {
    return {
      x: randBetween(0, width),
      y: scatterY ? randBetween(0, height * 1.04) : height + randBetween(6, 28),
      depth,
      radius: randBetween(1.3, 3.2) * depth,
      vy: randBetween(13, 32) * (0.65 + depth * 0.55),
      swayAmp: randBetween(5, 16),
      swayFreq: randBetween(0.55, 1.3),
      phase: randBetween(0, Math.PI * 2),
      alpha: randBetween(0.24, 0.56) * depth,
      warmHue: Math.random() > 0.45 ? "amber" : "coral",
    };
  }

  if (season === "monsoon") {
    const bucket = depth < 0.58 ? 0 : depth < 0.82 ? 1 : 2;
    return {
      x: randBetween(-width * 0.18, width * 1.18),
      y: scatterY ? randBetween(-height * 0.15, height) : randBetween(-46, -8),
      depth,
      bucket,
      length: randBetween(13, 28) * (0.6 + depth * 0.52),
      vy: randBetween(250, 420) * (0.65 + depth * 0.5),
      alpha: randBetween(0.2, 0.48) * depth,
    };
  }

  if (season === "spring" || season === "autumn") {
    return {
      x: randBetween(0, width),
      y: startY,
      depth,
      radius: randBetween(2.0, 4.1) * (0.65 + depth * 0.45),
      vy: randBetween(15, 34) * (0.6 + depth * 0.55),
      swayAmp: randBetween(10, 26),
      swayFreq: randBetween(0.45, 1.05),
      phase: randBetween(0, Math.PI * 2),
      spinSpeed: randBetween(0.65, 1.65) * (Math.random() > 0.5 ? 1 : -1),
      alpha: randBetween(0.26, 0.56) * depth,
    };
  }

  // Winter snowfall: 3 crisp outdoor crystal depth planes without hazy blurred blotches
  const layerRoll = Math.random();
  if (layerRoll < 0.44) {
    return {
      x: randBetween(0, width),
      y: startY,
      depth: randBetween(0.35, 0.55),
      radius: randBetween(0.85, 1.45),
      vy: randBetween(14, 24),
      swayAmp: randBetween(6, 14),
      swayFreq: randBetween(0.32, 0.72),
      phase: randBetween(0, Math.PI * 2),
      alpha: randBetween(0.38, 0.58),
    };
  }
  if (layerRoll < 0.86) {
    return {
      x: randBetween(0, width),
      y: startY,
      depth: randBetween(0.62, 0.88),
      radius: randBetween(1.5, 2.35),
      vy: randBetween(24, 38),
      swayAmp: randBetween(11, 24),
      swayFreq: randBetween(0.48, 0.98),
      phase: randBetween(0, Math.PI * 2),
      alpha: randBetween(0.62, 0.88),
    };
  }
  return {
    x: randBetween(0, width),
    y: startY,
    depth: randBetween(0.9, 1.12),
    radius: randBetween(2.4, 3.3),
    vy: randBetween(34, 52),
    swayAmp: randBetween(16, 30),
    swayFreq: randBetween(0.58, 1.12),
    phase: randBetween(0, Math.PI * 2),
    alpha: randBetween(0.52, 0.76),
  };
};

const resolveTintStyle = (season, isDark, strength, enabled) => {
  if (!enabled || strength <= 0 || season === "off") return null;
  const factor = (strength / 100) * (isDark ? 1 : 0.8);

  if (season === "winter") {
    return {
      background: isDark
        ? `radial-gradient(ellipse 85% 42% at 50% -12%, rgba(186, 230, 253, ${(0.075 * factor).toFixed(3)}), transparent 72%)`
        : `radial-gradient(ellipse 85% 42% at 50% -12%, rgba(14, 116, 144, ${(0.055 * factor).toFixed(3)}), transparent 72%)`,
    };
  }

  if (season === "summer") {
    return {
      background: isDark
        ? `radial-gradient(ellipse 82% 46% at 50% -10%, rgba(245, 158, 11, ${(0.11 * factor).toFixed(3)}), transparent 72%)`
        : `radial-gradient(ellipse 82% 46% at 50% -10%, rgba(245, 158, 11, ${(0.085 * factor).toFixed(3)}), transparent 72%)`,
    };
  }

  if (season === "monsoon") {
    return {
      background: isDark
        ? `radial-gradient(ellipse 84% 44% at 50% -10%, rgba(56, 189, 248, ${(0.08 * factor).toFixed(3)}), transparent 72%)`
        : `radial-gradient(ellipse 84% 44% at 50% -10%, rgba(51, 65, 85, ${(0.07 * factor).toFixed(3)}), transparent 72%)`,
    };
  }

  if (season === "spring") {
    return {
      background: isDark
        ? `radial-gradient(ellipse 76% 40% at 50% -10%, rgba(244, 114, 182, ${(0.06 * factor).toFixed(3)}), transparent 72%)`
        : `radial-gradient(ellipse 76% 40% at 50% -10%, rgba(236, 72, 153, ${(0.048 * factor).toFixed(3)}), transparent 72%)`,
    };
  }

  if (season === "autumn") {
    return {
      background: isDark
        ? `radial-gradient(ellipse 78% 40% at 50% -10%, rgba(217, 119, 6, ${(0.075 * factor).toFixed(3)}), transparent 72%)`
        : `radial-gradient(ellipse 78% 40% at 50% -10%, rgba(217, 119, 6, ${(0.055 * factor).toFixed(3)}), transparent 72%)`,
    };
  }

  return null;
};

const UPPER_MASK_STYLE = {
  WebkitMaskImage:
    "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.96) 58%, rgba(0,0,0,0.45) 82%, rgba(0,0,0,0) 100%)",
  maskImage:
    "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.96) 58%, rgba(0,0,0,0.45) 82%, rgba(0,0,0,0) 100%)",
};

const SeasonalAmbience = ({
  embedded = false,
  previewConfig = null,
  forcedThemeDark = null,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const { season: contextSeason } = useSiteContent();
  const { isDark: themeIsDark } = useTheme();
  const isDark = typeof forcedThemeDark === "boolean" ? forcedThemeDark : themeIsDark;

  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  const effectiveSource = previewConfig || contextSeason;
  const resolved = useMemo(
    () => resolveEffectiveSeason(effectiveSource),
    [effectiveSource],
  );

  const { settings, activeSeason } = resolved;
  const isUpperOnly = settings.zone === "upper";

  const configRef = useRef({
    season: activeSeason,
    isDark,
    zone: settings.zone,
    intensity: settings.intensity,
    speed: settings.speed,
    windFlow: settings.windFlow,
    opacity: settings.opacity,
    atmosphereStrength: settings.atmosphereStrength,
  });

  useEffect(() => {
    configRef.current = {
      season: activeSeason,
      isDark,
      zone: settings.zone,
      intensity: settings.intensity,
      speed: settings.speed,
      windFlow: settings.windFlow,
      opacity: settings.opacity,
      atmosphereStrength: settings.atmosphereStrength,
    };
  }, [
    activeSeason,
    isDark,
    settings.atmosphereStrength,
    settings.intensity,
    settings.opacity,
    settings.speed,
    settings.windFlow,
    settings.zone,
  ]);

  const shouldAnimate =
    activeSeason !== "off" &&
    settings.enabled &&
    (!prefersReducedMotion || embedded);

  useEffect(() => {
    if (!shouldAnimate) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return undefined;

    let width = 1280;
    let height = 800;
    let dpr = 1;
    let particles = [];
    let ripples = [];
    let currentPoolSeason = "";
    let cachedDark = null;
    let snowCrystalSprite = null;
    let heatAmberSprite = null;
    let heatCoralSprite = null;

    const ensureSprites = (darkMode) => {
      if (cachedDark === darkMode && snowCrystalSprite) return;
      cachedDark = darkMode;
      const snowRgb = darkMode ? "238, 246, 255" : "56, 118, 168";
      snowCrystalSprite = createSnowCrystalSprite(snowRgb);
      heatAmberSprite = createGlowSprite(darkMode ? "252, 211, 77" : "217, 119, 6", 0.45);
      heatCoralSprite = createGlowSprite(darkMode ? "251, 146, 60" : "234, 88, 12", 0.45);
    };

    const computeTargetCount = (cfg, w, h) => {
      const isNarrowMobile = w < 640;

      if (cfg.season === "winter") {
        // Full-viewport mobile & desktop snowfall: crisp outdoor flurries all the way to footer
        const baseDensity = isNarrowMobile
          ? Math.max(62, Math.round(cfg.intensity * (cfg.zone === "upper" ? 1.35 : 1.75)))
          : Math.round(cfg.intensity * 2.25 * Math.max(0.65, Math.min(1.45, (w * h) / (1280 * 780))));
        return embedded ? Math.max(28, Math.round(baseDensity * 0.5)) : Math.min(240, baseDensity);
      }

      if (cfg.season === "monsoon") {
        const baseRain = isNarrowMobile
          ? Math.max(60, Math.round(cfg.intensity * (cfg.zone === "upper" ? 1.3 : 1.65)))
          : Math.round(cfg.intensity * 2.0 * Math.max(0.65, Math.min(1.45, (w * h) / (1280 * 780))));
        return embedded ? Math.max(28, Math.round(baseRain * 0.5)) : Math.min(240, baseRain);
      }

      const areaRef = isNarrowMobile ? 390 * 780 : 1280 * 780;
      const areaFactor = embedded
        ? Math.max(0.45, Math.min(0.75, (w * h) / (760 * 280)))
        : Math.max(0.65, Math.min(1.4, (w * h) / areaRef));

      if (cfg.season === "summer") {
        return Math.max(26, Math.round(cfg.intensity * 1.0 * areaFactor));
      }
      return Math.max(18, Math.round(cfg.intensity * 0.8 * areaFactor));
    };

    const syncPool = (forceReset = false) => {
      const cfg = configRef.current;
      const target = computeTargetCount(cfg, width, height);

      if (forceReset || currentPoolSeason !== cfg.season) {
        currentPoolSeason = cfg.season;
        ripples = [];
        particles = Array.from({ length: target }, () =>
          createParticle(cfg.season, width, height, true),
        );
        return;
      }

      if (particles.length < target) {
        while (particles.length < target) {
          particles.push(createParticle(cfg.season, width, height, true));
        }
      } else if (particles.length > target) {
        particles.length = target;
      }
    };

    const resize = () => {
      const rect = containerRef.current?.getBoundingClientRect();
      const targetW = rect?.width || window.innerWidth;
      const targetH = rect?.height || (isUpperOnly ? 380 : window.innerHeight);

      width = Math.max(240, targetW);
      height = Math.max(140, targetH);
      const isNarrow = width < 640;
      dpr = Math.min(window.devicePixelRatio || 1, isNarrow ? 1.5 : 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      syncPool(false);
    };

    resize();

    let resizeObserver = null;
    if (containerRef.current && typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(containerRef.current);
    } else {
      window.addEventListener("resize", resize);
    }

    let rafId = null;
    let lastTime = performance.now();
    let paused = typeof document !== "undefined" ? document.hidden : false;

    const handleVisibility = () => {
      paused = document.hidden;
      if (!paused) {
        lastTime = performance.now();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    const drawFrame = (now) => {
      rafId = window.requestAnimationFrame(drawFrame);
      if (paused) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsedSec = now / 1000;

      const cfg = configRef.current;
      ensureSprites(cfg.isDark);
      syncPool(false);

      ctx.clearRect(0, 0, width, height);

      const opacityScale = cfg.opacity / 100;
      const windPx = (cfg.windFlow / 100) * (width < 640 ? 64 : 88);
      const speedScale = cfg.speed;

      if (cfg.season === "winter") {
        const gustBase = Math.sin(elapsedSec * 0.26) * 14 + Math.cos(elapsedSec * 0.17) * 8;
        const heightVelocityFactor = width < 640 ? 0.92 : 1;

        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          const flutter =
            Math.sin(elapsedSec * p.swayFreq + p.phase) * p.swayAmp +
            Math.cos(elapsedSec * (p.swayFreq * 1.75) + p.phase * 1.4) * (p.swayAmp * 0.35);
          const localGust = gustBase * (0.45 + p.depth * 0.55);

          p.x += (windPx * (0.48 + p.depth * 0.52) + localGust + flutter) * dt * (0.65 + speedScale * 0.35);
          p.y += p.vy * speedScale * heightVelocityFactor * dt;

          if (p.y > height + p.radius * 2.5 + 6) {
            p.y = -p.radius * 2.5 - 4;
            p.x = randBetween(-20, width + 20);
          }
          if (p.x > width + 24) p.x = -22;
          else if (p.x < -24) p.x = width + 22;

          ctx.globalAlpha = Math.min(1, p.alpha * opacityScale);
          if (snowCrystalSprite) {
            const size = p.radius * 2.7;
            ctx.drawImage(snowCrystalSprite, p.x - size * 0.5, p.y - size * 0.5, size, size);
          }
        }
        ctx.globalAlpha = 1;
        return;
      }

      if (cfg.season === "summer") {
        if (cfg.atmosphereStrength > 10) {
          const ribbonAlpha = (cfg.atmosphereStrength / 100) * opacityScale * (cfg.isDark ? 0.04 : 0.03);
          ctx.strokeStyle = cfg.isDark
            ? `rgba(251, 146, 60, ${ribbonAlpha.toFixed(3)})`
            : `rgba(217, 119, 6, ${ribbonAlpha.toFixed(3)})`;
          ctx.lineWidth = 1.3;
          for (let band = 0; band < 3; band += 1) {
            const baseY = height * (0.68 + band * 0.11);
            const drift = Math.sin(elapsedSec * 0.7 + band * 1.9) * 7;
            ctx.beginPath();
            ctx.moveTo(0, baseY + drift);
            ctx.bezierCurveTo(
              width * 0.33,
              baseY - 12 + Math.cos(elapsedSec * 0.9 + band) * 9,
              width * 0.66,
              baseY + 12 + Math.sin(elapsedSec * 0.8 + band) * 9,
              width,
              baseY - drift,
            );
            ctx.stroke();
          }
        }

        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          const shimmer = 0.6 + 0.4 * Math.sin(elapsedSec * 1.7 + p.phase);
          const sway = Math.sin(elapsedSec * p.swayFreq + p.phase) * p.swayAmp;
          p.x += (windPx * 0.32 + sway) * dt;
          p.y -= p.vy * speedScale * dt;

          if (p.y < -18) {
            p.y = height + randBetween(6, 22);
            p.x = randBetween(0, width);
          }
          if (p.x > width + 18) p.x = -16;
          else if (p.x < -18) p.x = width + 16;

          const sprite = p.warmHue === "coral" ? heatCoralSprite : heatAmberSprite;
          const size = p.radius * 3.8;
          ctx.globalAlpha = Math.min(1, p.alpha * opacityScale * shimmer);
          if (sprite) {
            ctx.drawImage(sprite, p.x - size * 0.5, p.y - size * 0.5, size, size);
          }
        }
        ctx.globalAlpha = 1;
        return;
      }

      if (cfg.season === "monsoon") {
        const dropRgb = cfg.isDark ? "148, 197, 255" : "51, 95, 138";
        const rippleRgb = cfg.isDark ? "125, 211, 252" : "51, 95, 138";
        const bucketAlphas = [0.18, 0.31, 0.44];
        const bucketWidths = [0.8, 1.05, 1.3];
        const bucketSegments = [[], [], []];
        const mobileScale = width < 640 ? 0.92 : 1;

        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          const vx = windPx * 2.05 * (0.65 + p.depth * 0.35);
          const vy = p.vy * speedScale * mobileScale;
          p.x += vx * dt;
          p.y += vy * dt;

          const norm = Math.hypot(vx, vy) || 1;
          const tailX = p.x - (vx / norm) * p.length;
          const tailY = p.y - (vy / norm) * p.length;

          bucketSegments[p.bucket].push(tailX, tailY, p.x, p.y);

          if (p.y > height + 10) {
            if (cfg.zone !== "upper" && p.depth > 0.72 && ripples.length < 14 && Math.random() < 0.2) {
              ripples.push({
                x: Math.min(width - 20, Math.max(20, p.x)),
                y: height - randBetween(8, Math.min(40, height * 0.08)),
                radius: 2,
                maxRadius: randBetween(10, 18),
                life: 0,
                duration: randBetween(0.55, 0.8),
                alpha: p.alpha * opacityScale * 0.45,
              });
            }
            p.y = randBetween(-44, -8);
            p.x = randBetween(-width * 0.15, width * 1.15);
          }
          if (p.x > width * 1.2) p.x = -width * 0.15;
          else if (p.x < -width * 0.2) p.x = width * 1.15;
        }

        ctx.lineCap = "round";
        for (let b = 0; b < 3; b += 1) {
          const segs = bucketSegments[b];
          if (segs.length === 0) continue;
          ctx.strokeStyle = `rgba(${dropRgb}, ${(bucketAlphas[b] * opacityScale).toFixed(3)})`;
          ctx.lineWidth = bucketWidths[b];
          ctx.beginPath();
          for (let j = 0; j < segs.length; j += 4) {
            ctx.moveTo(segs[j], segs[j + 1]);
            ctx.lineTo(segs[j + 2], segs[j + 3]);
          }
          ctx.stroke();
        }

        if (cfg.zone !== "upper") {
          for (let rIdx = ripples.length - 1; rIdx >= 0; rIdx -= 1) {
            const rp = ripples[rIdx];
            rp.life += dt;
            if (rp.life >= rp.duration) {
              ripples.splice(rIdx, 1);
              continue;
            }
            const t = rp.life / rp.duration;
            const rx = rp.radius + (rp.maxRadius - rp.radius) * t;
            const fadeAlpha = rp.alpha * (1 - t);
            ctx.strokeStyle = `rgba(${rippleRgb}, ${fadeAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.ellipse(rp.x, rp.y, rx, rx * 0.28, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        return;
      }

      const isSpring = cfg.season === "spring";
      const primaryRgb = isSpring
        ? cfg.isDark
          ? "249, 168, 212"
          : "219, 39, 119"
        : cfg.isDark
          ? "251, 191, 36"
          : "180, 83, 9";

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const sway = Math.sin(elapsedSec * p.swayFreq + p.phase) * p.swayAmp;
        p.x += (windPx * 0.55 + sway) * dt;
        p.y += p.vy * speedScale * dt;
        p.phase += p.spinSpeed * dt;

        if (p.y > height + 16) {
          p.y = -14;
          p.x = randBetween(0, width);
        }
        if (p.x > width + 18) p.x = -16;
        else if (p.x < -18) p.x = width + 16;

        const tilt = Math.abs(Math.cos(p.phase)) * 0.65 + 0.35;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.phase * 0.65);
        ctx.fillStyle = `rgba(${primaryRgb}, ${(p.alpha * opacityScale).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.radius * 1.25, p.radius * 0.62 * tilt, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener("resize", resize);
      }
    };
  }, [embedded, isUpperOnly, shouldAnimate]);

  const tintStyle = useMemo(
    () =>
      resolveTintStyle(
        activeSeason,
        isDark,
        settings.atmosphereStrength,
        settings.enabled && settings.showSurfaceTint,
      ),
    [activeSeason, isDark, settings.atmosphereStrength, settings.enabled, settings.showSurfaceTint],
  );

  if (!settings.enabled || activeSeason === "off") {
    return null;
  }

  const rootClass = embedded
    ? isUpperOnly
      ? "pointer-events-none absolute inset-x-0 top-0 h-[56%] overflow-hidden"
      : "pointer-events-none absolute inset-0 overflow-hidden"
    : isUpperOnly
      ? "pointer-events-none fixed inset-x-0 top-0 z-[5] h-[44vh] min-h-[260px] max-h-[380px] overflow-hidden sm:h-[46vh] sm:min-h-[280px] sm:max-h-[450px]"
      : "pointer-events-none fixed inset-0 z-[5] overflow-hidden";

  return (
    <div
      ref={containerRef}
      style={isUpperOnly ? UPPER_MASK_STYLE : undefined}
      className={rootClass}
      aria-hidden="true"
    >
      {tintStyle ? (
        <div
          style={tintStyle}
          className="absolute inset-0 transition-opacity duration-500"
        />
      ) : null}
      {shouldAnimate ? (
        <canvas
          ref={canvasRef}
          className="block h-full w-full"
        />
      ) : null}
    </div>
  );
};

const MemoizedSeasonalAmbience = memo(SeasonalAmbience);
MemoizedSeasonalAmbience.displayName = "SeasonalAmbience";

export default MemoizedSeasonalAmbience;
