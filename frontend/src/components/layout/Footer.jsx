import { memo, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { ArrowUp, Check, Copy, Moon, Search, Sun } from "lucide-react";
import { LEGAL_LINKS, QUICK_CONTACT, SITE_PROFILE } from "@/constants/siteData";
import { useSiteContent } from "@/context/SiteContentContext";
import { useTheme } from "@/context/ThemeContext";
import { useUserAuth } from "@/context/UserAuthContext";
import { prefetchRoute } from "@/utils/prefetchRoute";

const getIstClockInfo = () => {
  try {
    const now = new Date();
    const formatted = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(now);
    const hour = Number(formatted.split(":")[0]) || 0;
    return { time: formatted, isDaytime: hour >= 6 && hour < 18 };
  } catch {
    return { time: "00:00", isDaytime: true };
  }
};

const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const FooterColumnGroup = ({ label, children }) => (
  <div>
    <div className="mb-4 flex items-center gap-3">
      <span className="font-mono text-xs text-slate-500 dark:text-[#8b93a7]">{label}</span>
      <span
        aria-hidden="true"
        className="h-px flex-1 border-t border-dashed border-black/[0.14] dark:border-white/[0.16]"
      />
    </div>
    <div className="flex flex-col gap-2.5 text-sm font-medium text-slate-800 dark:text-[#e2e6f0]">
      {children}
    </div>
  </div>
);

const StarBackToTopFlight = ({ flight, isDark, onComplete }) => {
  const pathRef = useRef(null);
  const trailRef = useRef(null);
  const headGroupRef = useRef(null);
  const glowRef = useRef(null);

  useEffect(() => {
    if (!flight || !pathRef.current) return undefined;

    const pathEl = pathRef.current;
    const totalLength = pathEl.getTotalLength();
    if (!totalLength) {
      onComplete?.();
      return undefined;
    }

    let rafId = null;
    const duration = 920;
    const startTime = performance.now();
    let logoPulsed = false;

    const tick = (now) => {
      const elapsed = now - startTime;
      const raw = Math.min(1, elapsed / duration);
      const t = easeInOutCubic(raw);

      const headLen = t * totalLength;
      const maxTrailLen = Math.min(totalLength * 0.38, 220);
      const trailLen =
        raw < 0.25
          ? (raw / 0.25) * maxTrailLen
          : raw > 0.78
            ? ((1 - raw) / 0.22) * maxTrailLen
            : maxTrailLen;
      const visibleTrail = Math.max(0, Math.min(headLen, trailLen));

      if (trailRef.current) {
        trailRef.current.style.strokeDasharray = `${visibleTrail} ${totalLength}`;
        trailRef.current.style.strokeDashoffset = `${visibleTrail - headLen}`;
        trailRef.current.style.opacity = raw > 0.9 ? `${Math.max(0, (1 - raw) / 0.1)}` : "1";
      }

      const pt = pathEl.getPointAtLength(headLen);
      const prevPt = pathEl.getPointAtLength(Math.max(0, headLen - 4));
      const angleDeg =
        (Math.atan2(pt.y - prevPt.y, pt.x - prevPt.x) * 180) / Math.PI;

      if (headGroupRef.current) {
        const starScale =
          raw < 0.12
            ? 0.4 + (raw / 0.12) * 0.65
            : raw > 0.85
              ? Math.max(0, (1 - raw) / 0.15)
              : 1.05;
        headGroupRef.current.setAttribute(
          "transform",
          `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${angleDeg.toFixed(1)}) scale(${starScale.toFixed(2)})`,
        );
      }

      if (raw >= 0.86 && !logoPulsed) {
        logoPulsed = true;
        const logoEl = document.getElementById("navbar-logo-text");
        if (logoEl) {
          logoEl.animate(
            [
              {
                transform: "scale(1)",
                color: isDark ? "#eef0f5" : "#0f172a",
              },
              {
                transform: "scale(1.06)",
                color: isDark ? "#34d399" : "#047857",
              },
              {
                transform: "scale(1)",
                color: isDark ? "#eef0f5" : "#0f172a",
              },
            ],
            {
              duration: 520,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            },
          );
        }
      }

      if (glowRef.current) {
        const burst = raw >= 0.84 ? Math.sin(((raw - 0.84) / 0.16) * Math.PI) : 0;
        glowRef.current.style.opacity = `${Math.max(0, burst * 0.9)}`;
        glowRef.current.setAttribute(
          "r",
          `${(4 + Math.max(0, burst) * 14).toFixed(1)}`,
        );
      }

      if (raw < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        onComplete?.();
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [flight, isDark, onComplete]);

  if (!flight || typeof document === "undefined") return null;

  const { startX, startY, ctrlX, ctrlY, endX, endY } = flight;
  const d = `M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`;
  const headColor = isDark ? "#eef0f5" : "#0f172a";
  const accentColor = isDark ? "#34d399" : "#047857";

  return createPortal(
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] h-full w-full overflow-visible"
      width="100%"
      height="100%"
    >
      <defs>
        <linearGradient
          id="footer-star-curve-grad"
          gradientUnits="userSpaceOnUse"
          x1={startX}
          y1={startY}
          x2={endX}
          y2={endY}
        >
          <stop offset="0%" stopColor={accentColor} stopOpacity="0" />
          <stop offset="45%" stopColor={accentColor} stopOpacity="0.65" />
          <stop offset="100%" stopColor={headColor} stopOpacity="1" />
        </linearGradient>
      </defs>

      {/* Hidden geometry curve reference */}
      <path ref={pathRef} d={d} fill="none" stroke="none" />

      {/* Subtle guiding curve trace */}
      <path
        d={d}
        fill="none"
        stroke={accentColor}
        strokeWidth="1"
        strokeOpacity="0.14"
        strokeDasharray="3 6"
      />

      {/* Active shooting-star tail line */}
      <path
        ref={trailRef}
        d={d}
        fill="none"
        stroke="url(#footer-star-curve-grad)"
        strokeWidth="2.2"
        strokeLinecap="round"
        style={{ strokeDasharray: "0 9999" }}
      />

      {/* Arrival spark ring at Nikhil */}
      <circle
        ref={glowRef}
        cx={endX}
        cy={endY}
        r="6"
        fill="none"
        stroke={accentColor}
        strokeWidth="1.5"
        style={{ opacity: 0 }}
      />

      {/* 4-point star head */}
      <g ref={headGroupRef} transform={`translate(${startX}, ${startY})`}>
        <path
          d="M 0 -7 L 1.8 -1.8 L 7 0 L 1.8 1.8 L 0 7 L -1.8 1.8 L -7 0 L -1.8 -1.8 Z"
          fill={headColor}
        />
        <circle cx="0" cy="0" r="2" fill={accentColor} />
      </g>
    </svg>,
    document.body,
  );
};

const Footer = () => {
  const { profile, contact } = useSiteContent();
  const { isDark } = useTheme();
  const { user } = useUserAuth();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [istClock, setIstClock] = useState(getIstClockInfo);
  const [starFlight, setStarFlight] = useState(null);
  const copyTimerRef = useRef(null);
  const backTopBtnRef = useRef(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIstClock(getIstClockInfo());
    }, 30000);
    return () => {
      window.clearInterval(timer);
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const email = contact?.email || QUICK_CONTACT.email || "nikhilagrahari.main@gmail.com";
  const resumeHref =
    profile?.resumeFullStack ||
    QUICK_CONTACT.resumeFullStack ||
    "/images/resume/Nikhil_Agrahari_Resume.pdf";

  const handleCopyEmail = useCallback(() => {
    if (!email || typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      return;
    }
    navigator.clipboard
      .writeText(email)
      .then(() => {
        setCopiedEmail(true);
        if (copyTimerRef.current) {
          window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 1800);
      })
      .catch(() => {});
  }, [email]);

  const scrollToTop = useCallback(() => {
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (reduceMotion) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    const activeLenis = typeof window !== "undefined" ? window.__activeLenis : null;
    if (activeLenis && typeof activeLenis.scrollTo === "function") {
      activeLenis.scrollTo(0, { duration: 0.92 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    const btnRect = backTopBtnRef.current?.getBoundingClientRect();
    const startX = btnRect ? btnRect.left + btnRect.width / 2 : window.innerWidth - 64;
    const startY = btnRect ? btnRect.top + btnRect.height / 2 : window.innerHeight - 40;

    const logoEl = document.getElementById("navbar-logo-text");
    const logoRect = logoEl?.getBoundingClientRect();
    const hasVisibleDesktopLogo = Boolean(logoRect && logoRect.width > 0 && logoRect.height > 0);

    let endX = window.innerWidth / 2;
    let endY = 28;

    if (hasVisibleDesktopLogo) {
      endX = logoRect.left + logoRect.width / 2;
      endY = logoRect.top + logoRect.height / 2;
    } else {
      const mobileHeaderCenter = document.querySelector("header button[aria-label*='Nikhil AI']");
      const mRect = mobileHeaderCenter?.getBoundingClientRect();
      if (mRect && mRect.width > 0) {
        endX = mRect.left + mRect.width / 2;
        endY = mRect.top + mRect.height / 2;
      }
    }

    const midY = startY * 0.42 + endY * 0.58;
    const ctrlX = hasVisibleDesktopLogo
      ? Math.min(window.innerWidth - 36, Math.max(startX * 0.82, endX + 260))
      : Math.max(28, Math.min(window.innerWidth - 28, startX + 36));
    const ctrlY = Math.max(endY + 48, midY - 60);

    setStarFlight({
      id: Date.now(),
      startX,
      startY,
      ctrlX,
      ctrlY,
      endX,
      endY,
    });
  }, []);

  const clearStarFlight = useCallback(() => {
    setStarFlight(null);
  }, []);

  const openAssistant = () => {
    window.dispatchEvent(new CustomEvent("nikhil-ai:open"));
  };

  const openSearch = () => {
    window.dispatchEvent(new CustomEvent("nikhil-search:open"));
  };

  const siteLinks = [
    { label: "Home", to: "/" },
    { label: "Projects", to: "/projects" },
    { label: "Services", to: "/services" },
    { label: "Journey", to: "/journey" },
    { label: "Blog", to: "/blog" },
    { label: "About", to: "/about" },
    { label: "Skills", to: "/skills" },
  ];

  const profileLinks = [
    { label: "GitHub", href: contact?.github || QUICK_CONTACT.github },
    { label: "LinkedIn", href: contact?.linkedin || QUICK_CONTACT.linkedin },
    { label: "X", href: contact?.twitter || QUICK_CONTACT.twitter },
    { label: "LeetCode", href: contact?.leetcode || QUICK_CONTACT.leetcode },
    { label: "GeeksforGeeks", href: contact?.gfg || QUICK_CONTACT.gfg },
    { label: "TryHackMe", href: contact?.tryhackme || QUICK_CONTACT.tryhackme },
    { label: "Medium", href: contact?.medium || QUICK_CONTACT.medium },
    { label: "Resume", href: resumeHref },
  ].filter((item) => Boolean(item.href));

  return (
    <footer className="relative border-t border-black/[0.08] bg-[#f5f7fa] text-slate-900 transition-colors duration-150 dark:border-white/[0.08] dark:bg-[#090a0f] dark:text-[#eef0f5]">
      <div className="mx-auto w-full max-w-6xl px-4 pt-12 pb-24 sm:px-6 sm:pb-20 lg:px-10">
        {/* Desktop Split: CTA Left + 4 Link Columns Right */}
        <div className="grid gap-10 lg:grid-cols-[0.88fr_1.42fr] lg:gap-12">
          {/* Closing Editorial CTA */}
          <div>
            <h2 className="max-w-sm font-serif text-3xl font-normal leading-[1.12] tracking-[0.01em] text-slate-900 sm:text-4xl dark:text-[#eef0f5]">
              Have a product or role in mind? Let&apos;s connect.
            </h2>

            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8]">
              Software engineering internships, full-stack web builds, and OWASP application security reviews.
            </p>

            <div className="mt-5 inline-flex items-stretch overflow-hidden rounded-lg border border-black/[0.12] bg-white dark:border-white/[0.14] dark:bg-[#11141c]">
              <a
                href={`mailto:${email}`}
                className="inline-flex h-10 items-center bg-slate-900 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-slate-800 sm:text-sm dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
              >
                Email me
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label={copiedEmail ? "Email copied" : "Copy email address"}
                title={copiedEmail ? "Copied" : "Copy email"}
                className="inline-flex w-10 items-center justify-center border-l border-black/[0.10] text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-950 dark:border-white/[0.10] dark:text-[#a3a9b8] dark:hover:bg-white/[0.06] dark:hover:text-white"
              >
                {copiedEmail ? (
                  <Check size={15} strokeWidth={1.6} className="text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy size={14} strokeWidth={1.5} />
                )}
              </button>
            </div>

            <p className="mt-2.5 font-mono text-xs text-slate-500 dark:text-[#8b93a7]">
              {email}
            </p>
          </div>

          {/* Link Columns: Site, Profiles, Help, Policies */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
            <FooterColumnGroup label="Site">
              {siteLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onMouseEnter={() => prefetchRoute(item.to)}
                  onFocus={() => prefetchRoute(item.to)}
                  className="w-fit transition-colors duration-150 hover:text-emerald-700 dark:hover:text-emerald-400"
                >
                  {item.label}
                </Link>
              ))}
            </FooterColumnGroup>

            <FooterColumnGroup label="Profiles">
              {profileLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="w-fit transition-colors duration-150 hover:text-emerald-700 dark:hover:text-emerald-400"
                >
                  {item.label}
                </a>
              ))}
            </FooterColumnGroup>

            <FooterColumnGroup label="Help">
              <button
                type="button"
                onClick={openAssistant}
                className="w-fit text-left transition-colors duration-150 hover:text-emerald-700 dark:hover:text-emerald-400"
              >
                Ask the assistant
              </button>
              <Link
                to="/support"
                onMouseEnter={() => prefetchRoute("/support")}
                onFocus={() => prefetchRoute("/support")}
                className="w-fit transition-colors duration-150 hover:text-emerald-700 dark:hover:text-emerald-400"
              >
                Support my work
              </Link>
              <Link
                to={user ? "/profile" : "/login"}
                className="w-fit transition-colors duration-150 hover:text-emerald-700 dark:hover:text-emerald-400"
              >
                {user ? "My Activity" : "Sign in"}
              </Link>
              <Link
                to="/contact"
                onMouseEnter={() => prefetchRoute("/contact")}
                onFocus={() => prefetchRoute("/contact")}
                className="w-fit transition-colors duration-150 hover:text-emerald-700 dark:hover:text-emerald-400"
              >
                Contact
              </Link>
            </FooterColumnGroup>

            <FooterColumnGroup label="Policies">
              {LEGAL_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onMouseEnter={() => prefetchRoute(item.to)}
                  onFocus={() => prefetchRoute(item.to)}
                  className="w-fit transition-colors duration-150 hover:text-emerald-700 dark:hover:text-emerald-400"
                >
                  {item.label}
                </Link>
              ))}
            </FooterColumnGroup>
          </div>
        </div>

        {/* Live Location Time + Quick Search Keycap */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.08] pt-6 font-mono text-xs text-slate-500 dark:border-white/[0.08] dark:text-[#8b93a7]">
          <div className="inline-flex items-center gap-2 tabular-nums">
            {istClock.isDaytime ? (
              <Sun size={13} strokeWidth={1.5} className="shrink-0" />
            ) : (
              <Moon size={13} strokeWidth={1.5} className="shrink-0" />
            )}
            <span>{istClock.time} IST · Lucknow, India</span>
          </div>

          <button
            type="button"
            onClick={openSearch}
            className="inline-flex items-center gap-2 rounded px-1 py-0.5 transition-colors duration-150 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:hover:text-[#eef0f5]"
          >
            <Search size={13} strokeWidth={1.5} />
            <span>Find</span>
            <kbd className="rounded border border-black/[0.12] bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:border-white/[0.14] dark:bg-[#11141c] dark:text-[#a3a9b8]">
              Ctrl K
            </kbd>
          </button>
        </div>

        {/* Copyright + Back to Top */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.08] pt-5 text-xs text-slate-500 dark:border-white/[0.08] dark:text-[#8b93a7]">
          <p>
            &copy; {new Date().getFullYear()}{" "}
            <Link
              to="/admin/login"
              className="transition-colors duration-150 hover:text-slate-900 dark:hover:text-[#eef0f5]"
            >
              {SITE_PROFILE.fullName}
            </Link>
            . Full-Stack &amp; AppSec Engineer.
          </p>

          <button
            ref={backTopBtnRef}
            type="button"
            onClick={scrollToTop}
            className="group inline-flex items-center gap-1.5 font-mono text-xs text-slate-700 transition-colors duration-150 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:text-[#c2c7d4] dark:hover:text-white"
          >
            <span>Back to top</span>
            <ArrowUp size={13} strokeWidth={1.5} className="btn-icon-up" />
          </button>
        </div>
      </div>

      <StarBackToTopFlight
        key={starFlight?.id || "idle"}
        flight={starFlight}
        isDark={isDark}
        onComplete={clearStarFlight}
      />
    </footer>
  );
};

const MemoizedFooter = memo(Footer);
MemoizedFooter.displayName = "Footer";

export default MemoizedFooter;
