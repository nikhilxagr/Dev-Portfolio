import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
const SearchModal = lazy(() => import("@/components/layout/SearchModal"));
import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  ChevronDown,
  ChevronRight,
  Cpu,
  Download,
  FileText,
  FlaskConical,
  Folder,
  LayoutDashboard,
  Mail,
  Menu,
  Milestone,
  Moon,
  Network,
  Search,
  Shield,
  ShieldCheck,
  Sun,
  Terminal,
  User,
  UserCheck,
  X,
  LogOut,
} from "lucide-react";
import { useUserAuth } from "@/context/UserAuthContext";
import { NAV_LINKS, QUICK_CONTACT } from "@/constants/siteData";
import { useTheme } from "@/context/ThemeContext";
import { useSiteContent } from "@/context/SiteContentContext";
import UserAvatar from "@/components/ui/UserAvatar";
import { AskGlyph } from "@/components/ai/AIFloatingButton";
import { prefetchRoute } from "@/utils/prefetchRoute";
import { acquireScrollLock, releaseScrollLock } from "@/utils/scrollLock";

const MotionDiv = motion.div;
const MotionAside = motion.aside;

const NAV_OFFSET_REM = 4;

const resolveNavbarBrand = (brandName) => {
  const cleaned = String(brandName || "").trim();
  if (!cleaned || cleaned.toLowerCase() === "nikhil") {
    return "NIKHIL AGRAHARI";
  }
  return cleaned.toUpperCase();
};

const mobileNavIconMap = {
  "My Dashboard": LayoutDashboard,
  Home: LayoutDashboard,
  About: User,
  Skills: Cpu,
  Projects: Folder,
  Experiments: FlaskConical,
  Journey: Milestone,
  Blog: BookOpen,
  Services: Briefcase,
  Contact: Mail,
};

