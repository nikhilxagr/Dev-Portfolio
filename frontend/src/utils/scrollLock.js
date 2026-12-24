let lockCount = 0;
let listenersAttached = false;
let lastTouchY = 0;

const findScrollableAncestor = (target) => {
  let el = target instanceof Element ? target : null;
  while (el && el !== document.body && el !== document.documentElement) {
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    const isScrollable =
      overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay";
    if (isScrollable && el.scrollHeight > el.clientHeight + 1) {
      return el;
    }
    el = el.parentElement;
  }
  return null;
};

const shouldBlockScrollDelta = (scroller, deltaY) => {
  if (!scroller) return true;
  if (deltaY < 0 && scroller.scrollTop <= 0) return true;
  if (
    deltaY > 0 &&
    scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1
  ) {
    return true;
  }
  return false;
};

const handleWheelGuard = (event) => {
  if (lockCount === 0) return;
  const scroller = findScrollableAncestor(event.target);
  if (shouldBlockScrollDelta(scroller, event.deltaY)) {
    event.preventDefault();
  }
};

const handleTouchStart = (event) => {
  if (event.touches?.length) {
    lastTouchY = event.touches[0].clientY;
  }
};

const handleTouchMoveGuard = (event) => {
  if (lockCount === 0) return;
  const scroller = findScrollableAncestor(event.target);
  const currentY = event.touches?.[0]?.clientY ?? lastTouchY;
  const deltaY = lastTouchY - currentY;
  lastTouchY = currentY;
  if (shouldBlockScrollDelta(scroller, deltaY)) {
    event.preventDefault();
  }
};

const SCROLL_KEYS = new Set([
  "PageUp",
  "PageDown",
  "Home",
  "End",
  " ",
]);

const handleKeyScrollGuard = (event) => {
  if (lockCount === 0 || !SCROLL_KEYS.has(event.key)) return;
  const tag = event.target?.tagName?.toLowerCase();
  if (
    tag === "input" ||
    tag === "textarea" ||
    tag === "select" ||
    event.target?.isContentEditable
  ) {
    return;
  }
  const scroller = findScrollableAncestor(event.target);
  if (!scroller) {
    event.preventDefault();
  }
};

const attachListeners = () => {
  if (listenersAttached || typeof document === "undefined") return;
  listenersAttached = true;
  document.addEventListener("wheel", handleWheelGuard, {
    passive: false,
    capture: true,
  });
  document.addEventListener("touchstart", handleTouchStart, {
    passive: true,
    capture: true,
  });
  document.addEventListener("touchmove", handleTouchMoveGuard, {
    passive: false,
    capture: true,
  });
  document.addEventListener("keydown", handleKeyScrollGuard, { capture: true });
};

const detachListeners = () => {
  if (!listenersAttached || typeof document === "undefined") return;
  listenersAttached = false;
  document.removeEventListener("wheel", handleWheelGuard, { capture: true });
  document.removeEventListener("touchstart", handleTouchStart, { capture: true });
  document.removeEventListener("touchmove", handleTouchMoveGuard, {
    capture: true,
  });
  document.removeEventListener("keydown", handleKeyScrollGuard, { capture: true });
};

/**
 * Reference-counted non-mutating scroll lock: pauses page scrolling while
 * leaving the root scrollbar gutter untouched so the fixed navbar and page
 * layout never shrink or jump by even 1px when modals open or close.
 */
export function releaseScrollLock() {
  if (typeof document === "undefined" || lockCount === 0) return;

  lockCount -= 1;
  if (lockCount > 0) return;

  detachListeners();

  if (typeof window !== "undefined" && window.__activeLenis?.start) {
    window.__activeLenis.start();
  }
}

export function acquireScrollLock() {
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    releaseScrollLock();
  };

  if (typeof document === "undefined") return release;

  lockCount += 1;
  if (lockCount === 1) {
    attachListeners();

    if (typeof window !== "undefined" && window.__activeLenis?.stop) {
      window.__activeLenis.stop();
    }
  }

  return release;
}
