import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { Helmet } from "react-helmet-async";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  CloudSun,
  Compass,
  CreditCard,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  RefreshCcw,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";
import LoadingState from "@/components/ui/LoadingState";
import ErrorState from "@/components/ui/ErrorState";
import ThemeToggleButton from "@/components/ui/ThemeToggleButton";
import SegmentedHamburgerIcon from "@/components/ui/SegmentedHamburgerIcon";
import { useTheme } from "@/context/ThemeContext";
import { lazyWithRetry } from "@/utils/lazyWithRetry";
import AdminConfirmDialog from "@/components/admin/AdminConfirmDialog";
import AdminOverviewTab from "@/components/admin/AdminOverviewTab";
import { acquireScrollLock, releaseScrollLock } from "@/utils/scrollLock";
import AdminSiteContentTab from "@/components/admin/AdminSiteContentTab";
import AdminSeasonTab from "@/components/admin/AdminSeasonTab";

const AdminMobileNavOverlay = lazyWithRetry(
  () => import("@/components/admin/AdminMobileNavOverlay"),
);
const prefetchAdminMobileNav = () =>
  import("@/components/admin/AdminMobileNavOverlay");
import AdminProjectsTab from "@/components/admin/AdminProjectsTab";
import AdminBlogsTab from "@/components/admin/AdminBlogsTab";
import AdminJourneyTab from "@/components/admin/AdminJourneyTab";
import AdminUsersTab from "@/components/admin/AdminUsersTab";
import AdminMessagesTab from "@/components/admin/AdminMessagesTab";
import AdminPaymentsTab from "@/components/admin/AdminPaymentsTab";
import {
  broadcastSiteContentSync,
  useSiteContent,
} from "@/context/SiteContentContext";
import {
  ADMIN_STALE_MS,
  CACHE_KEYS,
  readCache,
  removeCache,
  removeCachesByPrefix,
  writeCache,
} from "@/utils/clientCache";
import {
  DEFAULT_SEASON_SETTINGS,
  normalizeSeasonSettings,
} from "@/constants/seasonConfig";
import {
  DEFAULT_NEW_YEAR_SETTINGS,
  normalizeNewYearSettings,
} from "@/constants/celebrationConfig";
import { SIGNATURE_PROJECTS } from "@/data/projectsData";
import { BLOG_POSTS } from "@/data/blogsData";
import { journeyData as STATIC_JOURNEY_DATA } from "@/data/journeyData";
import { mergeStaticAndApiContent } from "@/services/contentMerge";
import { getErrorMessage } from "@/services/api";
import { toSlug } from "@/utils/slugify";
import {
  createAdminBlog,
  createAdminJourney,
  createAdminProject,
  deleteAdminBlog,
  deleteAdminContact,
  deleteAdminJourney,
  deleteAdminProject,
  deleteAdminUser,
  getAdminBlogs,
  getAdminContacts,
  getAdminJourney,
  getAdminOverview,
  getAdminPaymentsHistory,
  getAdminProjects,
  getAdminSystemStatus,
  getAdminUsers,
  markAdminContactAsRead,
  updateAdminBlog,
  updateAdminJourney,
  updateAdminProject,
  updateAdminSiteContent,
  updateAdminUser,
} from "@/services/admin.service";
import { getStoredAdminUser, logoutAdmin } from "@/services/auth.service";

const RANGE_OPTIONS = [7, 30, 90];
const VALID_PANELS = new Set([
  "overview",
  "site",
  "seasons",
  "projects",
  "blogs",
  "journey",
  "users",
  "messages",
  "payments",
  "system",
]);
const MotionDiv = motion.div;
const MotionSpan = motion.span;
const ADMIN_EASE = [0.22, 1, 0.36, 1];

const PAYMENT_STATUS_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { value: "paid", label: "Paid" },
  { value: "created", label: "Created" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

const PAYMENT_SERVICE_OPTIONS = [
  { value: "all", label: "All Services" },
  { value: "support", label: "Support Contributions" },
];

const DEFAULT_STATUS_COUNTS = {
  created: 0,
  paid: 0,
  failed: 0,
  refunded: 0,
};

const createInitialProjectForm = () => ({
  title: "",
  slug: "",
  seoTitle: "",
  metaDescription: "",
  tagline: "",
  description: "",
  overview: "",
  category: "Full Stack",
  projectType: "Solo",
  techStack: "",
  role: "",
  outcome: "",
  githubUrl: "",
  liveDemoUrl: "",
  apkUrl: "",
  imageUrl: "",
  problemStatement: "",
  solutionSummary: "",
  featured: false,
  status: "published",
});

const createInitialBlogForm = () => ({
  title: "",
  slug: "",
  seoTitle: "",
  metaDescription: "",
  subtitle: "",
  category: "System Design",
  readTime: "5 min read",
  url: "",
  status: "published",
  excerpt: "",
  content: "",
  tags: "",
  imageUrl: "",
});

const parseCommaList = (value) =>
  String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatCount = (value) =>
  new Intl.NumberFormat("en-IN").format(Number(value) || 0);

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatPercent = (value) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return "—";
  return `${Math.round(parsed)}%`;
};

const formatUptime = (value) => {
  const seconds = Number(value);
  if (!Number.isFinite(seconds) || seconds <= 0) return "—";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
};

const formatShortId = (value) => {
  if (!value) return "—";
  const text = String(value);
  if (text.length <= 14) return text;
  return `${text.slice(0, 8)}...${text.slice(-4)}`;
};

const getPaymentBadgeClasses = (status) => {
  switch (String(status || "").toLowerCase()) {
    case "paid":
      return "border-emerald-600/25 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400";
    case "failed":
      return "border-rose-500/25 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300";
    case "refunded":
      return "border-amber-500/25 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300";
    default:
      return "border-black/[0.08] bg-slate-100 text-slate-700 dark:border-white/[0.1] dark:bg-[#1a1e28] dark:text-[#a3a9b8]";
  }
};

const mergeProjectList = (staticList = [], apiList = []) => {
  const map = new Map();

  staticList.forEach((item) => {
    const key = String(item.slug || "").toLowerCase();
    if (key) {
      map.set(key, { ...item, status: item.status || "published" });
    }
  });

  apiList.forEach((doc) => {
    const key = String(doc.slug || "").toLowerCase();
    if (!key) return;
    const existing = map.get(key);
    if (existing) {
      map.set(key, mergeStaticAndApiContent(existing, doc));
    } else {
      map.set(key, doc);
    }
  });

  return Array.from(map.values());
};

const mergeBlogList = (staticList = [], apiList = []) => {
  const map = new Map();

  staticList.forEach((item) => {
    const key = String(item.slug || "").toLowerCase();
    if (key) {
      map.set(key, { ...item, status: item.status || "published" });
    }
  });

  apiList.forEach((doc) => {
    const key = String(doc.slug || "").toLowerCase();
    if (!key) return;
    const existing = map.get(key);
    if (existing) {
      map.set(key, mergeStaticAndApiContent(existing, doc));
    } else {
      map.set(key, doc);
    }
  });

  return Array.from(map.values());
};

const mergeAdminJourneyList = (staticList = [], apiList = []) => {
  const map = new Map();

  staticList.forEach((item) => {
    const key = String(item.entryId || item.id || "").toLowerCase();
    if (key) {
      map.set(key, { ...item, entryId: item.id, status: item.status || "published" });
    }
  });

  apiList.forEach((doc) => {
    const key = String(doc.entryId || doc.id || "").toLowerCase();
    if (!key) return;
    const existing = map.get(key) || {};
    map.set(key, {
      ...existing,
      ...doc,
      id: existing.id || doc.entryId || doc._id,
      entryId: doc.entryId || existing.id,
      details:
        doc.details && Object.keys(doc.details).length > 0
          ? { ...(existing.details || {}), ...doc.details }
          : existing.details,
    });
  });

  return Array.from(map.values()).sort((a, b) => {
    if ((a.year || 0) !== (b.year || 0)) return (b.year || 0) - (a.year || 0);
    return String(b.duration || "").localeCompare(String(a.duration || ""));
  });
};

const buildPaymentHistoryPayload = (res, range) => {
  const payload = res?.data || {};
  const items = Array.isArray(payload)
    ? payload
    : Array.isArray(payload.items)
      ? payload.items
      : [];
  const meta = res?.meta || {
    rangeDays: payload.rangeDays || range,
    totalCount: payload.totalCount ?? items.length,
    paidRevenueInr: payload.paidRevenueInr || 0,
    statusCounts: payload.statusCounts || DEFAULT_STATUS_COUNTS,
  };
  return { items, meta };
};

