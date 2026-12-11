/**
 * Route Prefetch Registry
 * Maps page route paths to their dynamic import statements.
 * Triggers background preloading on link hover or browser idle.
 */
const routeImportMap = {
  "/about": () => import("@/pages/AboutPage.jsx"),
  "/skills": () => import("@/pages/SkillsPage.jsx"),
  "/projects": () => import("@/pages/ProjectsPage.jsx"),
  "/journey": () => import("@/pages/JourneyPage.jsx"),
  "/experiments": () => import("@/pages/ExperimentsPage.jsx"),
  "/security": () => import("@/pages/SecurityPage.jsx"),
  "/terminal": () => import("@/pages/TerminalPage.jsx"),
  "/cyber-tools": () => import("@/pages/CyberToolsPage.jsx"),
  "/dsa-lab": () => import("@/pages/DsaLabPage.jsx"),
  "/experiments/dsa": () => import("@/pages/DsaLabPage.jsx"),
  "/system-design": () => import("@/pages/SystemDesignPage.jsx"),
  "/experiments/system-design": () => import("@/pages/SystemDesignPage.jsx"),
  "/methodology": () => import("@/pages/MethodologyPage.jsx"),
  "/blog": () => import("@/pages/BlogPage.jsx"),
  "/services": () => import("@/pages/ServicesPage.jsx"),
  "/contact": () => import("@/pages/ContactPage.jsx"),
  "/ai": () => import("@/pages/AIPage.jsx"),
  "/support": () => import("@/pages/SupportPage.jsx"),
  "/profile": () => import("@/pages/ProfilePage.jsx"),
};

const prefetchedRoutes = new Set();

/**
 * Trigger dynamic import prefetch for a route path.
 * Safe to call repeatedly — deduplicates prefetch calls.
 */
export const prefetchRoute = (path) => {
  if (!path || prefetchedRoutes.has(path)) return;

  let importer = routeImportMap[path];
  if (!importer) {
    if (path.startsWith("/blog/")) {
      importer = () => import("@/pages/BlogDetailsPage.jsx");
    } else if (path.startsWith("/projects/")) {
      importer = () => import("@/pages/ProjectDetailsPage.jsx");
    } else if (
      path.startsWith("/system-design/") ||
      path.startsWith("/experiments/system-design/")
    ) {
      importer = () => import("@/pages/SystemDesignPage.jsx");
    }
  }

  if (importer) {
    prefetchedRoutes.add(path);
    importer().catch(() => {
      prefetchedRoutes.delete(path);
    });
  }
};

/**
 * Preloads a small allowlist of routes strictly during idle time on capable networks.
 * Disabled as an initial burst on load so critical hero assets and LCP are never starved.
 */
export const prefetchAllRoutesIdle = () => {
  // Intentionally no-op for bulk prefetching on mount:
  // hovering/focusing individual links calls prefetchRoute(path) on demand.
};
