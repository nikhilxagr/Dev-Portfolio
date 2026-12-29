import { shouldWarmPortfolioData } from "@/utils/clientCache";
import { getProjects } from "@/services/projects.service";
import { getBlogs } from "@/services/blogs.service";
import { getSiteContent } from "@/services/siteContent.service";
import { getJourneyEntries } from "@/services/journey.service";

/**
 * Route Prefetch Registry
 * Maps lazy-loaded routes to their dynamic import statements.
 */
const routeImportMap = {
  "/about": () => import("@/pages/AboutPage.jsx"),
  "/skills": () => import("@/pages/SkillsPage.jsx"),
  "/projects": () => import("@/pages/ProjectsPage.jsx"),
  "/journey": () => import("@/pages/JourneyPage.jsx"),
  "/blog": () => import("@/pages/BlogPage.jsx"),
  "/services": () => import("@/pages/ServicesPage.jsx"),
  "/contact": () => import("@/pages/ContactPage.jsx"),
  "/support": () => import("@/pages/SupportPage.jsx"),
  "/login": () => import("@/pages/LoginPage.jsx"),
  "/profile": () => import("@/pages/ProfilePage.jsx"),
  "/ai": () => import("@/pages/AIPage.jsx"),
  "/receipts": () => import("@/pages/ReceiptPortalPage.jsx"),
};

const prefetchedRoutes = new Set();

let preloadedAdminDashboard = null;
let adminDashboardPromise = null;

export const preloadAdminDashboard = () => {
  if (preloadedAdminDashboard) {
    return Promise.resolve(preloadedAdminDashboard);
  }
  if (!adminDashboardPromise) {
    adminDashboardPromise = import("@/pages/AdminDashboardPage.jsx")
      .then((mod) => {
        preloadedAdminDashboard = mod.default;
        return mod.default;
      })
      .catch((error) => {
        adminDashboardPromise = null;
        throw error;
      });
  }
  return adminDashboardPromise;
};

export const getPreloadedAdminDashboard = () => preloadedAdminDashboard;

export const prefetchRoute = (path) => {
  if (!path || prefetchedRoutes.has(path)) return;

  let importer = routeImportMap[path];
  if (!importer) {
    if (path.startsWith("/blog/")) {
      importer = () => import("@/pages/BlogDetailsPage.jsx");
    } else if (path.startsWith("/projects/")) {
      importer = () => import("@/pages/ProjectDetailsPage.jsx");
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
 * Preloads remaining lazy route modules & public CMS collections once on initial site visit
 * so navigating or refreshing subsequent pages reads straight from browser/local cache.
 */
export const prefetchAllRoutesIdle = () => {
  if (typeof window === "undefined") return;
  if (!shouldWarmPortfolioData()) return;

  const conn = typeof navigator !== "undefined" ? navigator.connection : null;
  if (conn?.saveData || conn?.effectiveType === "slow-2g" || conn?.effectiveType === "2g") {
    return;
  }

  const idleWarm = () => {
    // Warm remaining lazy detail/secondary routes gently in browser module cache
    prefetchRoute("/blog/url-shortener");
    prefetchRoute("/projects/whatsapp-fullstack-clone");
    prefetchRoute("/support");
    prefetchRoute("/login");
    prefetchRoute("/ai");
    prefetchRoute("/receipts");

    // Warm public API lists into persistent clientCache so every detail & index route works immediately
    Promise.allSettled([
      getSiteContent(),
      getJourneyEntries(),
      getProjects(),
      getBlogs({ includeDrafts: "true" }),
    ]).catch(() => undefined);
  };

  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(idleWarm, { timeout: 2500 });
  } else {
    window.setTimeout(idleWarm, 1200);
  }
};