const readInitialProjects = () => {
  const adminCached = readCache(CACHE_KEYS.ADMIN_PROJECTS, {
    staleMs: ADMIN_STALE_MS,
  })?.data;
  if (Array.isArray(adminCached)) {
    return mergeProjectList(SIGNATURE_PROJECTS, adminCached);
  }
  const publicCached = readCache(CACHE_KEYS.PROJECTS_LIST)?.data;
  if (Array.isArray(publicCached) && publicCached.length > 0) {
    return mergeProjectList(SIGNATURE_PROJECTS, publicCached);
  }
  return SIGNATURE_PROJECTS;
};

const readInitialBlogs = () => {
  const adminCached = readCache(CACHE_KEYS.ADMIN_BLOGS, {
    staleMs: ADMIN_STALE_MS,
  })?.data;
  if (Array.isArray(adminCached)) {
    return mergeBlogList(BLOG_POSTS, adminCached);
  }
  const publicCached = readCache(CACHE_KEYS.BLOGS_LIST)?.data;
  if (Array.isArray(publicCached) && publicCached.length > 0) {
    return mergeBlogList(BLOG_POSTS, publicCached);
  }
  return BLOG_POSTS;
};

const readInitialJourney = () => {
  const adminCached = readCache(CACHE_KEYS.ADMIN_JOURNEY, {
    staleMs: ADMIN_STALE_MS,
  })?.data;
  if (Array.isArray(adminCached)) {
    return mergeAdminJourneyList(STATIC_JOURNEY_DATA, adminCached);
  }
  const publicCached = readCache(CACHE_KEYS.JOURNEY)?.data;
  if (Array.isArray(publicCached) && publicCached.length > 0) {
    return mergeAdminJourneyList(STATIC_JOURNEY_DATA, publicCached);
  }
  return STATIC_JOURNEY_DATA;
};

const AdminDashboardPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const prefersReducedMotion = useReducedMotion();
  const { isDark } = useTheme();
  const adminUser = getStoredAdminUser();
  const { sections, refreshSiteContent } = useSiteContent();

  const tabParam = searchParams.get("tab");
  const activePanel = VALID_PANELS.has(tabParam) ? tabParam : "overview";
  const rangeParam = Number(searchParams.get("range"));
  const rangeDays = RANGE_OPTIONS.includes(rangeParam) ? rangeParam : 90;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileNavMounted, setMobileNavMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(() =>
    typeof window !== "undefined" ? window.scrollY > 8 : false,
  );
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [contactStatus, setContactStatus] = useState("all");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("all");
  const [paymentServiceFilter, setPaymentServiceFilter] = useState("all");

  const [projectSearch, setProjectSearch] = useState("");
  const [projectCategoryFilter, setProjectCategoryFilter] = useState("All");
  const [showProjectFormModal, setShowProjectFormModal] = useState(false);
  const [showBlogFormModal, setShowBlogFormModal] = useState(false);

  const [overview, setOverview] = useState(
    () =>
      readCache(CACHE_KEYS.adminOverview(rangeDays), {
        staleMs: ADMIN_STALE_MS,
      })?.data || null,
  );
  const [overviewLoading, setOverviewLoading] = useState(
    () =>
      !readCache(CACHE_KEYS.adminOverview(rangeDays), {
        staleMs: ADMIN_STALE_MS,
      })?.data,
  );
  const [overviewError, setOverviewError] = useState("");

  const [projects, setProjects] = useState(readInitialProjects);
  const [blogs, setBlogs] = useState(readInitialBlogs);
  const [milestones, setMilestones] = useState(readInitialJourney);
  const [contentLoading, setContentLoading] = useState(false);

  const [users, setUsers] = useState(() => {
    const cached = readCache(CACHE_KEYS.ADMIN_USERS, {
      staleMs: ADMIN_STALE_MS,
    })?.data;
    return Array.isArray(cached) ? cached : [];
  });
  const [usersLoading, setUsersLoading] = useState(() => {
    const cached = readCache(CACHE_KEYS.ADMIN_USERS, {
      staleMs: ADMIN_STALE_MS,
    })?.data;
    return !Array.isArray(cached);
  });
  const [usersError, setUsersError] = useState("");

  const [contacts, setContacts] = useState(() => {
    const cached = readCache(CACHE_KEYS.adminContacts("all"), {
      staleMs: ADMIN_STALE_MS,
    })?.data;
    return Array.isArray(cached) ? cached : [];
  });
  const [contactsLoading, setContactsLoading] = useState(() => {
    const cached = readCache(CACHE_KEYS.adminContacts("all"), {
      staleMs: ADMIN_STALE_MS,
    })?.data;
    return !Array.isArray(cached);
  });
  const [contactsError, setContactsError] = useState("");

  const [paymentHistory, setPaymentHistory] = useState(() => {
    const cached = readCache(
      CACHE_KEYS.adminPayments(rangeDays, "all", "all"),
      { staleMs: ADMIN_STALE_MS },
    )?.data;
    return Array.isArray(cached?.items) ? cached.items : [];
  });
  const [paymentMeta, setPaymentMeta] = useState(
    () =>
      readCache(CACHE_KEYS.adminPayments(rangeDays, "all", "all"), {
        staleMs: ADMIN_STALE_MS,
      })?.data?.meta || {
        rangeDays,
        totalCount: 0,
        paidRevenueInr: 0,
        statusCounts: DEFAULT_STATUS_COUNTS,
      },
  );
  const [paymentsLoading, setPaymentsLoading] = useState(() => {
    const cached = readCache(
      CACHE_KEYS.adminPayments(rangeDays, "all", "all"),
      { staleMs: ADMIN_STALE_MS },
    )?.data;
    return !Array.isArray(cached?.items);
  });
  const [paymentsError, setPaymentsError] = useState("");

  const [systemStatus, setSystemStatus] = useState(
    () =>
      readCache(CACHE_KEYS.ADMIN_SYSTEM, {
        staleMs: ADMIN_STALE_MS,
      })?.data || null,
  );
  const [systemLoading, setSystemLoading] = useState(
    () =>
      !readCache(CACHE_KEYS.ADMIN_SYSTEM, {
        staleMs: ADMIN_STALE_MS,
      })?.data,
  );
  const [systemError, setSystemError] = useState("");

  const [projectForm, setProjectForm] = useState(createInitialProjectForm);
  const [editingProjectKey, setEditingProjectKey] = useState("");
  const [blogForm, setBlogForm] = useState(createInitialBlogForm);
  const [editingBlogKey, setEditingBlogKey] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [bgSyncCount, setBgSyncCount] = useState(0);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");

  const hasOverviewRef = useRef(Boolean(overview));
  const hasPaymentsRef = useRef(paymentHistory.length > 0);
  const hasUsersRef = useRef(users.length > 0);
  const hasContactsRef = useRef(contacts.length > 0);
  const hasSystemRef = useRef(Boolean(systemStatus));

  useEffect(() => {
    hasOverviewRef.current = Boolean(overview);
    hasPaymentsRef.current = paymentHistory.length > 0;
    hasUsersRef.current = users.length > 0;
    hasContactsRef.current = contacts.length > 0;
    hasSystemRef.current = Boolean(systemStatus);
  }, [contacts.length, overview, paymentHistory.length, systemStatus, users.length]);

  const handleAuthFailure = useCallback(() => {
    logoutAdmin();
    navigate("/admin/login", { replace: true });
  }, [navigate]);

  const loadOverview = useCallback(
    async ({ range = rangeDays, force = false, useLoader } = {}) => {
      const cacheKey = CACHE_KEYS.adminOverview(range);
      const cached = readCache(cacheKey, { staleMs: ADMIN_STALE_MS });

      if (cached?.data) {
        setOverview(cached.data);
        setOverviewError("");
        setOverviewLoading(false);
        if (!force && !cached.isStale) {
          return cached.data;
        }
      }

      const showLoader =
        typeof useLoader === "boolean"
          ? useLoader
          : !cached?.data && !hasOverviewRef.current;
      if (showLoader) setOverviewLoading(true);
      setBgSyncCount((c) => c + 1);
      setOverviewError("");
      try {
        const res = await getAdminOverview({ range });
        const nextOverview = res.data || null;
        setOverview(nextOverview);
        if (nextOverview) {
          writeCache(cacheKey, nextOverview);
        }
        return nextOverview;
      } catch (err) {
        if (err?.response?.status === 401) {
          handleAuthFailure();
          return null;
        }
        if (!cached?.data && !hasOverviewRef.current) {
          setOverviewError(getErrorMessage(err, "Unable to load admin overview."));
        }
        return null;
      } finally {
        setBgSyncCount((c) => Math.max(0, c - 1));
        if (showLoader) setOverviewLoading(false);
      }
    },
    [handleAuthFailure, rangeDays],
  );

  const loadPayments = useCallback(
    async ({
      range = rangeDays,
      status = paymentStatusFilter,
      service = paymentServiceFilter,
      force = false,
      useLoader,
    } = {}) => {
      const normalizedStatus = status || "all";
      const normalizedService = service || "all";
      const cacheKey = CACHE_KEYS.adminPayments(
        range,
        normalizedStatus,
        normalizedService,
      );
      const cached = readCache(cacheKey, { staleMs: ADMIN_STALE_MS });

      if (cached?.data && Array.isArray(cached.data.items)) {
        setPaymentHistory(cached.data.items);
        if (cached.data.meta) {
          setPaymentMeta(cached.data.meta);
        }
        setPaymentsError("");
        setPaymentsLoading(false);
        if (!force && !cached.isStale) {
          return cached.data;
        }
      }

      const showLoader =
        typeof useLoader === "boolean"
          ? useLoader
          : !cached?.data && !hasPaymentsRef.current;
      if (showLoader) setPaymentsLoading(true);
      setBgSyncCount((c) => c + 1);
      setPaymentsError("");
      try {
        const res = await getAdminPaymentsHistory({
          range,
          status: normalizedStatus === "all" ? undefined : normalizedStatus,
          service: normalizedService === "all" ? undefined : normalizedService,
          limit: 100,
        });
        const formatted = buildPaymentHistoryPayload(res, range);
        setPaymentHistory(formatted.items);
        setPaymentMeta(formatted.meta);
        writeCache(cacheKey, formatted);
        return formatted;
      } catch (err) {
        if (err?.response?.status === 401) {
          handleAuthFailure();
          return null;
        }
        if (!cached?.data && !hasPaymentsRef.current) {
          setPaymentsError(getErrorMessage(err, "Unable to load payments."));
        }
        return null;
      } finally {
        setBgSyncCount((c) => Math.max(0, c - 1));
        if (showLoader) setPaymentsLoading(false);
      }
    },
    [handleAuthFailure, paymentServiceFilter, paymentStatusFilter, rangeDays],
  );

  const loadProjects = useCallback(
    async ({ force = false, useLoader = false } = {}) => {
      const cached = readCache(CACHE_KEYS.ADMIN_PROJECTS, {
        staleMs: ADMIN_STALE_MS,
      });
      if (cached && Array.isArray(cached.data)) {
        setProjects(mergeProjectList(SIGNATURE_PROJECTS, cached.data));
        setContentLoading(false);
        if (!force && !cached.isStale) {
          return cached.data;
        }
      }

      if (useLoader) setContentLoading(true);
      setBgSyncCount((c) => c + 1);
      try {
        const projRes = await getAdminProjects({ limit: 100 });
        if (Array.isArray(projRes?.data)) {
          writeCache(CACHE_KEYS.ADMIN_PROJECTS, projRes.data);
          setProjects(mergeProjectList(SIGNATURE_PROJECTS, projRes.data));
        }
        return projRes?.data || [];
      } catch (err) {
        if (err?.response?.status === 401) {
          handleAuthFailure();
        }
        return null;
      } finally {
        setBgSyncCount((c) => Math.max(0, c - 1));
        if (useLoader) setContentLoading(false);
      }
    },
    [handleAuthFailure],
  );

  const loadBlogs = useCallback(
    async ({ force = false, useLoader = false } = {}) => {
      const cached = readCache(CACHE_KEYS.ADMIN_BLOGS, {
        staleMs: ADMIN_STALE_MS,
      });
      if (cached && Array.isArray(cached.data)) {
        setBlogs(mergeBlogList(BLOG_POSTS, cached.data));
        setContentLoading(false);
        if (!force && !cached.isStale) {
          return cached.data;
        }
      }

      if (useLoader) setContentLoading(true);
      setBgSyncCount((c) => c + 1);
      try {
        const blogRes = await getAdminBlogs({ limit: 100 });
        if (Array.isArray(blogRes?.data)) {
          writeCache(CACHE_KEYS.ADMIN_BLOGS, blogRes.data);
          setBlogs(mergeBlogList(BLOG_POSTS, blogRes.data));
        }
        return blogRes?.data || [];
      } catch (err) {
        if (err?.response?.status === 401) {
          handleAuthFailure();
        }
        return null;
      } finally {
        setBgSyncCount((c) => Math.max(0, c - 1));
        if (useLoader) setContentLoading(false);
      }
    },
    [handleAuthFailure],
  );

  const loadJourney = useCallback(
    async ({ force = false, useLoader = false } = {}) => {
      const cached = readCache(CACHE_KEYS.ADMIN_JOURNEY, {
        staleMs: ADMIN_STALE_MS,
      });
      if (cached && Array.isArray(cached.data)) {
        setMilestones(mergeAdminJourneyList(STATIC_JOURNEY_DATA, cached.data));
        setContentLoading(false);
        if (!force && !cached.isStale) {
          return cached.data;
        }
      }

      if (useLoader) setContentLoading(true);
      setBgSyncCount((c) => c + 1);
      try {
        const journeyRes = await getAdminJourney({ limit: 100 });
        if (Array.isArray(journeyRes?.data)) {
          writeCache(CACHE_KEYS.ADMIN_JOURNEY, journeyRes.data);
          setMilestones(mergeAdminJourneyList(STATIC_JOURNEY_DATA, journeyRes.data));
        }
        return journeyRes?.data || [];
      } catch (err) {
        if (err?.response?.status === 401) {
          handleAuthFailure();
        }
        return null;
      } finally {
        setBgSyncCount((c) => Math.max(0, c - 1));
        if (useLoader) setContentLoading(false);
      }
    },
    [handleAuthFailure],
  );

  const loadUsers = useCallback(
    async ({ force = false, useLoader } = {}) => {
      const cached = readCache(CACHE_KEYS.ADMIN_USERS, {
        staleMs: ADMIN_STALE_MS,
      });
      if (cached && Array.isArray(cached.data)) {
        setUsers(cached.data);
        setUsersError("");
        setUsersLoading(false);
        if (!force && !cached.isStale) {
          return cached.data;
        }
      }

      const showLoader =
        typeof useLoader === "boolean"
          ? useLoader
          : !cached?.data && !hasUsersRef.current;
      if (showLoader) setUsersLoading(true);
      setBgSyncCount((c) => c + 1);
      setUsersError("");
      try {
        const res = await getAdminUsers({ limit: 100 });
        const list = res.data || [];
        setUsers(list);
        writeCache(CACHE_KEYS.ADMIN_USERS, list);
        return list;
      } catch (err) {
        if (err?.response?.status === 401) {
          handleAuthFailure();
          return null;
        }
        if (!cached?.data && !hasUsersRef.current) {
          setUsersError(getErrorMessage(err, "Unable to load registered users."));
        }
        return null;
      } finally {
        setBgSyncCount((c) => Math.max(0, c - 1));
        if (showLoader) setUsersLoading(false);
      }
    },
    [handleAuthFailure],
  );

  const loadContacts = useCallback(
    async ({ status = contactStatus, force = false, useLoader } = {}) => {
      const normalizedStatus = status || "all";
      const cacheKey = CACHE_KEYS.adminContacts(normalizedStatus);
      const cached = readCache(cacheKey, { staleMs: ADMIN_STALE_MS });

      if (cached && Array.isArray(cached.data)) {
        setContacts(cached.data);
        setContactsError("");
        setContactsLoading(false);
        if (!force && !cached.isStale) {
          return cached.data;
        }
      }

      const showLoader =
        typeof useLoader === "boolean"
          ? useLoader
          : !cached?.data && !hasContactsRef.current;
      if (showLoader) setContactsLoading(true);
      setBgSyncCount((c) => c + 1);
      setContactsError("");
      try {
        const res = await getAdminContacts({ status: normalizedStatus, limit: 100 });
        const list = res.data || [];
        setContacts(list);
        writeCache(cacheKey, list);
        return list;
      } catch (err) {
        if (err?.response?.status === 401) {
          handleAuthFailure();
          return null;
        }
        if (!cached?.data && !hasContactsRef.current) {
          setContactsError(getErrorMessage(err, "Unable to load messages."));
        }
        return null;
      } finally {
        setBgSyncCount((c) => Math.max(0, c - 1));
        if (showLoader) setContactsLoading(false);
      }
    },
    [contactStatus, handleAuthFailure],
  );

  const loadSystem = useCallback(
    async ({ force = false, useLoader } = {}) => {
      const cached = readCache(CACHE_KEYS.ADMIN_SYSTEM, {
        staleMs: ADMIN_STALE_MS,
      });
      if (cached?.data) {
        setSystemStatus(cached.data);
        setSystemError("");
        setSystemLoading(false);
        if (!force && !cached.isStale) {
          return cached.data;
        }
      }

      const showLoader =
        typeof useLoader === "boolean"
          ? useLoader
          : !cached?.data && !hasSystemRef.current;
      if (showLoader) setSystemLoading(true);
      setBgSyncCount((c) => c + 1);
      setSystemError("");
      try {
        const res = await getAdminSystemStatus();
        const statusData = res.data || null;
        setSystemStatus(statusData);
        if (statusData) {
          writeCache(CACHE_KEYS.ADMIN_SYSTEM, statusData);
        }
        return statusData;
      } catch (err) {
        if (err?.response?.status === 401) {
          handleAuthFailure();
          return null;
        }
        if (!cached?.data && !hasSystemRef.current) {
          setSystemError(getErrorMessage(err, "Unable to load system status."));
        }
        return null;
      } finally {
        setBgSyncCount((c) => Math.max(0, c - 1));
        if (showLoader) setSystemLoading(false);
      }
    },
    [handleAuthFailure],
  );

  // Sync only the currently active panel on navigation, filter change, or refresh
  useEffect(() => {
    switch (activePanel) {
      case "overview":
        loadOverview({ range: rangeDays }).catch(() => undefined);
        break;
      case "site":
      case "seasons": {
        const siteCache = readCache(CACHE_KEYS.SITE_CONTENT, {
          staleMs: ADMIN_STALE_MS,
        });
        if (!siteCache || siteCache.isStale) {
          refreshSiteContent().catch(() => undefined);
        }
        break;
      }
      case "projects":
        loadProjects().catch(() => undefined);
        break;
      case "blogs":
        loadBlogs().catch(() => undefined);
        break;
      case "journey":
        loadJourney().catch(() => undefined);
        break;
      case "users":
        loadUsers().catch(() => undefined);
        break;
      case "messages":
        loadContacts({ status: contactStatus }).catch(() => undefined);
        break;
      case "payments":
        loadPayments({
          range: rangeDays,
          status: paymentStatusFilter,
          service: paymentServiceFilter,
        }).catch(() => undefined);
        break;
      case "system":
        loadSystem().catch(() => undefined);
        break;
      default:
        break;
    }
  }, [
    activePanel,
    contactStatus,
    loadBlogs,
    loadContacts,
    loadJourney,
    loadOverview,
    loadPayments,
    loadProjects,
    loadSystem,
    loadUsers,
    paymentServiceFilter,
    paymentStatusFilter,
    rangeDays,
    refreshSiteContent,
  ]);

  // Populate uncached overview badges/system dot quietly at idle without reloading active tab
  useEffect(() => {
    const hasOverviewCached = Boolean(
      readCache(CACHE_KEYS.adminOverview(rangeDays), {
        staleMs: ADMIN_STALE_MS,
      })?.data,
    );
    const hasSystemCached = Boolean(
      readCache(CACHE_KEYS.ADMIN_SYSTEM, { staleMs: ADMIN_STALE_MS })?.data,
    );
    if (hasOverviewCached && hasSystemCached) return undefined;

    const timer = window.setTimeout(() => {
      if (!hasOverviewCached && activePanel !== "overview") {
        loadOverview({ range: rangeDays, useLoader: false }).catch(() => undefined);
      }
      if (!hasSystemCached && activePanel !== "system") {
        loadSystem({ useLoader: false }).catch(() => undefined);
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, [activePanel, loadOverview, loadSystem, rangeDays]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(""), 4500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    let scrolled = window.scrollY > 8;
    const onScroll = () => {
      const next = window.scrollY > 8;
      if (next !== scrolled) {
        scrolled = next;
        setIsScrolled(next);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    acquireScrollLock();
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      releaseScrollLock();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);

  const panelLabels = useMemo(
    () => ({
      overview: "Overview",
      site: "Site Content",
      seasons: "Seasons",
      projects: "Projects",
      blogs: "Blogs",
      journey: "Journey",
      users: "Users",
      messages: "Enquiries",
      payments: "Payments",
      system: "System",
    }),
    [],
  );

  const refreshActivePanel = async () => {
    setRefreshing(true);
    setActionError("");
    try {
      switch (activePanel) {
        case "overview":
          await Promise.allSettled([
            loadOverview({ range: rangeDays, force: true, useLoader: false }),
            refreshSiteContent(),
          ]);
          break;
        case "site":
        case "seasons":
          await refreshSiteContent();
          break;
        case "projects":
          await loadProjects({ force: true, useLoader: false });
          break;
        case "blogs":
          await loadBlogs({ force: true, useLoader: false });
          break;
        case "journey":
          await loadJourney({ force: true, useLoader: false });
          break;
        case "users":
          await loadUsers({ force: true, useLoader: false });
          break;
        case "messages":
          await loadContacts({
            status: contactStatus,
            force: true,
            useLoader: false,
          });
          break;
        case "payments":
          await loadPayments({
            range: rangeDays,
            status: paymentStatusFilter,
            service: paymentServiceFilter,
            force: true,
            useLoader: false,
          });
          break;
        case "system":
          await loadSystem({ force: true, useLoader: false });
          break;
        default:
          break;
      }
      setNotice(`Synced ${panelLabels[activePanel] || "section"} from server.`);
    } finally {
      setRefreshing(false);
    }
  };

  // --- Site Content Handlers ---
  const handleSaveSiteSection = async (partialSections) => {
    setSubmitting(true);
    setActionError("");
    setNotice("");
    try {
      const response = await updateAdminSiteContent(partialSections);
      const savedSections = response?.data?.sections || {
        ...(sections || {}),
        ...(partialSections || {}),
      };
      writeCache(CACHE_KEYS.SITE_CONTENT, savedSections);
      await refreshSiteContent();
      broadcastSiteContentSync(savedSections);
      if (partialSections?.season) {
        setNotice(
          partialSections.season.enabled === false
            ? "Seasonal effects turned off across the live portfolio."
            : "Seasonal ambience published to live portfolio.",
        );
      } else if (partialSections?.newYear) {
        setNotice(
          partialSections.newYear.enabled === false
            ? "New Year greeting popup turned off across the live portfolio."
            : "New Year greeting popup published to live portfolio.",
        );
      } else {
        setNotice("Site content saved and pushed to live portfolio.");
      }
    } catch (err) {
      if (err?.response?.status === 401) {
        handleAuthFailure();
        return;
      }
      setActionError(getErrorMessage(err, "Unable to update site content."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleSeasonEnabled = async (nextEnabled) => {
    const base = normalizeSeasonSettings(sections?.season || DEFAULT_SEASON_SETTINGS);
    await handleSaveSiteSection({
      season: {
        ...base,
        enabled: nextEnabled,
      },
    });
  };

  const handleToggleNewYearEnabled = async (nextEnabled) => {
    const base = normalizeNewYearSettings(
      sections?.newYear || DEFAULT_NEW_YEAR_SETTINGS,
    );
    await handleSaveSiteSection({
      newYear: {
        ...base,
        enabled: nextEnabled,
      },
    });
  };

  // --- Project Handlers ---
  const resetProjectForm = () => {
    setProjectForm(createInitialProjectForm());
    setEditingProjectKey("");
    setShowProjectFormModal(false);
  };

  const updateProjectField = (field) => (event) => {
    const value =
      field === "featured" ? event.target.checked : event.target.value;
    setProjectForm((prev) => ({ ...prev, [field]: value }));
  };

  const submitProject = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setActionError("");
    setNotice("");

    try {
      const techStack = parseCommaList(projectForm.techStack);
      if (techStack.length === 0) {
        setActionError("Tech stack requires at least one item.");
        setSubmitting(false);
        return;
      }

      const normalizedSlug = toSlug(projectForm.slug);
      const payload = {
        title: projectForm.title.trim(),
        ...(normalizedSlug ? { slug: normalizedSlug } : {}),
        seoTitle: projectForm.seoTitle.trim(),
        metaDescription: projectForm.metaDescription.trim(),
        subtitle: projectForm.tagline.trim(),
        tagline: projectForm.tagline.trim(),
        description: projectForm.description.trim(),
        overview: projectForm.overview.trim(),
        category: projectForm.category,
        projectType: projectForm.projectType.trim() || "Solo",
        techStack,
        role: projectForm.role.trim(),
        outcome: projectForm.outcome.trim(),
        githubUrl: projectForm.githubUrl.trim(),
        liveDemoUrl: projectForm.liveDemoUrl.trim(),
        apkUrl: projectForm.apkUrl.trim(),
        imageUrl: projectForm.imageUrl.trim(),
        problemStatement: projectForm.problemStatement.trim(),
        solutionSummary: projectForm.solutionSummary.trim(),
        featured: Boolean(projectForm.featured),
        status: projectForm.status || "published",
      };

      const savedResponse = editingProjectKey
        ? await updateAdminProject(editingProjectKey, payload)
        : await createAdminProject(payload);
      const savedSlug =
        savedResponse?.data?.slug || normalizedSlug || toSlug(payload.title);
      setNotice(
        editingProjectKey
          ? `Project saved and synced (/projects/${savedSlug}).`
          : `New project published at /projects/${savedSlug}.`,
      );

      resetProjectForm();
      removeCache(CACHE_KEYS.PROJECTS_LIST);
      removeCache(CACHE_KEYS.FEATURED_PROJECTS);
      removeCachesByPrefix("admin:overview:");
      await loadProjects({ force: true, useLoader: false });
      broadcastSiteContentSync();
    } catch (err) {
      if (err?.response?.status === 401) {
        handleAuthFailure();
        return;
      }
      setActionError(getErrorMessage(err, "Unable to save project."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditProject = (project) => {
    setEditingProjectKey(project._id || project.slug);
    setProjectForm({
      title: project.title || "",
      slug: project.slug || "",
      seoTitle: project.seoTitle || "",
      metaDescription: project.metaDescription || "",
      tagline: project.tagline || project.subtitle || "",
      description: project.description || "",
      overview: project.overview || "",
      category: project.category || "Full Stack",
      projectType: project.projectType || "Solo",
      techStack: (project.techStack || project.tags || []).join(", "),
      role: project.role || "",
      outcome: project.outcome || project.result || "",
      githubUrl: project.githubUrl || "",
      liveDemoUrl: project.liveDemoUrl || "",
      apkUrl: project.apkUrl || "",
      imageUrl: project.imageUrl || "",
      problemStatement: project.problemStatement || "",
      solutionSummary: project.solutionSummary || "",
      featured: Boolean(project.featured),
      status: project.status || "published",
    });
    setShowProjectFormModal(true);
    setActionError("");
    setNotice("");
  };

  const handleDeleteProject = (idOrSlug, title) => {
    if (!idOrSlug) return;
    setConfirmDialog({
      title: "Remove project?",
      message: `Remove or hide "${title || idOrSlug}" from the public portfolio?`,
      confirmLabel: "Remove project",
      onConfirm: async () => {
        setSubmitting(true);
        setActionError("");
        setNotice("");
        try {
          await deleteAdminProject(idOrSlug);
          setNotice("Project removed / unpublished from portfolio.");
          removeCache(CACHE_KEYS.PROJECTS_LIST);
          removeCache(CACHE_KEYS.FEATURED_PROJECTS);
          removeCachesByPrefix("admin:overview:");
          await loadProjects({ force: true, useLoader: false });
          broadcastSiteContentSync();
        } catch (err) {
          if (err?.response?.status === 401) {
            handleAuthFailure();
            return;
          }
          setActionError(getErrorMessage(err, "Unable to delete project."));
        } finally {
          setSubmitting(false);
          setConfirmDialog(null);
        }
      },
    });
  };

  // --- Blog Handlers ---
  const resetBlogForm = () => {
    setBlogForm(createInitialBlogForm());
    setEditingBlogKey("");
    setShowBlogFormModal(false);
  };

  const updateBlogField = (field) => (event) => {
    setBlogForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const submitBlog = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setActionError("");
    setNotice("");

    try {
      const normalizedSlug = toSlug(blogForm.slug);
      const payload = {
        title: blogForm.title.trim(),
        ...(normalizedSlug ? { slug: normalizedSlug } : {}),
        seoTitle: blogForm.seoTitle.trim(),
        metaDescription: blogForm.metaDescription.trim(),
        subtitle: blogForm.subtitle.trim(),
        category: blogForm.category.trim() || "System Design",
        readTime: blogForm.readTime.trim() || "5 min read",
        url: blogForm.url.trim(),
        status: blogForm.status || "published",
        excerpt: blogForm.excerpt.trim(),
        content: blogForm.content.trim(),
        tags: parseCommaList(blogForm.tags),
        imageUrl: blogForm.imageUrl.trim(),
      };

      const savedResponse = editingBlogKey
        ? await updateAdminBlog(editingBlogKey, payload)
        : await createAdminBlog(payload);
      const savedSlug =
        savedResponse?.data?.slug || normalizedSlug || toSlug(payload.title);
      setNotice(
        editingBlogKey
          ? `Article updated and synced (/blog/${savedSlug}).`
          : `New article published at /blog/${savedSlug}.`,
      );

      resetBlogForm();
      removeCache(CACHE_KEYS.BLOGS_LIST);
      removeCachesByPrefix("admin:overview:");
      await loadBlogs({ force: true, useLoader: false });
      broadcastSiteContentSync();
    } catch (err) {
      if (err?.response?.status === 401) {
        handleAuthFailure();
        return;
      }
      setActionError(getErrorMessage(err, "Unable to save article."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditBlog = (blog) => {
    setEditingBlogKey(blog._id || blog.slug);
    setBlogForm({
      title: blog.title || "",
      slug: blog.slug || "",
      seoTitle: blog.seoTitle || "",
      metaDescription: blog.metaDescription || "",
      subtitle: blog.subtitle || "",
      category: blog.category || blog.source || "System Design",
      readTime: blog.readTime || "5 min read",
      url: blog.url || "",
      status: blog.status || "published",
      excerpt: blog.excerpt || "",
      content: blog.content || "",
      tags: (blog.tags || []).join(", "),
      imageUrl: blog.imageUrl || "",
    });
    setShowBlogFormModal(true);
    setActionError("");
    setNotice("");
  };

  const handleDeleteBlog = (blog) => {
    const key = typeof blog === "string" ? blog : blog?._id || blog?.slug;
    if (!key) return;
    const label = typeof blog === "object" ? blog.title : blog;
    setConfirmDialog({
      title: "Remove article?",
      message: `Remove or hide "${label}" from the blog?`,
      confirmLabel: "Remove article",
      onConfirm: async () => {
        setSubmitting(true);
        setActionError("");
        setNotice("");
        try {
          await deleteAdminBlog(key, {
            title: typeof blog === "object" ? blog.title : undefined,
          });
          setNotice("Article removed / unpublished.");
          removeCache(CACHE_KEYS.BLOGS_LIST);
          removeCachesByPrefix("admin:overview:");
          await loadBlogs({ force: true, useLoader: false });
          broadcastSiteContentSync();
        } catch (err) {
          if (err?.response?.status === 401) {
            handleAuthFailure();
            return;
          }
          setActionError(getErrorMessage(err, "Unable to delete article."));
        } finally {
          setSubmitting(false);
          setConfirmDialog(null);
        }
      },
    });
  };

  // --- Journey Handlers ---
  const handleSaveMilestone = async (editingKey, payload) => {
    setSubmitting(true);
    setActionError("");
    setNotice("");
    try {
      if (editingKey) {
        await updateAdminJourney(editingKey, payload);
        setNotice("Journey milestone updated and synced to /journey.");
      } else {
        await createAdminJourney(payload);
        setNotice("Journey milestone created and added to timeline.");
      }
      removeCache(CACHE_KEYS.JOURNEY);
      removeCachesByPrefix("admin:overview:");
      await Promise.allSettled([
        loadJourney({ force: true, useLoader: false }),
        refreshSiteContent(),
      ]);
      broadcastSiteContentSync();
      return true;
    } catch (err) {
      if (err?.response?.status === 401) {
        handleAuthFailure();
        return false;
      }
      setActionError(getErrorMessage(err, "Unable to save milestone."));
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteMilestone = (item) => {
    const key = item?._id || item?.entryId || item?.id;
    if (!key) return;
    setConfirmDialog({
      title: "Remove milestone?",
      message: `Remove or hide "${item.title}" from the Journey timeline?`,
      confirmLabel: "Remove milestone",
      onConfirm: async () => {
        setSubmitting(true);
        setActionError("");
        setNotice("");
        try {
          await deleteAdminJourney(key, { year: item.year, title: item.title });
          setNotice("Journey milestone removed / hidden.");
          removeCache(CACHE_KEYS.JOURNEY);
          removeCachesByPrefix("admin:overview:");
          await Promise.allSettled([
            loadJourney({ force: true, useLoader: false }),
            refreshSiteContent(),
          ]);
          broadcastSiteContentSync();
        } catch (err) {
          if (err?.response?.status === 401) {
            handleAuthFailure();
            return;
          }
          setActionError(getErrorMessage(err, "Unable to delete milestone."));
        } finally {
          setSubmitting(false);
          setConfirmDialog(null);
        }
      },
    });
  };

  // --- Users Handlers ---
  const handleUpdateUser = async (userId, payload) => {
    setSubmitting(true);
    setActionError("");
    setNotice("");
    try {
      await updateAdminUser(userId, payload);
      setNotice("User profile updated.");
      removeCachesByPrefix("admin:overview:");
      await loadUsers({ force: true, useLoader: false });
      return true;
    } catch (err) {
      if (err?.response?.status === 401) {
        handleAuthFailure();
        return false;
      }
      setActionError(getErrorMessage(err, "Unable to update user profile."));
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteUser = (userId, email) => {
    setConfirmDialog({
      title: "Delete user account?",
      message: `Permanently remove registered account ${email || userId}?`,
      confirmLabel: "Delete user",
      onConfirm: async () => {
        setSubmitting(true);
        setActionError("");
        setNotice("");
        try {
          await deleteAdminUser(userId);
          setNotice("User account removed.");
          removeCachesByPrefix("admin:overview:");
          await loadUsers({ force: true, useLoader: false });
        } catch (err) {
          if (err?.response?.status === 401) {
            handleAuthFailure();
            return;
          }
          setActionError(getErrorMessage(err, "Unable to delete user."));
        } finally {
          setSubmitting(false);
          setConfirmDialog(null);
        }
      },
    });
  };

  // --- Contact Handlers ---
  const handleMarkRead = async (id) => {
    setSubmitting(true);
    setActionError("");
    setNotice("");
    try {
      await markAdminContactAsRead(id);
      setNotice("Enquiry marked as read.");
      removeCachesByPrefix("admin:contacts:");
      removeCachesByPrefix("admin:overview:");
      await loadContacts({ status: contactStatus, force: true, useLoader: false });
    } catch (err) {
      if (err?.response?.status === 401) {
        handleAuthFailure();
        return;
      }
      setActionError(getErrorMessage(err, "Unable to update enquiry."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteContact = (id, senderLabel) => {
    setConfirmDialog({
      title: "Delete enquiry?",
      message: `Delete message from ${senderLabel || "this sender"} permanently?`,
      confirmLabel: "Delete message",
      onConfirm: async () => {
        setSubmitting(true);
        setActionError("");
        setNotice("");
        try {
          await deleteAdminContact(id);
          setNotice("Enquiry deleted.");
          removeCachesByPrefix("admin:contacts:");
          removeCachesByPrefix("admin:overview:");
          await loadContacts({ status: contactStatus, force: true, useLoader: false });
        } catch (err) {
          if (err?.response?.status === 401) {
            handleAuthFailure();
            return;
          }
          setActionError(getErrorMessage(err, "Unable to delete enquiry."));
        } finally {
          setSubmitting(false);
          setConfirmDialog(null);
        }
      },
    });
  };

  const handleLogout = () => {
    logoutAdmin();
    navigate("/admin/login", { replace: true });
  };

  const unreadContactsCount = overview?.contacts?.unread || 0;

  const navItems = useMemo(
    () => [
      { id: "overview", label: "Overview", navLabel: "Overview", icon: LayoutDashboard, badge: null },
      { id: "site", label: "Site Content", navLabel: "Content", icon: SlidersHorizontal, badge: null },
      { id: "seasons", label: "Seasons", navLabel: "Seasons", icon: CloudSun, badge: null },
      { id: "projects", label: "Projects", navLabel: "Projects", icon: FolderKanban, badge: projects.length },
      { id: "blogs", label: "Blogs", navLabel: "Blogs", icon: BookOpen, badge: blogs.length },
      { id: "journey", label: "Journey", navLabel: "Journey", icon: Compass, badge: milestones.length },
      { id: "users", label: "Users", navLabel: "Users", icon: Users, badge: users.length || overview?.users?.total || 0 },
      { id: "messages", label: "Enquiries", navLabel: "Inbox", icon: Mail, badge: unreadContactsCount },
      { id: "payments", label: "Payments", navLabel: "Orders", icon: CreditCard, badge: paymentMeta.totalCount || 0 },
      { id: "system", label: "System", navLabel: "System", icon: ShieldCheck, badge: null },
    ],
    [blogs.length, milestones.length, overview?.users?.total, paymentMeta.totalCount, projects.length, unreadContactsCount, users.length],
  );

  const activeNavItem = useMemo(
    () => navItems.find((item) => item.id === activePanel) || navItems[0],
    [activePanel, navItems],
  );

  const navigateTab = useCallback(
    (id, options = {}) => {
      const nextPanel = VALID_PANELS.has(id) ? id : "overview";
      const nextSub = typeof options?.sub === "string" ? options.sub : "";
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (nextPanel === "overview") {
            next.delete("tab");
          } else {
            next.set("tab", nextPanel);
          }
          if (nextPanel === "site" && nextSub) {
            next.set("sub", nextSub);
          } else {
            next.delete("sub");
          }
          return next;
        },
        { replace: false },
      );
      setMobileMenuOpen(false);
      if (typeof window !== "undefined") {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      }
    },
    [prefersReducedMotion, setSearchParams],
  );

  const toggleMobileMenu = useCallback(() => {
    setMobileNavMounted(true);
    setMobileMenuOpen((prev) => !prev);
  }, []);

  const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), []);

  const handleRangeChange = useCallback(
    (days) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (days === 90) {
            next.delete("range");
          } else {
            next.set("range", String(days));
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return (
    <>
      <Helmet>
        <title>Admin Console | {sections?.profile?.brandName || "Nikhil"} Portfolio</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="min-h-screen bg-[#f5f7fa] text-slate-900 dark:bg-[#090a0f] dark:text-[#eef0f5] flex flex-col">
        {/* Portfolio-Matched Fixed Top Navbar */}
        <header
          className={clsx(
            "pointer-events-none fixed inset-x-0 top-0",
            mobileMenuOpen ? "z-[9995]" : "z-50",
          )}
        >
          <div
            className={clsx(
              "pointer-events-auto w-full border-b backdrop-blur-md transition-colors duration-150",
              isDark
                ? isScrolled
                  ? "border-white/[0.10] bg-[#090a0f]/95 text-[#eef0f5]"
                  : "border-white/[0.08] bg-[#090a0f]/88 text-[#eef0f5]"
                : isScrolled
                  ? "border-black/[0.10] bg-[#f5f7fa]/96 text-slate-900"
                  : "border-black/[0.08] bg-[#f5f7fa]/88 text-slate-900",
            )}
          >
            <div className="relative mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
              {/* Mobile/Tablet Segmented Hamburger — Identical to Portfolio Navbar */}
              <button
                type="button"
                onPointerDown={prefetchAdminMobileNav}
                onMouseEnter={prefetchAdminMobileNav}
                onClick={toggleMobileMenu}
                className={clsx(
                  "btn-craft flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150 active:scale-[0.94] xl:hidden",
                  mobileMenuOpen
                    ? isDark
                      ? "border-white/[0.22] bg-[#161922] text-white"
                      : "border-black/[0.20] bg-slate-100 text-slate-950"
                    : isDark
                      ? "border-white/[0.10] bg-[#11141c] text-[#c2c7d4] hover:border-white/[0.22] hover:text-[#eef0f5]"
                      : "border-black/[0.10] bg-white text-slate-700 hover:border-black/[0.22] hover:text-slate-950",
                )}
                aria-label={mobileMenuOpen ? "Close menu" : "Toggle menu"}
                aria-expanded={mobileMenuOpen}
              >
                <SegmentedHamburgerIcon open={mobileMenuOpen} />
              </button>

              {/* Left Brand & Inline Links (Desktop) / Centered Page Pill (Mobile) */}
              <div className="absolute left-1/2 -translate-x-1/2 xl:static xl:flex xl:items-center xl:gap-5 xl:translate-x-0">
                <button
                  type="button"
                  onPointerDown={prefetchAdminMobileNav}
                  onClick={toggleMobileMenu}
                  className={clsx(
                    "btn-craft inline-flex h-8 items-center gap-2 rounded-full border px-3 text-xs font-medium transition-colors duration-150 xl:hidden",
                    isDark
                      ? "border-white/[0.12] bg-[#11141c] text-[#eef0f5] hover:border-white/[0.24]"
                      : "border-black/[0.10] bg-white text-slate-900 hover:border-black/[0.22]",
                  )}
                  aria-label="Open workspace switcher"
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      systemStatus?.dbConnected ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                  <span>{activeNavItem?.label || "Console"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTab("overview")}
                  className={clsx(
                    "hidden h-8 shrink-0 items-center rounded-md transition-opacity duration-150 hover:opacity-80 xl:inline-flex",
                    isDark ? "text-[#eef0f5]" : "text-slate-950",
                  )}
                  aria-label="Go to Admin Overview"
                >
                  <span className="font-serif text-[23px] font-normal leading-none tracking-[0.01em] whitespace-nowrap select-none">
                    {sections?.profile?.brandName || "Nikhil"}
                  </span>
                </button>

                <nav
                  aria-label="Admin workspace navigation"
                  className="hidden items-center gap-0.5 xl:flex"
                >
                  {navItems.map((item) => {
                    const isActive = activePanel === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigateTab(item.id)}
                        className={clsx(
                          "relative inline-flex h-8 shrink-0 items-center gap-1 rounded-md px-2 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 select-none",
                          isActive
                            ? isDark
                              ? "text-[#eef0f5]"
                              : "text-slate-950"
                            : isDark
                              ? "text-[#8b93a7] hover:text-[#eef0f5]"
                              : "text-slate-600 hover:text-slate-950",
                        )}
                      >
                        <span>{item.navLabel}</span>
                        {item.id === "messages" && item.badge > 0 ? (
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-amber-500"
                            title={`${item.badge} unread`}
                          />
                        ) : null}
                        {isActive ? (
                          prefersReducedMotion ? (
                            <span
                              aria-hidden="true"
                              className={clsx(
                                "pointer-events-none absolute inset-x-1.5 bottom-0 h-[1.5px] rounded-full",
                                isDark ? "bg-emerald-400" : "bg-emerald-700",
                              )}
                            />
                          ) : (
                            <MotionSpan
                              layoutId="admin-nav-active-indicator"
                              transition={{ duration: 0.22, ease: ADMIN_EASE }}
                              aria-hidden="true"
                              className={clsx(
                                "pointer-events-none absolute inset-x-1.5 bottom-0 h-[1.5px] rounded-full",
                                isDark ? "bg-emerald-400" : "bg-emerald-700",
                              )}
                            />
                          )
                        ) : null}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Mobile Right Utility Icons — Same Size & Spacing as Portfolio Navbar */}
              <div className="ml-auto flex items-center gap-1.5 xl:hidden">
                <button
                  type="button"
                  onClick={refreshActivePanel}
                  disabled={refreshing}
                  title={`Sync ${activeNavItem?.label || "section"}`}
                  aria-label={`Sync ${activeNavItem?.label || "section"}`}
                  className={clsx(
                    "btn-craft flex h-8 w-8 items-center justify-center rounded-lg border disabled:opacity-50",
                    isDark
                      ? "border-white/[0.10] bg-[#11141c] text-[#a3a9b8] hover:border-white/[0.22] hover:text-[#eef0f5]"
                      : "border-black/[0.10] bg-white text-slate-700 hover:border-black/[0.22] hover:text-slate-950",
                  )}
                >
                  <RefreshCcw
                    size={14}
                    strokeWidth={1.5}
                    className={refreshing || bgSyncCount > 0 ? "animate-spin" : ""}
                  />
                </button>

                <ThemeToggleButton
                  size={15}
                  ariaLabel="Toggle Light/Dark theme"
                  className={clsx(
                    "flex h-8 w-8 items-center justify-center rounded-lg border",
                    isDark
                      ? "border-white/[0.10] bg-[#11141c] text-[#a3a9b8] hover:border-white/[0.22] hover:text-[#eef0f5]"
                      : "border-black/[0.10] bg-white text-slate-700 hover:border-black/[0.22] hover:text-slate-950",
                  )}
                />
              </div>

              {/* Desktop Right Controls — Same Visual Language as Portfolio Navbar */}
              <div className="hidden shrink-0 items-center gap-1.5 xl:flex">
                <div
                  className={clsx(
                    "inline-flex h-8 items-center rounded-lg border p-0.5",
                    isDark
                      ? "border-white/[0.10] bg-[#11141c]"
                      : "border-black/[0.10] bg-white",
                  )}
                  role="group"
                  aria-label="Analytics range"
                >
                  {RANGE_OPTIONS.map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => handleRangeChange(days)}
                      className={clsx(
                        "rounded-md px-2 py-0.5 font-mono text-[11px] transition-colors",
                        rangeDays === days
                          ? isDark
                            ? "bg-[#eef0f5] font-medium text-[#090a0f]"
                            : "bg-slate-900 font-medium text-white"
                          : isDark
                            ? "text-[#8b93a7] hover:text-[#eef0f5]"
                            : "text-slate-500 hover:text-slate-900",
                      )}
                    >
                      {days}d
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={refreshActivePanel}
                  disabled={refreshing}
                  title={`Sync ${activeNavItem?.label || "section"}`}
                  aria-label={`Sync ${activeNavItem?.label || "section"}`}
                  className={clsx(
                    "btn-craft flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border disabled:opacity-50",
                    isDark
                      ? "border-white/[0.10] bg-[#11141c] text-[#a3a9b8] hover:border-white/[0.22] hover:text-[#eef0f5]"
                      : "border-black/[0.10] bg-white text-slate-700 hover:border-black/[0.22] hover:text-slate-950",
                  )}
                >
                  <RefreshCcw
                    size={14}
                    strokeWidth={1.5}
                    className={refreshing || bgSyncCount > 0 ? "animate-spin" : ""}
                  />
                </button>

                <ThemeToggleButton
                  size={15}
                  ariaLabel="Toggle Light/Dark theme"
                  className={clsx(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                    isDark
                      ? "border-white/[0.10] bg-[#11141c] text-[#a3a9b8] hover:border-white/[0.22] hover:text-[#eef0f5]"
                      : "border-black/[0.10] bg-white text-slate-700 hover:border-black/[0.22] hover:text-slate-950",
                  )}
                />

                <a
                  href="/"
                  target="_blank"
                  rel="noreferrer"
                  className={clsx(
                    "group btn-craft inline-flex h-8 shrink-0 items-center gap-1 rounded-lg px-2.5 text-xs font-medium",
                    isDark
                      ? "bg-[#eef0f5] text-[#090a0f] hover:bg-white"
                      : "bg-slate-900 text-white hover:bg-slate-800",
                  )}
                  aria-label="View Live Portfolio"
                >
                  <span>View Site</span>
                  <ArrowUpRight size={14} strokeWidth={1.6} className="btn-icon-ext" />
                </a>

                <button
                  type="button"
                  onClick={handleLogout}
                  className={clsx(
                    "btn-craft inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium",
                    isDark
                      ? "border-white/[0.10] bg-[#11141c] text-[#c2c7d4] hover:border-rose-500/40 hover:text-rose-300"
                      : "border-black/[0.10] bg-white text-slate-700 hover:border-rose-500/40 hover:text-rose-700",
                  )}
                >
                  <LogOut size={13} strokeWidth={1.5} />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>

          {mobileNavMounted || mobileMenuOpen ? (
            <Suspense fallback={null}>
              <AdminMobileNavOverlay
                open={mobileMenuOpen}
                onClose={closeMobileMenu}
                isDark={isDark}
                navItems={navItems}
                activePanel={activePanel}
                onSelectPanel={navigateTab}
                onLogout={handleLogout}
                adminEmail={adminUser?.email}
                dbConnected={Boolean(systemStatus?.dbConnected)}
              />
            </Suspense>
          ) : null}
        </header>

        {/* Main Workspace aligned identically with Portfolio container (max-w-6xl) */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-20 pb-16 sm:px-6 sm:pt-24 lg:px-10 space-y-6">
          {/* Animated Feedback Banners */}
          <AnimatePresence>
            {(notice || actionError) ? (
              <MotionDiv
                initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: ADMIN_EASE }}
                className="space-y-2"
              >
                {notice && (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-600/25 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                    <span>{notice}</span>
                    <button
                      type="button"
                      onClick={() => setNotice("")}
                      className="rounded-md p-1 hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
                      aria-label="Dismiss notice"
                    >
                      <X size={15} strokeWidth={1.6} />
                    </button>
                  </div>
                )}

                {actionError && (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/25 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                    <span className="flex items-center gap-2">
                      <AlertCircle size={16} strokeWidth={1.6} />
                      {actionError}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActionError("")}
                      className="rounded-md p-1 hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
                      aria-label="Dismiss error"
                    >
                      <X size={15} strokeWidth={1.6} />
                    </button>
                  </div>
                )}
              </MotionDiv>
            ) : null}
          </AnimatePresence>

          <AnimatePresence mode="wait" initial={false}>
            <MotionDiv
              key={activePanel}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: ADMIN_EASE }}
            >
                {activePanel === "overview" && (
                  <AdminOverviewTab
                    overviewLoading={overviewLoading}
                    overviewError={overviewError}
                    overview={overview}
                    loadOverview={loadOverview}
                    rangeDays={rangeDays}
                    projectsCount={projects.length}
                    blogsCount={blogs.length}
                    journeyCount={milestones.length}
                    usersCount={users.length || overview?.users?.total || 0}
                    paymentCount={paymentMeta.totalCount || 0}
                    onNavigateTab={navigateTab}
                    seasonConfig={sections?.season}
                    onToggleSeasonEnabled={handleToggleSeasonEnabled}
                    newYearConfig={sections?.newYear}
                    onToggleNewYearEnabled={handleToggleNewYearEnabled}
                    submitting={submitting}
                    formatCurrency={formatCurrency}
                    formatCount={formatCount}
                    formatPercent={formatPercent}
                    formatDate={formatDate}
                    getPaymentBadgeClasses={getPaymentBadgeClasses}
                  />
                )}

                {activePanel === "site" && (
                  <AdminSiteContentTab
                    sections={sections}
                    onSaveSection={handleSaveSiteSection}
                    submitting={submitting}
                    requestedSubTab={searchParams.get("sub") || ""}
                  />
                )}

                {activePanel === "seasons" && (
                  <AdminSeasonTab
                    seasonConfig={sections?.season}
                    onSaveSection={handleSaveSiteSection}
                    submitting={submitting}
                  />
                )}

                {activePanel === "projects" && (
                  <AdminProjectsTab
                    projects={projects}
                    contentLoading={contentLoading}
                    projectSearch={projectSearch}
                    setProjectSearch={setProjectSearch}
                    projectCategoryFilter={projectCategoryFilter}
                    setProjectCategoryFilter={setProjectCategoryFilter}
                    showProjectFormModal={showProjectFormModal}
                    setShowProjectFormModal={setShowProjectFormModal}
                    editingProjectKey={editingProjectKey}
                    projectForm={projectForm}
                    updateProjectField={updateProjectField}
                    resetProjectForm={resetProjectForm}
                    submitProject={submitProject}
                    handleEditProject={handleEditProject}
                    handleDeleteProject={handleDeleteProject}
                    submitting={submitting}
                  />
                )}

                {activePanel === "blogs" && (
                  <AdminBlogsTab
                    blogs={blogs}
                    contentLoading={contentLoading}
                    showBlogFormModal={showBlogFormModal}
                    setShowBlogFormModal={setShowBlogFormModal}
                    editingBlogKey={editingBlogKey}
                    blogForm={blogForm}
                    updateBlogField={updateBlogField}
                    resetBlogForm={resetBlogForm}
                    submitBlog={submitBlog}
                    handleEditBlog={handleEditBlog}
                    handleDeleteBlog={handleDeleteBlog}
                    formatDate={formatDate}
                    submitting={submitting}
                  />
                )}

                {activePanel === "journey" && (
                  <AdminJourneyTab
                    milestones={milestones}
                    onSaveMilestone={handleSaveMilestone}
                    onDeleteMilestone={handleDeleteMilestone}
                    submitting={submitting}
                  />
                )}

                {activePanel === "users" && (
                  <AdminUsersTab
                    users={users}
                    usersLoading={usersLoading}
                    usersError={usersError}
                    onReloadUsers={loadUsers}
                    onUpdateUser={handleUpdateUser}
                    onDeleteUser={handleDeleteUser}
                    formatDate={formatDate}
                    submitting={submitting}
                  />
                )}

                {activePanel === "messages" && (
                  <AdminMessagesTab
                    contactsLoading={contactsLoading}
                    contactsError={contactsError}
                    contacts={contacts}
                    contactStatus={contactStatus}
                    setContactStatus={setContactStatus}
                    loadContacts={loadContacts}
                    handleMarkRead={handleMarkRead}
                    handleDeleteContact={handleDeleteContact}
                    formatDate={formatDate}
                    submitting={submitting}
                  />
                )}

                {activePanel === "payments" && (
                  <AdminPaymentsTab
                    paymentsLoading={paymentsLoading}
                    paymentsError={paymentsError}
                    paymentHistory={paymentHistory}
                    paymentMeta={paymentMeta}
                    loadPayments={loadPayments}
                    paymentStatusFilter={paymentStatusFilter}
                    setPaymentStatusFilter={setPaymentStatusFilter}
                    paymentServiceFilter={paymentServiceFilter}
                    setPaymentServiceFilter={setPaymentServiceFilter}
                    PAYMENT_STATUS_OPTIONS={PAYMENT_STATUS_OPTIONS}
                    PAYMENT_SERVICE_OPTIONS={PAYMENT_SERVICE_OPTIONS}
                    formatCurrency={formatCurrency}
                    formatCount={formatCount}
                    formatDate={formatDate}
                    formatShortId={formatShortId}
                    getPaymentBadgeClasses={getPaymentBadgeClasses}
                  />
                )}

                {activePanel === "system" && (
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h1 className="font-serif text-[34px] font-normal leading-[1.08] tracking-[0.01em] text-slate-900 sm:text-[42px] dark:text-[#eef0f5]">
                          System &amp; Diagnostics
                        </h1>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-[#a3a9b8]">
                          API runtime status, database connectivity, and environment summary.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          loadSystem({ force: true, useLoader: !systemStatus })
                        }
                        className="btn-craft inline-flex items-center gap-1.5 rounded-lg border border-black/[0.08] bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:border-black/[0.2] hover:text-slate-950 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#eef0f5] dark:hover:border-white/[0.22]"
                      >
                        <RefreshCcw size={14} strokeWidth={1.6} />
                        Check Health
                      </button>
                    </div>

                    {systemLoading ? (
                      <LoadingState message="Checking system diagnostics..." cards={3} />
                    ) : systemError ? (
                      <ErrorState
                        message={systemError}
                        onRetry={() => loadSystem({ force: true, useLoader: true })}
                      />
                    ) : (
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="rounded-xl border border-black/[0.08] bg-white p-5 dark:border-white/[0.08] dark:bg-[#11141c]">
                          <p className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                            Server Runtime
                          </p>
                          <p className="mt-2 font-serif text-3xl font-normal text-emerald-700 dark:text-emerald-400">
                            Online
                          </p>
                          <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums dark:text-[#a3a9b8]">
                            Uptime: {formatUptime(systemStatus?.uptime)}
                          </p>
                        </div>

                        <div className="rounded-xl border border-black/[0.08] bg-white p-5 dark:border-white/[0.08] dark:bg-[#11141c]">
                          <p className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                            Database Connection
                          </p>
                          <p className="mt-2 font-serif text-3xl font-normal text-slate-900 dark:text-[#eef0f5]">
                            {systemStatus?.dbConnected ? "Connected" : "Fallback Mode"}
                          </p>
                          <p className="mt-1 font-mono text-xs text-slate-500 dark:text-[#a3a9b8]">
                            MongoDB Atlas Cluster
                          </p>
                        </div>

                        <div className="rounded-xl border border-black/[0.08] bg-white p-5 dark:border-white/[0.08] dark:bg-[#11141c]">
                          <p className="font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                            Payment Gateway
                          </p>
                          <p className="mt-2 font-serif text-3xl font-normal capitalize text-slate-900 dark:text-[#eef0f5]">
                            {systemStatus?.gateway?.mode || "not-configured"}
                          </p>
                          <p className="mt-1 font-mono text-xs text-slate-500 dark:text-[#a3a9b8]">
                            Webhooks: {systemStatus?.gateway?.webhookReady ? "Ready" : "Unavailable"} · Emails: {systemStatus?.gateway?.receiptEmailReady ? "Enabled" : "Off"}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </MotionDiv>
            </AnimatePresence>
          </main>
        </div>

      <AdminConfirmDialog
        open={Boolean(confirmDialog)}
        title={confirmDialog?.title}
        message={confirmDialog?.message}
        confirmLabel={confirmDialog?.confirmLabel}
        submitting={submitting}
        onConfirm={() => confirmDialog?.onConfirm?.()}
        onCancel={() => !submitting && setConfirmDialog(null)}
      />
    </>
  );
};

export default AdminDashboardPage;
