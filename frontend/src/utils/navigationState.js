const SCROLL_STORAGE_KEY = "portfolio_nav_scroll_v1";
const PAGE_STATE_STORAGE_KEY = "portfolio_page_state_v1";
const MAX_STORED_SCROLLS = 40;

const scrollByHistoryKey = new Map();
const scrollByRoute = new Map();
const pageStateCache = new Map();
const referrerByPathname = new Map();

let currentHistoryKey = "";
let currentRoute = null;
let previousRoute = null;
let activeScrollSnapshot = { historyKey: "", routeKey: "", y: 0 };
let isRestoringScrollLock = false;
let storageHydrated = false;

const isBrowser = () => typeof window !== "undefined";

const hydrateFromSession = () => {
  if (storageHydrated || !isBrowser()) return;
  storageHydrated = true;
  try {
    const rawScrolls = window.sessionStorage.getItem(SCROLL_STORAGE_KEY);
    if (rawScrolls) {
      const parsed = JSON.parse(rawScrolls);
      if (parsed && typeof parsed === "object") {
        Object.entries(parsed).forEach(([k, v]) => {
          const num = Number(v);
          if (k && Number.isFinite(num) && num >= 0) {
            scrollByRoute.set(k, num);
          }
        });
      }
    }
  } catch {
    // ignore storage errors
  }

  try {
    const rawPages = window.sessionStorage.getItem(PAGE_STATE_STORAGE_KEY);
    if (rawPages) {
      const parsed = JSON.parse(rawPages);
      if (parsed && typeof parsed === "object") {
        Object.entries(parsed).forEach(([k, v]) => {
          if (k && v && typeof v === "object") {
            pageStateCache.set(k, v);
          }
        });
      }
    }
  } catch {
    // ignore storage errors
  }
};

const flushScrollStorage = () => {
  if (!isBrowser()) return;
  try {
    const entries = Array.from(scrollByRoute.entries()).slice(-MAX_STORED_SCROLLS);
    const obj = Object.fromEntries(entries);
    window.sessionStorage.setItem(SCROLL_STORAGE_KEY, JSON.stringify(obj));
  } catch {
    // ignore storage errors
  }
};

const flushPageStateStorage = () => {
  if (!isBrowser()) return;
  try {
    const obj = Object.fromEntries(pageStateCache.entries());
    window.sessionStorage.setItem(PAGE_STATE_STORAGE_KEY, JSON.stringify(obj));
  } catch {
    // ignore storage errors
  }
};

export const getRouteKey = (location) =>
  `${location?.pathname || "/"}${location?.search || ""}`;

export const updateActiveScrollSnapshot = (y) => {
  hydrateFromSession();
  if (isRestoringScrollLock || !currentRoute) return;
  const safeY = Math.max(0, Math.round(Number(y) || 0));
  activeScrollSnapshot = {
    historyKey: currentHistoryKey || "",
    routeKey: currentRoute || "",
    y: safeY,
  };
  if (currentHistoryKey) {
    scrollByHistoryKey.set(currentHistoryKey, safeY);
  }
  scrollByRoute.set(currentRoute, safeY);
  flushScrollStorage();
};

export const prepareRouteTransition = (nextLocation) => {
  hydrateFromSession();
  const nextRouteKey = getRouteKey(nextLocation);
  const nextKey = nextLocation?.key || "";
  const nextPathname = nextLocation?.pathname || "/";

  if (currentRoute === nextRouteKey && currentHistoryKey === nextKey) {
    return;
  }

  isRestoringScrollLock = true;

  if (activeScrollSnapshot.routeKey && activeScrollSnapshot.routeKey !== nextRouteKey) {
    scrollByRoute.set(activeScrollSnapshot.routeKey, activeScrollSnapshot.y);
    if (activeScrollSnapshot.historyKey) {
      scrollByHistoryKey.set(activeScrollSnapshot.historyKey, activeScrollSnapshot.y);
    }
    flushScrollStorage();
  }

  if (currentRoute && currentRoute !== nextRouteKey) {
    previousRoute = currentRoute;
    referrerByPathname.set(nextPathname, currentRoute);
  }
  currentRoute = nextRouteKey;
  currentHistoryKey = nextKey;
};

export const releaseScrollTransitionLock = () => {
  isRestoringScrollLock = false;
  if (isBrowser()) {
    activeScrollSnapshot = {
      historyKey: currentHistoryKey || "",
      routeKey: currentRoute || "",
      y: Math.max(0, Math.round(window.scrollY || 0)),
    };
  }
};

export const getSavedScrollPosition = (historyKey, routeKey) => {
  hydrateFromSession();
  if (historyKey && scrollByHistoryKey.has(historyKey)) {
    return scrollByHistoryKey.get(historyKey);
  }
  if (routeKey && scrollByRoute.has(routeKey)) {
    return scrollByRoute.get(routeKey);
  }
  return null;
};

export const hasSavedScrollPosition = (historyKey, routeKey) =>
  getSavedScrollPosition(historyKey, routeKey) !== null;

const isCollectionRouteMatch = (route, targetPrefix) => {
  if (!route || !targetPrefix) return false;
  return (
    route === targetPrefix ||
    route.startsWith(`${targetPrefix}?`) ||
    route.startsWith(`${targetPrefix}#`)
  );
};

export const getReferrerForPathname = (pathname) =>
  referrerByPathname.get(pathname) || previousRoute || "";

export const didComeFromPathPrefix = (currentPathname, prefix) => {
  const from = referrerByPathname.get(currentPathname) || "";
  return Boolean(isCollectionRouteMatch(from, prefix) && from !== currentPathname);
};

export const handleBackToCollectionClick = (
  event,
  navigate,
  currentPathname,
  targetPrefix,
  fallbackPath,
) => {
  if (event?.preventDefault) {
    event.preventDefault();
  }
  if (
    didComeFromPathPrefix(currentPathname, targetPrefix) &&
    isBrowser() &&
    window.history.state?.idx > 0
  ) {
    navigate(-1);
    return;
  }
  const savedTarget = getReferrerForPathname(currentPathname);
  const resolvedFallback = isCollectionRouteMatch(savedTarget, targetPrefix)
    ? savedTarget
    : fallbackPath;
  navigate(resolvedFallback, { state: { restoreScroll: true } });
};

export const readPageState = (pageKey, fallback = {}) => {
  hydrateFromSession();
  if (!pageKey || !pageStateCache.has(pageKey)) {
    return fallback;
  }
  const saved = pageStateCache.get(pageKey);
  return { ...fallback, ...saved };
};

export const writePageState = (pageKey, stateValue) => {
  hydrateFromSession();
  if (!pageKey || !stateValue || typeof stateValue !== "object") return;
  pageStateCache.set(pageKey, stateValue);
  flushPageStateStorage();
};
