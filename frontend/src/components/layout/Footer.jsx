import { memo, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUp, Check, Copy, Search, Sun } from "lucide-react";
import { LEGAL_LINKS, QUICK_CONTACT, SITE_PROFILE } from "@/constants/siteData";
import { useSiteContent } from "@/context/SiteContentContext";
import { useUserAuth } from "@/context/UserAuthContext";
import { prefetchRoute } from "@/utils/prefetchRoute";

const getIstClockString = () => {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "00:00";
  }
};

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

const Footer = () => {
  const { profile, contact } = useSiteContent();
  const { user } = useUserAuth();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [istTime, setIstTime] = useState(getIstClockString);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIstTime(getIstClockString());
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

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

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
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.45fr] lg:gap-12">
          {/* Closing Editorial CTA */}
          <div>
            <h2 className="max-w-sm font-serif text-3xl font-normal leading-[1.14] tracking-[0.01em] text-slate-900 sm:text-4xl dark:text-[#eef0f5]">
              Internships, freelance projects and collaborations, by email.
            </h2>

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
            <Sun size={13} strokeWidth={1.5} className="shrink-0" />
            <span>{istTime} in Lucknow, India IST</span>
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
            . All rights reserved.
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex items-center gap-1 font-mono text-xs text-slate-700 transition-colors duration-150 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:text-[#c2c7d4] dark:hover:text-white"
          >
            <span>Back to top</span>
            <ArrowUp size={13} strokeWidth={1.5} className="btn-icon-up" />
          </button>
        </div>
      </div>
    </footer>
  );
};

const MemoizedFooter = memo(Footer);
MemoizedFooter.displayName = "Footer";

export default MemoizedFooter;
