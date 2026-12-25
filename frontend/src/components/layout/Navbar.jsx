import { useCallback, useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import SearchModal from "@/components/layout/SearchModal";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Search,
  User,
  LogOut,
} from "lucide-react";
import { useUserAuth } from "@/context/UserAuthContext";
import { NAV_LINKS, QUICK_CONTACT } from "@/constants/siteData";
import { useTheme } from "@/context/ThemeContext";
import { useSiteContent } from "@/context/SiteContentContext";
import UserAvatar from "@/components/ui/UserAvatar";
import ThemeToggleButton from "@/components/ui/ThemeToggleButton";
import MobileNavOverlay from "@/components/layout/MobileNavOverlay";
import { AskGlyph } from "@/components/ai/AIFloatingButton";
import { prefetchRoute } from "@/utils/prefetchRoute";
import { acquireScrollLock, releaseScrollLock } from "@/utils/scrollLock";

const NAV_OFFSET_REM = 4;
const MotionDiv = motion.div;
const MotionLine = motion.line;

const SegmentedHamburgerIcon = ({ open }) => {
  const ease = [0.22, 1, 0.36, 1];
  const transition = { duration: 0.32, ease };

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
      {/* Top 3 horizontal dashes (shifted slightly left) -> morphs into '\' diagonal */}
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

      {/* Bottom 3 shorter dashes (staggered slightly right) -> morphs into '/' diagonal */}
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
};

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

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { isDark } = useTheme();
  const { profile } = useSiteContent();
  const { user, logout, openProfileModal } = useUserAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const openSearch = useCallback(() => {
    setIsSearchOpen(true);
  }, []);
  const closeSearch = useCallback(() => setIsSearchOpen(false), []);

  const location = useLocation();
  const navbarBrand = resolveNavbarBrand(profile?.brandName);
  const currentRouteWithSearch = `${location.pathname}${location.search}`;
  const loginHref =
    location.pathname === "/login" || currentRouteWithSearch === "/"
      ? "/login"
      : `/login?redirect=${encodeURIComponent(currentRouteWithSearch)}`;

  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => {
      document.removeEventListener("mousedown", handler);
    };
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen((v) => !v);
      }
    };
    const handleOpenSearchEvent = () => {
      setIsSearchOpen(true);
    };
    document.addEventListener("keydown", handler);
    window.addEventListener("nikhil-search:open", handleOpenSearchEvent);
    return () => {
      document.removeEventListener("keydown", handler);
      window.removeEventListener("nikhil-search:open", handleOpenSearchEvent);
    };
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
      "relative inline-flex h-8 shrink-0 items-center rounded-md px-2 text-sm font-medium transition-colors duration-150 select-none whitespace-nowrap",
      isActive
        ? isDark
          ? "text-[#eef0f5]"
          : "text-slate-950"
        : isDark
          ? "text-[#8b93a7] hover:text-[#eef0f5]"
          : "text-slate-600 hover:text-slate-950",
    );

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
            ? "border-white/[0.08] bg-[#090a0f]/92 text-[#eef0f5]"
            : "border-black/[0.08] bg-[#f5f7fa]/92 text-slate-900",
        )}
      >
        <div className="relative mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          {/* Hamburger Button — Mobile */}
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className={clsx(
              "btn-craft flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150 active:scale-[0.94] xl:hidden",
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

          {/* Left Editorial Cluster: Serif Brand + Quiet Inline Links (Desktop) / Centered Ask Me (Mobile) */}
          <div className="absolute left-1/2 -translate-x-1/2 xl:static xl:flex xl:items-center xl:gap-6 xl:translate-x-0">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                window.dispatchEvent(
                  new CustomEvent("nikhil-ai:open", { detail: { mode: "full" } }),
                );
              }}
              onPointerDown={() => {
                import("@/components/ai/NikhilAIWidget");
              }}
              aria-label="Open full Nikhil AI chat"
              className={clsx(
                "group btn-craft inline-flex h-8 items-center gap-2 rounded-full border px-3 text-xs font-medium transition-colors duration-150 xl:hidden",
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
              onClick={() => {
                setOpen(false);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={clsx(
                "hidden h-8 shrink-0 items-center rounded-md transition-opacity duration-150 hover:opacity-80 xl:inline-flex",
                isDark ? "text-[#eef0f5]" : "text-slate-950",
              )}
            >
              <span
                id="navbar-logo-text"
                className="font-serif text-[23px] font-normal leading-none tracking-[0.01em] whitespace-nowrap select-none"
              >
                {navbarBrand}
              </span>
            </Link>

            {/* Desktop Navigation — Flat Editorial Links aligned left beside brand */}
            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-1 xl:flex"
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
                        <span
                          aria-hidden="true"
                          className={clsx(
                            "pointer-events-none absolute inset-x-2 -bottom-0.5 h-[1.5px] rounded-full",
                            isDark ? "bg-emerald-400" : "bg-emerald-700",
                          )}
                        />
                      ) : null}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Mobile right controls */}
          <div className="ml-auto flex items-center gap-1.5 xl:hidden">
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

          {/* Desktop Right Controls — Find [Ctrl K], Theme, Resume ↗, Sign in / Profile */}
          <div className="hidden shrink-0 items-center gap-2 xl:flex">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Open search"
              title="Search (Ctrl+K)"
              className={clsx(
                "btn-craft inline-flex h-8 shrink-0 items-center gap-2 rounded-lg border px-2.5 text-xs font-medium",
                isDark
                  ? "border-white/[0.10] bg-[#11141c] text-[#a3a9b8] hover:border-white/[0.22] hover:text-[#eef0f5]"
                  : "border-black/[0.10] bg-white text-slate-700 hover:border-black/[0.22] hover:text-slate-950",
              )}
            >
              <Search size={13} strokeWidth={1.5} className="btn-icon-pop shrink-0" />
              <span>Find</span>
              <kbd
                className={clsx(
                  "rounded border px-1 py-px font-mono text-[10px] leading-tight",
                  isDark
                    ? "border-white/[0.12] bg-[#090a0f] text-[#8b93a7]"
                    : "border-black/[0.10] bg-[#f5f7fa] text-slate-500",
                )}
              >
                Ctrl K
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
              href={
                profile?.resumeFullStack ||
                QUICK_CONTACT.resumeFullStack ||
                "/images/resume/Nikhil_Agrahari_Resume.pdf"
              }
              target="_blank"
              rel="noreferrer"
              className={clsx(
                "group btn-craft inline-flex h-8 shrink-0 items-center gap-1 rounded-lg px-3 text-xs font-medium",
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
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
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
                      transition={{ duration: 0.15, ease: "easeOut" }}
                      className="absolute right-0 z-50 mt-2.5 w-64 rounded-xl border border-black/[0.10] bg-white p-1.5 text-slate-900 shadow-sm dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5]"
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
                  "btn-craft inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium",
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

      {/* Mobile Curved Overlay Navigation */}
      <MobileNavOverlay
        open={open}
        onClose={() => setOpen(false)}
        isDark={isDark}
        user={user}
        logout={logout}
        profile={profile}
        loginHref={loginHref}
      />

      <SearchModal isOpen={isSearchOpen} onClose={closeSearch} />
    </header>
  );
};

export default Navbar;
