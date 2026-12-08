let lockCount = 0;
let savedState = null;

/**
 * Reference-counted scroll lock that preserves scrollbar width so fixed
 * headers and page content never jump horizontally when modals open or close.
 */
export function acquireScrollLock() {
  if (typeof document === "undefined") return;

  lockCount += 1;
  if (lockCount > 1) return;

  const docEl = document.documentElement;
  const body = document.body;
  const beforeClientWidth = docEl.clientWidth;

  savedState = {
    htmlOverflow: docEl.style.overflow,
    bodyOverflow: body.style.overflow,
    bodyPaddingRight: body.style.paddingRight,
    scrollbarComp: docEl.style.getPropertyValue("--scrollbar-comp"),
  };

  docEl.style.overflow = "hidden";
  body.style.overflow = "hidden";

  // Compensate only if hiding overflow actually collapsed the scrollbar gutter.
  const afterClientWidth = docEl.clientWidth;
  const widthDelta = Math.max(0, afterClientWidth - beforeClientWidth);
  if (widthDelta > 0) {
    const computedPad = parseFloat(window.getComputedStyle(body).paddingRight) || 0;
    body.style.paddingRight = `${computedPad + widthDelta}px`;
    docEl.style.setProperty("--scrollbar-comp", `${widthDelta}px`);
  }

  if (typeof window !== "undefined" && window.__activeLenis?.stop) {
    window.__activeLenis.stop();
  }
}

export function releaseScrollLock() {
  if (typeof document === "undefined" || lockCount === 0) return;

  lockCount -= 1;
  if (lockCount > 0) return;

  const docEl = document.documentElement;
  const body = document.body;

  if (savedState) {
    docEl.style.overflow = savedState.htmlOverflow;
    body.style.overflow = savedState.bodyOverflow;
    body.style.paddingRight = savedState.bodyPaddingRight;
    if (savedState.scrollbarComp) {
      docEl.style.setProperty("--scrollbar-comp", savedState.scrollbarComp);
    } else {
      docEl.style.removeProperty("--scrollbar-comp");
    }
    savedState = null;
  }

  if (typeof window !== "undefined" && window.__activeLenis?.start) {
    window.__activeLenis.start();
  }
}
