import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import Lenis from "lenis";

export const LenisProvider = ({ children }) => {
  const lenisRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    // Respect user's prefers-reduced-motion setting or mobile touch devices
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const isTouchDevice =
      typeof window !== "undefined" &&
      ("ontouchstart" in window || navigator.maxTouchPoints > 0);

    // On mobile touch devices (<768px), let native 120Hz momentum scrolling handle it cleanly!
    if (prefersReducedMotion || (isTouchDevice && window.innerWidth < 768)) {
      return undefined;
    }

    let lenis = null;
    let rafId = null;
    let idleId = null;
    let fallbackTimer = null;
    let initialized = false;
    let disposed = false;

    const raf = (time) => {
      if (disposed || !lenis) return;
      if (!document.hidden) {
        lenis.raf(time);
      }
      rafId = requestAnimationFrame(raf);
    };

    const handleVisibilityChange = () => {
      if (!lenis) return;
      if (document.hidden) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };

    const initLenis = () => {
      if (initialized || disposed) return;
      initialized = true;

      if (window.__activeLenis) {
        try {
          window.__activeLenis.destroy();
        } catch {
          // ignore
        }
        window.__activeLenis = null;
      }

      lenis = new Lenis({
        duration: 0.18, // Ultra-responsive: stops almost immediately (<180ms)
        easing: (t) => 1 - Math.pow(1 - t, 4), // Quartic curve: 94% settled in 90ms, locks dead in 180ms
        direction: "vertical",
        gestureDirection: "vertical",
        smoothWheel: true,
        wheelMultiplier: 0.78, // Tightly controlled distance per wheel notch
        touchMultiplier: 1.0,
        infinite: false,
      });

      lenisRef.current = lenis;
      window.__activeLenis = lenis;

      rafId = requestAnimationFrame(raf);
      document.addEventListener("visibilitychange", handleVisibilityChange);
    };

    const interactionEvents = ["mousemove", "wheel", "pointerdown", "keydown"];
    const onFirstInteraction = () => {
      interactionEvents.forEach((evt) =>
        window.removeEventListener(evt, onFirstInteraction),
      );
      initLenis();
    };

    interactionEvents.forEach((evt) =>
      window.addEventListener(evt, onFirstInteraction, {
        once: true,
        passive: true,
      }),
    );

    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(initLenis, { timeout: 2500 });
    } else {
      fallbackTimer = window.setTimeout(initLenis, 2500);
    }

    return () => {
      disposed = true;
      interactionEvents.forEach((evt) =>
        window.removeEventListener(evt, onFirstInteraction),
      );
      if (idleId !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
      }
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (lenis) {
        lenis.destroy();
        lenisRef.current = null;
        if (window.__activeLenis === lenis) {
          window.__activeLenis = null;
        }
      }
    };
  }, []);

  // Scroll to top instantly on route navigation & page load
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    }
  }, [location.pathname]);

  return <>{children}</>;
};

export default LenisProvider;