const subIconMap = {
  "Main Dashboard": LayoutDashboard,
  "Recruiter Dashboard": UserCheck,
  "Resume Dashboard": FileText,
  "Security Labs": ShieldCheck,
  "Dev Terminal": Terminal,
  "Data Structure Lab": Cpu,
  "System Design Analysis": Network,
  "Cyber Tools": Search,
  "Document Methodology": FileText,
};

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const { profile } = useSiteContent();
  const { user, logout, openSignInModal, openProfileModal } = useUserAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchMounted, setSearchMounted] = useState(false);
  const openSearch = useCallback(() => {
    setSearchMounted(true);
    setIsSearchOpen(true);
  }, []);
  const closeSearch = useCallback(() => setIsSearchOpen(false), []);
  const [experimentsOpen, setExperimentsOpen] = useState(false);
  const experimentsRef = useRef(null);
  const experimentsTimeoutRef = useRef(null);

  const [mobileDropdowns, setMobileDropdowns] = useState({});
  const location = useLocation();
  const navbarBrand = resolveNavbarBrand(profile?.brandName);

  const handleExperimentsMouseEnter = () => {
    if (experimentsTimeoutRef.current) clearTimeout(experimentsTimeoutRef.current);
    setExperimentsOpen(true);
  };
  const handleExperimentsMouseLeave = () => {
    experimentsTimeoutRef.current = setTimeout(() => setExperimentsOpen(false), 180);
  };

  const toggleMobileDropdown = (label) => {
    setMobileDropdowns((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  useEffect(() => {
    const handler = (e) => {
      if (experimentsRef.current && !experimentsRef.current.contains(e.target)) {
        setExperimentsOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => {
      document.removeEventListener("mousedown", handler);
      if (experimentsTimeoutRef.current) clearTimeout(experimentsTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setSearchMounted(true);
        setIsSearchOpen((v) => !v);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--site-top-offset",
      `${NAV_OFFSET_REM}rem`,
    );
  }, []);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    acquireScrollLock();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      releaseScrollLock();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const navItemClass = ({ isActive }) =>
    clsx(
      "relative inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-sm font-medium transition-colors duration-150 select-none whitespace-nowrap",
      isActive
        ? isDark
          ? "bg-[#1a1f2c] text-white"
          : "bg-white text-slate-950 shadow-sm"
        : isDark
          ? "text-slate-300 hover:bg-[#161b26] hover:text-white"
          : "text-slate-800 hover:bg-white/80 hover:text-slate-950",
    );

  return (
    <header
      className="pointer-events-none fixed inset-x-0 top-0 z-50"
      style={{ paddingRight: "var(--scrollbar-comp, 0px)" }}
    >
      <div
        className={clsx(
          "pointer-events-auto w-full border-b pt-[2px] backdrop-blur-md transition-colors duration-150",
          isDark
            ? "border-white/[0.08] bg-[#0b0d13]/92 shadow-[0_8px_24px_rgba(0,0,0,0.4)]"
            : "border-black/[0.06] bg-white/90 shadow-[0_4px_16px_rgba(15,23,42,0.06)]",
        )}
      >
        <div className="relative mx-auto flex h-14 max-w-[1540px] items-center justify-between gap-3 px-2.5 sm:px-4">
          {/* Hamburger Button — Mobile */}
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className={clsx(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-0 transition-all duration-150 active:scale-[0.95] xl:hidden",
              isDark
                ? "bg-[#131722] text-slate-200 hover:bg-[#1a1f2c] hover:text-white"
                : "bg-slate-100 text-slate-900 hover:bg-slate-200 hover:text-slate-950",
            )}
            aria-label="Toggle menu"
          >
            {open ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
          </button>

          {/* Center Slot on Mobile (Ask Me) / Left Brand Partition on Desktop */}
          <div className="absolute left-1/2 -translate-x-1/2 xl:static xl:flex xl:min-w-[180px] xl:items-center xl:justify-start xl:translate-x-0 min-[1360px]:min-w-0 min-[1360px]:flex-1 min-[1360px]:basis-0">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                window.dispatchEvent(new CustomEvent("nikhil-ai:open"));
              }}
              aria-label="Open Nikhil AI assistant"
              className={clsx(
                "group inline-flex h-9 items-center gap-2 rounded-full border-0 px-3.5 text-sm font-medium transition-colors duration-150 xl:hidden",
                isDark
                  ? "bg-[#131722] text-slate-100 hover:bg-[#1a1f2c] hover:text-white"
                  : "bg-slate-100 text-slate-900 hover:bg-slate-200",
              )}
            >
              <AskGlyph />
              <span>Ask Me</span>
            </button>

            <Link
              to="/"
              onClick={() => {
                setOpen(false);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={clsx(
                "hidden h-9 shrink-0 items-center rounded-full px-4 transition-colors duration-150 xl:inline-flex",
                isDark
                  ? "text-slate-100 hover:bg-[#161b26] hover:text-white"
                  : "text-slate-950 hover:bg-slate-100",
              )}
            >
              <span
                id="navbar-logo-text"
                className="font-display text-[17px] font-semibold tracking-[0.04em] whitespace-nowrap select-none"
              >
                {navbarBrand}
              </span>
            </Link>
          </div>

          {/* Mobile right controls */}
          <div className="ml-auto flex items-center gap-1.5 xl:hidden">
            {user ? (
              <button
                type="button"
                onClick={openProfileModal}
                aria-label="Open user profile"
                className={clsx(
                  "flex h-9 w-9 items-center justify-center rounded-full border-0 transition-colors duration-150",
                  isDark
                    ? "bg-[#131722] hover:bg-[#1a1f2c]"
                    : "bg-slate-100 hover:bg-slate-200",
                )}
              >
                <UserAvatar user={user} className="h-6 w-6 text-xs" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  openSignInModal({
                    title: "Sign in with Google",
                    subtitle: "Sign in or sign up with your Google account.",
                  })
                }
                aria-label="Sign in with Google"
                title="Sign in with Google"
                className={clsx(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-0 transition-colors duration-150",
                  isDark
                    ? "bg-[#131722] text-slate-200 hover:bg-[#1a1f2c] hover:text-white"
                    : "bg-slate-100 text-slate-900 hover:bg-slate-200 hover:text-slate-950",
                )}
              >
                <User size={16} strokeWidth={1.5} />
              </button>
            )}
            <button
              type="button"
              onClick={openSearch}
              onMouseEnter={() => import("@/components/layout/SearchModal")}
              onFocus={() => import("@/components/layout/SearchModal")}
              aria-label="Open search"
              className={clsx(
                "flex h-9 w-9 items-center justify-center rounded-full border-0 transition-all duration-150 active:scale-[0.96]",
                isDark
                  ? "bg-[#131722] text-slate-200 hover:bg-[#1a1f2c] hover:text-white"
                  : "bg-slate-100 text-slate-900 hover:bg-slate-200 hover:text-slate-950",
              )}
            >
              <Search size={16} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className={clsx(
                "hidden h-9 w-9 items-center justify-center rounded-full border-0 transition-colors duration-150 sm:flex",
                isDark
                  ? "bg-[#131722] text-slate-200 hover:bg-[#1a1f2c] hover:text-white"
                  : "bg-slate-100 text-slate-900 hover:bg-slate-200 hover:text-slate-950",
              )}
              aria-label="Toggle theme"
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDark ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}
            </button>
          </div>

          {/* Desktop Navigation — Segmented Inner Pill */}
          <nav
            aria-label="Primary navigation"
            className={clsx(
              "hidden items-center gap-0.5 rounded-full border-0 p-1 xl:flex",
              isDark ? "bg-[#11151f]" : "bg-slate-100",
            )}
          >
            {NAV_LINKS.map((item) => {
              if (item.isDropdown) {
                const isParentActive =
                  location.pathname.startsWith("/experiments") ||
                  location.pathname.startsWith("/security") ||
                  location.pathname.startsWith("/terminal") ||
                  location.pathname.startsWith("/cyber-tools") ||
                  location.pathname.startsWith("/dsa") ||
                  location.pathname.startsWith("/methodology");

                return (
                  <div
                    key={item.label}
                    ref={experimentsRef}
                    className="relative"
                    onMouseEnter={handleExperimentsMouseEnter}
                    onMouseLeave={handleExperimentsMouseLeave}
                  >
                    <NavLink
                      to={item.to || "/"}
                      className={clsx(
                        "relative inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-sm font-medium transition-colors duration-150 select-none whitespace-nowrap",
                        isParentActive
                          ? isDark
                            ? "bg-[#1a1f2c] text-white"
                            : "bg-white text-slate-950 shadow-sm"
                          : isDark
                            ? "text-slate-300 hover:bg-[#161b26] hover:text-white"
                            : "text-slate-800 hover:bg-white/80 hover:text-slate-950",
                      )}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        size={13}
                        strokeWidth={1.5}
                        className={`transition-transform duration-150 ${experimentsOpen ? "rotate-180" : ""}`}
                      />
                      {isParentActive ? (
                        <span
                          aria-hidden="true"
                          className={clsx(
                            "pointer-events-none absolute bottom-0 left-1/2 h-0.5 w-4 -translate-x-1/2 rounded-full",
                            isDark ? "bg-emerald-400" : "bg-emerald-600",
                          )}
                        />
                      ) : null}
                    </NavLink>

                    {experimentsOpen && (
                      <div className="absolute left-1/2 top-full z-[9999] w-80 -translate-x-1/2 pt-3">
                        <div className="rounded-2xl border border-black/[0.08] bg-white/95 p-2 text-slate-900 shadow-lg backdrop-blur-md dark:border-white/[0.08] dark:bg-[#11141c]/95 dark:text-[#eef0f5] dark:shadow-[0_14px_32px_rgba(0,0,0,0.45)]">
                          <div className="mb-1 border-b border-black/[0.06] px-3 py-2 font-mono text-xs text-slate-500 dark:border-white/[0.08] dark:text-[#7a8296]">
                            {item.label}
                          </div>
                          <div className="space-y-1">
                            {item.children.map((sub) => {
                              const SubIcon = subIconMap[sub.label] || ShieldCheck;
                              return (
                                <NavLink
                                  key={sub.to}
                                  to={sub.to}
                                  onClick={() => setExperimentsOpen(false)}
                                  className={({ isActive }) =>
                                    clsx(
                                      "group/sub flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-sm transition-colors duration-150",
                                      isActive
                                        ? "border-black/[0.08] bg-slate-100 font-medium text-slate-950 dark:border-white/[0.08] dark:bg-[#1a1e28] dark:text-[#eef0f5]"
                                        : "border-transparent text-slate-700 hover:bg-slate-50 hover:text-slate-950 dark:text-[#a3a9b8] dark:hover:bg-white/[0.04] dark:hover:text-[#eef0f5]",
                                    )
                                  }
                                >
                                  <div className="flex items-center gap-2.5">
                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-black/[0.08] bg-slate-50 text-slate-500 dark:border-white/[0.08] dark:bg-[#1a1e28] dark:text-[#7a8296]">
                                      <SubIcon size={16} strokeWidth={1.5} />
                                    </span>
                                    <span className="text-sm font-medium">{sub.label}</span>
                                  </div>
                                  <ChevronRight
                                    size={14}
                                    strokeWidth={1.5}
                                    className="shrink-0 text-slate-400 opacity-0 transition-opacity duration-150 group-hover/sub:opacity-100 dark:text-[#7a8296]"
                                  />
                                </NavLink>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  className={navItemClass}
                  onMouseEnter={() => prefetchRoute(item.to)}
                  onFocus={() => prefetchRoute(item.to)}
                >
                  {({ isActive }) => (
                    <>
                      <span>{item.label}</span>
                      {isActive ? (
                        <span
                          aria-hidden="true"
                          className={clsx(
                            "pointer-events-none absolute bottom-0 left-1/2 h-0.5 w-4 -translate-x-1/2 rounded-full",
                            isDark ? "bg-emerald-400" : "bg-emerald-600",
                          )}
                        />
                      ) : null}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Desktop Right Controls Partition — Search, Theme, Resume ↗, Sign in / Profile */}
          <div className="hidden shrink-0 items-center gap-1.5 xl:flex min-[1360px]:flex-1 min-[1360px]:basis-0 min-[1360px]:justify-end">
            <button
              type="button"
              onClick={openSearch}
              onMouseEnter={() => import("@/components/layout/SearchModal")}
              onFocus={() => import("@/components/layout/SearchModal")}
              aria-label="Open search"
              title="Search"
              className={clsx(
                "btn-craft flex h-9 shrink-0 items-center gap-2 rounded-full border-0 px-3.5 text-sm font-medium",
                isDark
                  ? "bg-[#131722] text-slate-300 hover:bg-[#1a1f2c] hover:text-white"
                  : "bg-slate-100 text-slate-900 hover:bg-slate-200 hover:text-slate-950",
              )}
            >
              <Search size={15} strokeWidth={1.5} />
              <span>Search</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className={clsx(
                "btn-craft flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-0",
                isDark
                  ? "bg-[#131722] text-slate-300 hover:bg-[#1a1f2c] hover:text-white"
                  : "bg-slate-100 text-slate-900 hover:bg-slate-200 hover:text-slate-950",
              )}
              aria-label="Toggle theme"
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDark ? <Sun size={15} strokeWidth={1.5} /> : <Moon size={15} strokeWidth={1.5} />}
            </button>

            <a
              href={profile?.resumeFullStack || QUICK_CONTACT.resumeFullStack}
              target="_blank"
              rel="noreferrer"
              className={clsx(
                "group btn-craft-primary inline-flex h-9 shrink-0 items-center gap-1 rounded-full border-0 px-3.5 text-sm font-medium",
                isDark
                  ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                  : "bg-emerald-700 text-white hover:bg-emerald-800",
              )}
              aria-label="Open Full Stack Resume"
            >
              <span>Resume</span>
              <ArrowUpRight size={15} strokeWidth={1.75} className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>

            {user ? (
              <div className="relative shrink-0" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className={clsx(
                    "flex h-9 items-center gap-2 rounded-full border-0 pl-1.5 pr-2.5 text-sm font-medium transition-colors duration-150",
                    isDark
                      ? userMenuOpen
                        ? "bg-[#1a1f2c] text-white"
                        : "bg-[#131722] text-slate-100 hover:bg-[#1a1f2c] hover:text-white"
                      : userMenuOpen
                        ? "bg-slate-200 text-slate-950"
                        : "bg-slate-100 text-slate-900 hover:bg-slate-200 hover:text-slate-950",
                  )}
                  aria-label="User profile menu"
                  aria-expanded={userMenuOpen}
                >
                  <UserAvatar user={user} className="h-6 w-6 text-xs" />
                  <span className="max-w-[88px] truncate">
                    {user.name.split(" ")[0]}
                  </span>
                  <ChevronDown
                    size={13}
                    strokeWidth={1.5}
                    className={clsx(
                      "transition-transform duration-150",
                      isDark ? "text-slate-300" : "text-slate-500",
                      userMenuOpen && "rotate-180",
                    )}
                  />
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.15, ease: "easeOut" }}
                      className="absolute right-0 z-50 mt-3 w-64 rounded-2xl border border-black/[0.08] bg-white/95 p-2 text-slate-900 shadow-lg backdrop-blur-md dark:border-white/[0.08] dark:bg-[#11141c]/95 dark:text-[#eef0f5] dark:shadow-[0_14px_32px_rgba(0,0,0,0.45)]"
                    >
                      <div className="mb-1.5 flex items-center gap-2.5 rounded-xl border border-black/[0.06] bg-slate-50 p-2 dark:border-white/[0.06] dark:bg-[#1a1e28]">
                        <UserAvatar user={user} className="h-8 w-8 shrink-0 text-xs" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
                              {user.name}
                            </p>
                            <span className="shrink-0 font-mono text-xs text-emerald-700 dark:text-emerald-400">
                              Active
                            </span>
                          </div>
                          <p className="truncate text-xs text-slate-500 dark:text-[#7a8296]">
                            {user.email}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-0.5">
                        <Link
                          to="/profile"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center justify-between rounded-xl px-2.5 py-2 text-sm transition-colors duration-150 hover:bg-slate-100 dark:hover:bg-white/[0.05]"
                        >
                          <div className="flex items-center gap-2.5">
                            <User size={16} strokeWidth={1.5} className="text-slate-500 dark:text-[#7a8296]" />
                            <span>My Activity</span>
                          </div>
                          <ChevronRight size={14} strokeWidth={1.5} className="text-slate-400 dark:text-[#7a8296]" />
                        </Link>

                        <div className="my-1 border-t border-black/[0.06] dark:border-white/[0.06]" />

                        <button
                          type="button"
                          onClick={() => {
                            logout();
                            setUserMenuOpen(false);
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-sm text-rose-600 transition-colors duration-150 hover:bg-rose-500/10 dark:text-rose-400"
                        >
                          <div className="flex items-center gap-2.5">
                            <LogOut size={16} strokeWidth={1.5} />
                            <span>Logout</span>
                          </div>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                type="button"
                onClick={() =>
                  openSignInModal({
                    title: "Sign in with Google",
                    subtitle: "Sign in or sign up with your Google account to access your receipts, bookings, and profile.",
                  })
                }
                aria-label="Sign in with Google"
                title="Sign in with Google"
                className={clsx(
                  "flex h-9 shrink-0 items-center gap-1.5 rounded-full border-0 px-3.5 text-sm font-medium transition-colors duration-150",
                  isDark
                    ? "bg-[#131722] text-slate-100 hover:bg-[#1a1f2c] hover:text-white"
                    : "bg-slate-100 text-slate-900 hover:bg-slate-200 hover:text-slate-950",
                )}
              >
                <User size={15} strokeWidth={1.5} />
                <span>Sign in</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Drawer (portaled & GPU-composited for smooth mobile animation) */}
      {typeof document !== "undefined"
        ? createPortal(
            <AnimatePresence>
              {open && (
                <div className="fixed inset-0 z-[9998] xl:hidden">
                  <MotionDiv
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    onClick={() => setOpen(false)}
                    className="absolute inset-0 cursor-pointer bg-black/60 will-change-[opacity]"
                    aria-hidden="true"
                  />

                  <MotionAside
                    initial={{ x: "-100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "-100%" }}
                    transition={{ duration: 0.24, ease: [0.32, 0.72, 0, 1] }}
                    className={clsx(
                      "relative z-10 flex h-full max-h-dvh w-72 flex-col border-r p-4 shadow-2xl will-change-transform transform-gpu [contain:layout_style_paint]",
                      isDark
                        ? "border-white/[0.08] bg-[#0d1018] text-slate-100"
                        : "border-black/[0.08] bg-white text-slate-900",
                    )}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Mobile navigation"
                  >
                    <div
                      className={clsx(
                        "mb-3 flex shrink-0 items-center justify-between border-b pb-3.5",
                        isDark ? "border-white/[0.08]" : "border-black/[0.06]",
                      )}
                    >
                      <Link
                        to="/"
                        onClick={() => {
                          setOpen(false);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className={clsx(
                          "-ml-2 inline-flex h-9 items-center rounded-full px-3 transition-colors duration-150 active:scale-[0.98]",
                          isDark
                            ? "text-slate-100 hover:bg-[#161b26] hover:text-white"
                            : "text-slate-950 hover:bg-slate-100",
                        )}
                      >
                        <span className="font-display text-sm font-semibold tracking-[0.04em] whitespace-nowrap select-none">
                          {navbarBrand}
                        </span>
                      </Link>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={toggleTheme}
                          className={clsx(
                            "flex h-9 w-9 items-center justify-center rounded-full border-0 transition-all duration-150 active:scale-[0.95]",
                            isDark
                              ? "bg-[#131722] text-slate-300 hover:bg-[#1a1f2c] hover:text-white"
                              : "bg-slate-100 text-slate-900 hover:bg-slate-200 hover:text-slate-950",
                          )}
                          aria-label="Toggle theme"
                        >
                          {isDark ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setOpen(false)}
                          className={clsx(
                            "flex h-9 w-9 items-center justify-center rounded-full border-0 transition-all duration-150 active:scale-[0.95]",
                            isDark
                              ? "bg-[#131722] text-slate-300 hover:bg-[#1a1f2c] hover:text-white"
                              : "bg-slate-100 text-slate-900 hover:bg-slate-200 hover:text-slate-950",
                          )}
                          aria-label="Close menu"
                        >
                          <X size={18} strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>

                    <p
                      className={clsx(
                        "mb-2 px-1 text-xs font-medium",
                        isDark ? "text-slate-400" : "text-slate-500",
                      )}
                    >
                      Navigation
                    </p>

                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-0.5">
                      <nav
                        aria-label="Mobile navigation links"
                        className={clsx(
                          "flex flex-col gap-1 rounded-2xl p-1.5",
                          isDark ? "bg-[#11151f]" : "bg-slate-100",
                        )}
                      >
                        {NAV_LINKS.map((item) => {
                          const Icon = mobileNavIconMap[item.label] || Shield;

                          if (item.isDropdown) {
                            const isSubOpen = Boolean(mobileDropdowns[item.label]);
                            const isParentActive =
                              location.pathname.startsWith("/experiments") ||
                              location.pathname.startsWith("/security") ||
                              location.pathname.startsWith("/terminal") ||
                              location.pathname.startsWith("/cyber-tools") ||
                              location.pathname.startsWith("/dsa") ||
                              location.pathname.startsWith("/methodology");

                            return (
                              <div key={item.label} className="space-y-1">
                                <div className="flex items-center gap-1">
                                  <NavLink
                                    to={item.to || "/"}
                                    onClick={() => setOpen(false)}
                                    onTouchStart={() => prefetchRoute(item.to || "/experiments")}
                                    className={clsx(
                                      "relative flex flex-1 items-center gap-2.5 rounded-full border-0 px-3.5 py-2 text-sm font-medium transition-all duration-150 active:scale-[0.98]",
                                      isParentActive
                                        ? isDark
                                          ? "bg-[#1a1f2c] text-white"
                                          : "bg-white text-slate-950 shadow-sm"
                                        : isDark
                                          ? "text-slate-300 hover:bg-[#161b26] hover:text-white"
                                          : "text-slate-800 hover:bg-white/80 hover:text-slate-950",
                                    )}
                                  >
                                    <Icon
                                      size={16}
                                      strokeWidth={1.5}
                                      className={clsx(
                                        isParentActive
                                          ? isDark
                                            ? "text-emerald-400"
                                            : "text-emerald-700"
                                          : isDark
                                            ? "text-slate-400"
                                            : "text-slate-600",
                                      )}
                                    />
                                    <span className="flex-1">{item.label}</span>
                                    {isParentActive ? (
                                      <span
                                        aria-hidden="true"
                                        className={clsx(
                                          "h-1.5 w-1.5 rounded-full",
                                          isDark ? "bg-emerald-400" : "bg-emerald-600",
                                        )}
                                      />
                                    ) : null}
                                  </NavLink>
                                  <button
                                    type="button"
                                    onClick={() => toggleMobileDropdown(item.label)}
                                    className={clsx(
                                      "flex h-9 w-9 items-center justify-center rounded-full border-0 transition-all duration-150 active:scale-[0.95]",
                                      isDark
                                        ? "text-slate-400 hover:bg-[#161b26] hover:text-white"
                                        : "text-slate-700 hover:bg-white/80 hover:text-slate-950",
                                    )}
                                    aria-label={`Toggle ${item.label} sub-menu`}
                                    aria-expanded={isSubOpen}
                                  >
                                    <ChevronDown
                                      size={16}
                                      strokeWidth={1.5}
                                      className={`transition-transform duration-150 ${isSubOpen ? "rotate-180" : ""}`}
                                    />
                                  </button>
                                </div>

                                {isSubOpen && (
                                  <div className="space-y-1 pb-1 pl-4 pt-0.5">
                                    {item.children.map((sub) => {
                                      const SubIcon = subIconMap[sub.label] || ShieldCheck;
                                      return (
                                        <NavLink
                                          key={sub.to}
                                          to={sub.to}
                                          onClick={() => setOpen(false)}
                                          onTouchStart={() => prefetchRoute(sub.to)}
                                          className={({ isActive }) =>
                                            clsx(
                                              "flex items-center gap-2.5 rounded-full border-0 px-3 py-2 text-sm transition-all duration-150 active:scale-[0.98]",
                                              isActive
                                                ? isDark
                                                  ? "bg-[#1a1f2c] font-medium text-white"
                                                  : "bg-white font-medium text-slate-950 shadow-sm"
                                                : isDark
                                                  ? "text-slate-300 hover:bg-[#161b26] hover:text-white"
                                                  : "text-slate-800 hover:bg-white/80 hover:text-slate-950",
                                            )
                                          }
                                        >
                                          <SubIcon
                                            size={15}
                                            strokeWidth={1.5}
                                            className={clsx("shrink-0", isDark ? "text-slate-400" : "text-slate-600")}
                                          />
                                          <span>{sub.label}</span>
                                        </NavLink>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            );
                          }

                          return (
                            <NavLink
                              key={item.to}
                              to={item.to}
                              end={item.to === "/"}
                              onClick={() => setOpen(false)}
                              onTouchStart={() => prefetchRoute(item.to)}
                              className={({ isActive }) =>
                                clsx(
                                  "relative flex items-center gap-2.5 rounded-full border-0 px-3.5 py-2 text-sm font-medium transition-all duration-150 active:scale-[0.98]",
                                  isActive
                                    ? isDark
                                      ? "bg-[#1a1f2c] text-white"
                                      : "bg-white text-slate-950 shadow-sm"
                                    : isDark
                                      ? "text-slate-300 hover:bg-[#161b26] hover:text-white"
                                      : "text-slate-800 hover:bg-white/80 hover:text-slate-950",
                                )
                              }
                            >
                              {({ isActive }) => (
                                <>
                                  <Icon
                                    size={16}
                                    strokeWidth={1.5}
                                    className={clsx(
                                      isActive
                                        ? isDark
                                          ? "text-emerald-400"
                                          : "text-emerald-700"
                                        : isDark
                                          ? "text-slate-400"
                                          : "text-slate-600",
                                    )}
                                  />
                                  <span className="flex-1">{item.label}</span>
                                  {isActive ? (
                                    <span
                                      aria-hidden="true"
                                      className={clsx(
                                        "h-1.5 w-1.5 rounded-full",
                                        isDark ? "bg-emerald-400" : "bg-emerald-600",
                                      )}
                                    />
                                  ) : null}
                                </>
                              )}
                            </NavLink>
                          );
                        })}
                      </nav>
                    </div>

                    <div
                      className={clsx(
                        "mt-3 shrink-0 space-y-2.5 border-t pt-3.5",
                        isDark ? "border-white/[0.08]" : "border-black/[0.06]",
                      )}
                    >
                      {!user && (
                        <button
                          type="button"
                          onClick={() => {
                            openSignInModal();
                            setOpen(false);
                          }}
                          className={clsx(
                            "flex w-full items-center justify-center gap-2 rounded-full border-0 py-2.5 text-sm font-medium transition-all duration-150 active:scale-[0.98]",
                            isDark
                              ? "bg-[#131722] text-slate-100 hover:bg-[#1a1f2c] hover:text-white"
                              : "bg-slate-100 text-slate-900 hover:bg-slate-200 hover:text-slate-950",
                          )}
                          aria-label="Sign in with Google"
                        >
                          <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true">
                            <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4" />
                            <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853" />
                            <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05" />
                            <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 6.29C4.672 4.163 6.656 3.58 9 3.58z" fill="#EA4335" />
                          </svg>
                          Sign in with Google
                        </button>
                      )}

                      {user ? (
                        <div
                          className={clsx(
                            "space-y-3 rounded-2xl border-0 p-3",
                            isDark ? "bg-[#131722]" : "bg-slate-100",
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <UserAvatar user={user} className="h-9 w-9 text-sm" />
                            <div className="min-w-0 flex-1">
                              <p
                                className={clsx(
                                  "truncate text-sm font-medium",
                                  isDark ? "text-slate-100" : "text-slate-900",
                                )}
                              >
                                {user.name}
                              </p>
                              <p
                                className={clsx(
                                  "truncate text-xs",
                                  isDark ? "text-slate-400" : "text-slate-500",
                                )}
                              >
                                {user.email}
                              </p>
                            </div>
                          </div>
                          <div
                            className={clsx(
                              "grid grid-cols-2 gap-2 border-t pt-2",
                              isDark ? "border-white/[0.06]" : "border-black/[0.06]",
                            )}
                          >
                            <Link
                              to="/profile"
                              onClick={() => setOpen(false)}
                              className={clsx(
                                "flex items-center justify-center gap-1.5 rounded-full border-0 py-2 text-xs font-medium transition-all duration-150 active:scale-[0.98]",
                                isDark
                                  ? "bg-[#1a1f2c] text-slate-100 hover:bg-[#222838]"
                                  : "bg-white text-slate-800 hover:bg-slate-50",
                              )}
                            >
                              <User size={14} strokeWidth={1.5} /> My Activity
                            </Link>
                            <button
                              type="button"
                              onClick={() => {
                                logout();
                                setOpen(false);
                              }}
                              className="flex items-center justify-center gap-1 rounded-full border-0 bg-rose-500/15 py-2 text-xs font-medium text-rose-600 transition-all duration-150 active:scale-[0.98] hover:bg-rose-500/20 dark:text-rose-400"
                            >
                              <LogOut size={14} strokeWidth={1.5} /> Logout
                            </button>
                          </div>
                        </div>
                      ) : null}

                      <a
                        href={profile?.resumeFullStack || QUICK_CONTACT.resumeFullStack}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => setOpen(false)}
                        className={clsx(
                          "flex w-full items-center justify-center gap-2 rounded-full border-0 py-2.5 text-sm font-medium transition-all duration-150 active:scale-[0.98]",
                          isDark
                            ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                            : "bg-emerald-700 text-white hover:bg-emerald-800",
                        )}
                        aria-label="Download Full Stack Resume"
                      >
                        <Download size={16} strokeWidth={1.5} />
                        Download Resume
                      </a>
                    </div>
                  </MotionAside>
                </div>
              )}
            </AnimatePresence>,
            document.body,
          )
        : null}

      {(searchMounted || isSearchOpen) && (
        <div className="pointer-events-auto">
          <Suspense fallback={null}>
            <SearchModal isOpen={isSearchOpen} onClose={closeSearch} />
          </Suspense>
        </div>
      )}
    </header>
  );
};

export default Navbar;
