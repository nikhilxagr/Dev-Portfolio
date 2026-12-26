import { Suspense, memo, useCallback, useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  LogOut,
  Search,
  User,
} from "lucide-react";
import { useUserAuth } from "@/context/UserAuthContext";
import { NAV_LINKS, QUICK_CONTACT } from "@/constants/siteData";
import { useTheme } from "@/context/ThemeContext";
import { useSiteContent } from "@/context/SiteContentContext";
import UserAvatar from "@/components/ui/UserAvatar";
import ThemeToggleButton from "@/components/ui/ThemeToggleButton";
import { AskGlyph } from "@/components/ai/AIFloatingButton";
import { prefetchRoute } from "@/utils/prefetchRoute";
import { acquireScrollLock, releaseScrollLock } from "@/utils/scrollLock";
import { lazyWithRetry } from "@/utils/lazyWithRetry";

const SearchModal = lazyWithRetry(() => import("@/components/layout/SearchModal"));
const MobileNavOverlay = lazyWithRetry(
  () => import("@/components/layout/MobileNavOverlay"),
);

const prefetchSearchModal = () => import("@/components/layout/SearchModal");
const prefetchMobileNav = () => import("@/components/layout/MobileNavOverlay");
const prefetchAIWidget = () => import("@/components/ai/NikhilAIWidget");

const NAV_OFFSET_REM = 4;
const MotionDiv = motion.div;
const MotionSpan = motion.span;
const MotionLine = motion.line;

const isApplePlatform = () =>
  typeof navigator !== "undefined" &&
  /Mac|iPod|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || "");

const SegmentedHamburgerIcon = memo(({ open }) => {
  const ease = [0.22, 1, 0.36, 1];
  const transition = { duration: 0.28, ease };

  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden="true"
      className="shrink-0 overflow-visible"
    >
      <MotionLine
        initial={false}
        animate={open ? { x1: 6.5, y1: 6.5, x2: 10.5, y2: 10.5 } : { x1: 4, y1: 8.5, x2: 7.5, y2: 8.5 }}
        transition={transition}
      />
      <MotionLine
        initial={false}
        animate={open ? { x1: 10, y1: 10, x2: 14, y2: 14 } : { x1: 9.75, y1: 8.5, x2: 13.25, y2: 8.5 }}
        transition={transition}
      />
      <MotionLine
        initial={false}
        animate={open ? { x1: 13.5, y1: 13.5, x2: 17.5, y2: 17.5 } : { x1: 15.5, y1: 8.5, x2: 19, y2: 8.5 }}
        transition={transition}
      />

      <MotionLine
        initial={false}
        animate={open ? { x1: 6.5, y1: 17.5, x2: 10.5, y2: 13.5 } : { x1: 8, y1: 15.5, x2: 10.2, y2: 15.5 }}
        transition={transition}
      />
      <MotionLine
        initial={false}
        animate={open ? { x1: 10, y1: 14, x2: 14, y2: 10 } : { x1: 12.4, y1: 15.5, x2: 14.6, y2: 15.5 }}
        transition={transition}
      />
      <MotionLine
        initial={false}
        animate={open ? { x1: 13.5, y1: 10.5, x2: 17.5, y2: 6.5 } : { x1: 16.8, y1: 15.5, x2: 19, y2: 15.5 }}
        transition={transition}
      />
    </svg>
  );
});
SegmentedHamburgerIcon.displayName = "SegmentedHamburgerIcon";

const resolveNavbarBrand = (brandName) => {
  const cleaned = String(brandName || "").trim();
  if (!cleaned || cleaned.toLowerCase() === "nikhil") {
    return "Nikhil";
  }
  if (cleaned === cleaned.toUpperCase()) {
    return cleaned.replace(
      /\b\w+/g,
      (word) => word[0].toUpperCase() + word.slice(1).toLowerCase(),
    );
  }
  return cleaned;
};

const getNavItemClass =
  (isDark) =>
  ({ isActive }) =>
    clsx(
      "relative inline-flex h-8 shrink-0 items-center rounded-md px-1.5 text-[13px] font-medium transition-colors duration-150 select-none whitespace-nowrap xl:px-2 xl:text-sm",
      isActive
        ? isDark
          ? "text-[#eef0f5]"
          : "text-slate-950"
        : isDark
          ? "text-[#8b93a7] hover:text-[#eef0f5]"
          : "text-slate-600 hover:text-slate-950",
    );

