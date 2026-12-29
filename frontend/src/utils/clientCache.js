const CACHE_PREFIX = "portfolio_cache_v1:";
const DEFAULT_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const STALE_REVALIDATE_MS = 5 * 60 * 1000;
export const ADMIN_STALE_MS = 2 * 60 * 1000;
const WARM_FLAG_KEY = "portfolio_warmed_at_v1";

const inFlightMap = new Map();

export const CACHE_KEYS = {
  SITE_CONTENT: "site-content",
  JOURNEY: "journey",
  PROJECTS_LIST: "projects-list",
  FEATURED_PROJECTS: "featured-projects",
  BLOGS_LIST: "blogs-list",
  USER_PROFILE: "user-profile",
  ADMIN_AUTH_VERIFIED: "admin:auth-verified",
  ADMIN_PROJECTS: "admin:projects",
  ADMIN_BLOGS: "admin:blogs",
  ADMIN_JOURNEY: "admin:journey",
  ADMIN_USERS: "admin:users",
  ADMIN_SYSTEM: "admin:system",
  adminOverview: (range = 90) => `admin:overview:${range}`,
  adminContacts: (status = "all") => `admin:contacts:${status}`,
  adminPayments: (range = 90, status = "all", service = "all") =>
    `admin:payments:${range}:${status}:${service}`,
  projectBySlug: (slug) => `project:${String(slug || "").toLowerCase().trim()}`,
  blogBySlug: (slug) => `blog:${String(slug || "").toLowerCase().trim()}`,
};

const isBrowser = () => typeof window !== "undefined";

const evictOldestCacheEntries = () => {
  if (!isBrowser()) return;
  try {
    const entries = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(CACHE_PREFIX)) {
        try {
          const parsed = JSON.parse(window.localStorage.getItem(k) || "{}");
          entries.push({ key: k, ts: Number(parsed?.ts || 0) });
        } catch {
          entries.push({ key: k, ts: 0 });
        }
      }
    }
    entries.sort((a, b) => a.ts - b.ts);
    const removeCount = Math.max(1, Math.ceil(entries.length / 3));
    for (let i = 0; i < removeCount && i < entries.length; i += 1) {
      window.localStorage.removeItem(entries[i].key);
    }
  } catch {
    // ignore cleanup failures
  }
};

export const readCache = (
  key,
  {
    allowExpired = true,
    maxAgeMs = DEFAULT_MAX_AGE_MS,
    staleMs = STALE_REVALIDATE_MS,
  } = {},
) => {
  if (!isBrowser() || !key) return null;
  const fullKey = `${CACHE_PREFIX}${key}`;
  try {
    const raw = window.localStorage.getItem(fullKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !("data" in parsed)) {
      window.localStorage.removeItem(fullKey);
      return null;
    }
    const ts = Number(parsed.ts || 0);
    const age = Date.now() - ts;
    const isStale = age > staleMs;
    if (!allowExpired && age > maxAgeMs) {
      return null;
    }
    return {
      data: parsed.data,
      updatedAt: ts,
      isStale,
    };
  } catch {
    try {
      window.localStorage.removeItem(fullKey);
    } catch {
      // ignore
    }
    return null;
  }
};

export const writeCache = (key, data) => {
  if (!isBrowser() || !key || data === undefined) return false;
  const fullKey = `${CACHE_PREFIX}${key}`;
  const payload = JSON.stringify({ ts: Date.now(), data });
  try {
    window.localStorage.setItem(fullKey, payload);
    return true;
  } catch {
    evictOldestCacheEntries();
    try {
      window.localStorage.setItem(fullKey, payload);
      return true;
    } catch {
      return false;
    }
  }
};

export const removeCache = (key) => {
  if (!isBrowser() || !key) return;
  try {
    window.localStorage.removeItem(`${CACHE_PREFIX}${key}`);
  } catch {
    // ignore
  }
};

export const removeCachesByPrefix = (prefix) => {
  if (!isBrowser() || !prefix) return;
  const fullPrefix = `${CACHE_PREFIX}${prefix}`;
  try {
    const toRemove = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(fullPrefix)) {
        toRemove.push(k);
      }
    }
    toRemove.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // ignore
  }
};

export const clearAdminCaches = () => {
  removeCachesByPrefix("admin:");
};

export const dedupeAsync = (requestKey, fetcher) => {
  if (inFlightMap.has(requestKey)) {
    return inFlightMap.get(requestKey);
  }
  const promise = Promise.resolve()
    .then(fetcher)
    .finally(() => {
      inFlightMap.delete(requestKey);
    });
  inFlightMap.set(requestKey, promise);
  return promise;
};

export const seedProjectSlugCaches = (projects = []) => {
  if (!Array.isArray(projects)) return;
  projects.forEach((proj) => {
    if (proj?.slug) {
      writeCache(CACHE_KEYS.projectBySlug(proj.slug), proj);
    }
  });
};

export const seedBlogSlugCaches = (blogs = []) => {
  if (!Array.isArray(blogs)) return;
  blogs.forEach((blog) => {
    if (blog?.slug) {
      writeCache(CACHE_KEYS.blogBySlug(blog.slug), blog);
    }
  });
};

export const findCachedProjectBySlug = (slug) => {
  if (!slug) return null;
  const direct = readCache(CACHE_KEYS.projectBySlug(slug));
  if (direct?.data) return direct.data;
  const list = readCache(CACHE_KEYS.PROJECTS_LIST);
  if (Array.isArray(list?.data)) {
    return list.data.find((item) => item?.slug === slug) || null;
  }
  return null;
};

export const findCachedBlogBySlug = (slug) => {
  if (!slug) return null;
  const direct = readCache(CACHE_KEYS.blogBySlug(slug));
  if (direct?.data) return direct.data;
  const list = readCache(CACHE_KEYS.BLOGS_LIST);
  if (Array.isArray(list?.data)) {
    return list.data.find((item) => item?.slug === slug) || null;
  }
  return null;
};

export const shouldWarmPortfolioData = () => {
  if (!isBrowser()) return false;
  if (typeof navigator !== "undefined") {
    if (navigator.onLine === false) return false;
    if (navigator.connection?.saveData) return false;
  }
  try {
    const raw = window.sessionStorage.getItem(WARM_FLAG_KEY);
    if (raw && Date.now() - Number(raw) < STALE_REVALIDATE_MS) {
      return false;
    }
    window.sessionStorage.setItem(WARM_FLAG_KEY, String(Date.now()));
  } catch {
    // proceed cleanly if sessionStorage blocked
  }
  return true;
};