const Navbar = () => {
  const prefersReducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [mobileNavMounted, setMobileNavMounted] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchMounted, setSearchMounted] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(() =>
    typeof window !== "undefined" ? window.scrollY > 8 : false,
  );
  const [shortcutLabel] = useState(() => (isApplePlatform() ? "⌘K" : "Ctrl K"));

  const { isDark } = useTheme();
  const { profile } = useSiteContent();
  const { user, logout, openProfileModal } = useUserAuth();
  const userMenuRef = useRef(null);
  const location = useLocation();

  const toggleMobileNav = useCallback(() => {
    setMobileNavMounted(true);
    setOpen((value) => !value);
  }, []);

  const closeMobileNav = useCallback(() => setOpen(false), []);

  const openSearch = useCallback(() => {
    setSearchMounted(true);
    setIsSearchOpen(true);
  }, []);

  const closeSearch = useCallback(() => setIsSearchOpen(false), []);

  const openFullAIChat = useCallback(() => {
    setOpen(false);
    window.dispatchEvent(new CustomEvent("nikhil-ai:open", { detail: { mode: "full" } }));
  }, []);

  const handleBrandClick = useCallback(() => {
    setOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const navbarBrand = resolveNavbarBrand(profile?.brandName);
  const currentRouteWithSearch = `${location.pathname}${location.search}`;
  const loginHref =
    location.pathname === "/login" || currentRouteWithSearch === "/"
      ? "/login"
      : `/login?redirect=${encodeURIComponent(currentRouteWithSearch)}`;
  const resumeHref =
    profile?.resumeFullStack ||
    QUICK_CONTACT.resumeFullStack ||
    "/images/resume/Nikhil_Agrahari_Resume.pdf";
  const navItemClass = getNavItemClass(isDark);

  useEffect(() => {
    document.documentElement.style.setProperty("--site-top-offset", `${NAV_OFFSET_REM}rem`);
  }, []);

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

  // Preload search chunk on idle so Ctrl+K / / feels instantaneous
  useEffect(() => {
    const warmSearch = () => {
      prefetchSearchModal().catch(() => undefined);
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(warmSearch, { timeout: 2500 });
      return () => window.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(warmSearch, 1800);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!userMenuOpen) return undefined;
    const handleOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [userMenuOpen]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchMounted(true);
        setIsSearchOpen((prev) => !prev);
        return;
      }

      if (
        event.key === "/" &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !isSearchOpen
      ) {
        const target = event.target;
        const tag = target?.tagName?.toLowerCase();
        if (
          tag !== "input" &&
          tag !== "textarea" &&
          tag !== "select" &&
          !target?.isContentEditable
        ) {
          event.preventDefault();
          openSearch();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("nikhil-search:open", openSearch);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("nikhil-search:open", openSearch);
    };
  }, [isSearchOpen, openSearch]);

  useEffect(() => {
    if (!open) return undefined;

    acquireScrollLock();
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => {
      releaseScrollLock();
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <header
      className={clsx(
        "pointer-events-none fixed inset-x-0 top-0",
        open ? "z-[9995]" : "z-50",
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
        <div className="relative mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:gap-4 lg:px-10">
          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onPointerDown={prefetchMobileNav}
            onMouseEnter={prefetchMobileNav}
            onClick={toggleMobileNav}
            className={clsx(
              "btn-craft flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150 active:scale-[0.94] lg:hidden",
              open
                ? isDark
                  ? "border-white/[0.22] bg-[#161922] text-white"
                  : "border-black/[0.20] bg-slate-100 text-slate-950"
                : isDark
                  ? "border-white/[0.10] bg-[#11141c] text-[#c2c7d4] hover:border-white/[0.22] hover:text-[#eef0f5]"
                  : "border-black/[0.10] bg-white text-slate-700 hover:border-black/[0.22] hover:text-slate-950",
            )}
            aria-label={open ? "Close menu" : "Toggle menu"}
            aria-expanded={open}
          >
            <SegmentedHamburgerIcon open={open} />
          </button>

          {/* Left Desktop Cluster (Brand + Primary Links) / Mobile Centered Ask Trigger */}
          <div className="absolute left-1/2 -translate-x-1/2 lg:static lg:flex lg:items-center lg:gap-4 lg:translate-x-0 xl:gap-6">
            <button
              type="button"
              onPointerDown={prefetchAIWidget}
              onClick={openFullAIChat}
              aria-label="Open full Nikhil AI chat"
              className={clsx(
                "group btn-craft inline-flex h-8 items-center gap-2 rounded-full border px-3 text-xs font-medium transition-colors duration-150 lg:hidden",
                isDark
                  ? "border-white/[0.12] bg-[#11141c] text-[#eef0f5] hover:border-white/[0.24]"
                  : "border-black/[0.10] bg-white text-slate-900 hover:border-black/[0.22]",
              )}
            >
              <AskGlyph />
              <span>Ask Me</span>
            </button>

            <Link
              to="/"
              onClick={handleBrandClick}
              className={clsx(
                "hidden h-8 shrink-0 items-center rounded-md transition-opacity duration-150 hover:opacity-80 lg:inline-flex",
                isDark ? "text-[#eef0f5]" : "text-slate-950",
              )}
            >
              <span
                id="navbar-logo-text"
                className="font-serif text-[22px] font-normal leading-none tracking-[0.01em] whitespace-nowrap select-none xl:text-[23px]"
              >
                {navbarBrand}
              </span>
            </Link>

            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-0.5 lg:flex xl:gap-1"
            >
              {NAV_LINKS.map((item) => (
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
                        prefersReducedMotion ? (
                          <span
                            aria-hidden="true"
                            className={clsx(
                              "pointer-events-none absolute inset-x-1.5 bottom-0 h-[1.5px] rounded-full xl:inset-x-2",
                              isDark ? "bg-emerald-400" : "bg-emerald-700",
                            )}
                          />
                        ) : (
                          <MotionSpan
                            layoutId="navbar-active-indicator"
                            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                            aria-hidden="true"
                            className={clsx(
                              "pointer-events-none absolute inset-x-1.5 bottom-0 h-[1.5px] rounded-full xl:inset-x-2",
                              isDark ? "bg-emerald-400" : "bg-emerald-700",
                            )}
                          />
                        )
                      ) : null}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Mobile Right Controls */}
          <div className="ml-auto flex items-center gap-1.5 lg:hidden">
            {user ? (
              <button
                type="button"
                onClick={openProfileModal}
                aria-label="Open user profile"
                className={clsx(
                  "hidden h-8 w-8 items-center justify-center rounded-lg border transition-colors duration-150 sm:flex",
                  isDark
                    ? "border-white/[0.10] bg-[#11141c] hover:border-white/[0.22]"
                    : "border-black/[0.10] bg-white hover:border-black/[0.22]",
                )}
              >
                <UserAvatar user={user} className="h-5 w-5 text-[11px]" />
              </button>
            ) : null}

            <button
              type="button"
              onMouseEnter={prefetchSearchModal}
              onFocus={prefetchSearchModal}
              onClick={openSearch}
              aria-label="Open search"
              className={clsx(
                "btn-craft flex h-8 w-8 items-center justify-center rounded-lg border",
                isDark
                  ? "border-white/[0.10] bg-[#11141c] text-[#a3a9b8] hover:border-white/[0.22] hover:text-[#eef0f5]"
                  : "border-black/[0.10] bg-white text-slate-700 hover:border-black/[0.22] hover:text-slate-950",
              )}
            >
              <Search size={15} strokeWidth={1.5} className="btn-icon-pop" />
            </button>

            <ThemeToggleButton
              size={15}
              className={clsx(
                "flex h-8 w-8 items-center justify-center rounded-lg border",
                isDark
                  ? "border-white/[0.10] bg-[#11141c] text-[#a3a9b8] hover:border-white/[0.22] hover:text-[#eef0f5]"
                  : "border-black/[0.10] bg-white text-slate-700 hover:border-black/[0.22] hover:text-slate-950",
              )}
            />
          </div>

          {/* Desktop Right Controls */}
          <div className="hidden shrink-0 items-center gap-1.5 lg:flex xl:gap-2">
            <button
              type="button"
              onMouseEnter={prefetchSearchModal}
              onFocus={prefetchSearchModal}
              onClick={openSearch}
              aria-label="Open search"
              title={`Search (${shortcutLabel} or /)`}
              className={clsx(
                "btn-craft inline-flex h-8 shrink-0 items-center gap-2 rounded-lg border px-2 text-xs font-medium xl:px-2.5",
                isDark
                  ? "border-white/[0.10] bg-[#11141c] text-[#a3a9b8] hover:border-white/[0.22] hover:text-[#eef0f5]"
                  : "border-black/[0.10] bg-white text-slate-700 hover:border-black/[0.22] hover:text-slate-950",
              )}
            >
              <Search size={13} strokeWidth={1.5} className="btn-icon-pop shrink-0" />
              <span>Find</span>
              <kbd
                className={clsx(
                  "hidden rounded border px-1 py-px font-mono text-[10px] leading-tight xl:inline-block",
                  isDark
                    ? "border-white/[0.12] bg-[#090a0f] text-[#8b93a7]"
                    : "border-black/[0.10] bg-[#f5f7fa] text-slate-500",
                )}
              >
                {shortcutLabel}
              </kbd>
            </button>

            <ThemeToggleButton
              size={15}
              className={clsx(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                isDark
                  ? "border-white/[0.10] bg-[#11141c] text-[#a3a9b8] hover:border-white/[0.22] hover:text-[#eef0f5]"
                  : "border-black/[0.10] bg-white text-slate-700 hover:border-black/[0.22] hover:text-slate-950",
              )}
            />

            <a
              href={resumeHref}
              target="_blank"
              rel="noreferrer"
              className={clsx(
                "group btn-craft inline-flex h-8 shrink-0 items-center gap-1 rounded-lg px-2.5 text-xs font-medium xl:px-3",
                isDark
                  ? "bg-[#eef0f5] text-[#090a0f] hover:bg-white"
                  : "bg-slate-900 text-white hover:bg-slate-800",
              )}
              aria-label="Open Resume"
            >
              <span>Resume</span>
              <ArrowUpRight size={14} strokeWidth={1.6} className="btn-icon-ext" />
            </a>

            {user ? (
              <div className="relative shrink-0" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className={clsx(
                    "btn-craft flex h-8 items-center gap-2 rounded-lg border pl-1.5 pr-2.5 text-xs font-medium transition-colors duration-150",
                    isDark
                      ? userMenuOpen
                        ? "border-white/[0.24] bg-[#1a1e28] text-[#eef0f5]"
                        : "border-white/[0.10] bg-[#11141c] text-[#c2c7d4] hover:border-white/[0.22] hover:text-[#eef0f5]"
                      : userMenuOpen
                        ? "border-black/[0.24] bg-[#eceff4] text-slate-950"
                        : "border-black/[0.10] bg-white text-slate-700 hover:border-black/[0.22] hover:text-slate-950",
                  )}
                  aria-label="User profile menu"
                  aria-expanded={userMenuOpen}
                >
                  <UserAvatar user={user} className="h-5 w-5 text-[11px]" />
                  <span className="max-w-[88px] truncate">
                    {user.name.split(" ")[0]}
                  </span>
                  <ChevronDown
                    size={13}
                    strokeWidth={1.5}
                    className={clsx(
                      "transition-transform duration-150",
                      isDark ? "text-[#8b93a7]" : "text-slate-500",
                      userMenuOpen && "rotate-180",
                    )}
                  />
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <MotionDiv
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-black/[0.10] bg-white p-1.5 text-slate-900 shadow-sm dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5]"
                    >
                      <div className="mb-1.5 flex items-center gap-2.5 rounded-lg border border-black/[0.06] bg-[#f5f7fa] p-2 dark:border-white/[0.06] dark:bg-[#1a1e28]">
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
                          <p className="truncate text-xs text-slate-500 dark:text-[#8b93a7]">
                            {user.email}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-0.5">
                        <Link
                          to="/profile"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center justify-between rounded-lg px-2.5 py-2 text-sm transition-colors duration-150 hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"
                        >
                          <div className="flex items-center gap-2.5">
                            <User size={15} strokeWidth={1.5} className="text-slate-500 dark:text-[#8b93a7]" />
                            <span>My Activity</span>
                          </div>
                          <ChevronRight size={14} strokeWidth={1.5} className="text-slate-400 dark:text-[#8b93a7]" />
                        </Link>

                        <div className="my-1 border-t border-black/[0.06] dark:border-white/[0.06]" />

                        <button
                          type="button"
                          onClick={() => {
                            logout();
                            setUserMenuOpen(false);
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-rose-600 transition-colors duration-150 hover:bg-rose-500/10 dark:text-rose-400"
                        >
                          <div className="flex items-center gap-2.5">
                            <LogOut size={15} strokeWidth={1.5} />
                            <span>Logout</span>
                          </div>
                        </button>
                      </div>
                    </MotionDiv>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to={loginHref}
                onMouseEnter={() => import("@/pages/LoginPage.jsx")}
                onFocus={() => import("@/pages/LoginPage.jsx")}
                aria-label="Sign in"
                title="Sign in"
                className={clsx(
                  "btn-craft inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium xl:px-3",
                  isDark
                    ? "border-white/[0.10] bg-[#11141c] text-[#c2c7d4] hover:border-white/[0.22] hover:text-[#eef0f5]"
                    : "border-black/[0.10] bg-white text-slate-700 hover:border-black/[0.22] hover:text-slate-950",
                )}
              >
                <User size={13} strokeWidth={1.5} className="btn-icon-pop" />
                <span>Sign in</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {mobileNavMounted || open ? (
        <Suspense fallback={null}>
          <MobileNavOverlay
            open={open}
            onClose={closeMobileNav}
            isDark={isDark}
            user={user}
            logout={logout}
            profile={profile}
            loginHref={loginHref}
          />
        </Suspense>
      ) : null}

      {searchMounted || isSearchOpen ? (
        <Suspense fallback={null}>
          <SearchModal isOpen={isSearchOpen} onClose={closeSearch} />
        </Suspense>
      ) : null}
    </header>
  );
};

export default memo(Navbar);
