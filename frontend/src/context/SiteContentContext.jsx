/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Award,
  BookOpen,
  Briefcase,
  Code2,
  Cpu,
  GitBranch,
  Rocket,
  Shield,
  Trophy,
} from "lucide-react";
import {
  ABOUT_STORY,
  FOCUS_AREAS,
  QUICK_CONTACT,
  SITE_PROFILE,
  SKILL_GROUPS,
  STATS_METRICS,
} from "@/constants/siteData";
import { SERVICE_OFFERINGS } from "@/data/servicesData";
import { journeyData as STATIC_JOURNEY_DATA } from "@/data/journeyData";
import {
  DEFAULT_SEASON_SETTINGS,
  normalizeSeasonSettings,
} from "@/constants/seasonConfig";
import {
  DEFAULT_NEW_YEAR_SETTINGS,
  normalizeNewYearSettings,
} from "@/constants/celebrationConfig";
import { useCodingStats } from "@/hooks/useCodingStats";
import { getSiteContent } from "@/services/siteContent.service";
import { getJourneyEntries } from "@/services/journey.service";
import { CACHE_KEYS, readCache, writeCache } from "@/utils/clientCache";

const CMS_CHANNEL_NAME = "portfolio_cms_sync";

const JOURNEY_CATEGORY_ICONS = {
  "Academic Programs": BookOpen,
  "Open Source": GitBranch,
  Certifications: Award,
  Internships: Briefcase,
  Workshops: Cpu,
  "Startup Events": Rocket,
  Hackathons: Trophy,
  Achievements: Shield,
  Projects: Code2,
};

const CANONICAL_RESUME_PATH = "/images/resume/Nikhil_Agrahari_Resume.pdf";
const LEGACY_RESUME_RE = /(WebDev_Resume\.pdf|CyberSecurity_Resume\.pdf)/i;

const normalizeResumeUrl = (value) => {
  const cleaned = String(value || "").trim();
  if (!cleaned || LEGACY_RESUME_RE.test(cleaned)) {
    return CANONICAL_RESUME_PATH;
  }
  return cleaned;
};

export const DEFAULT_SITE_SECTIONS = {
  profile: {
    brandName: SITE_PROFILE.brandName || "Nikhil",
    fullName: SITE_PROFILE.fullName || "Nikhil Agrahari",
    headlineFirst: "Nikhil",
    headlineAccent: "Agrahari",
    roleTitle: "Full-Stack Developer working with AI alongside SOC analysis.",
    educationLine: "BCA at BBDU Lucknow, India",
    location: SITE_PROFILE.location || "Lucknow, Uttar Pradesh, India",
    availabilityPill: "Open for Internships & Freelance",
    availableBadge: "Available",
    introText: SITE_PROFILE.intro || "",
    profileImage: SITE_PROFILE.profileImage || "/images/profile/nikhil-upload-hero.png",
    resumeFullStack: normalizeResumeUrl(QUICK_CONTACT.resumeFullStack),
    resumeSecurity: normalizeResumeUrl(QUICK_CONTACT.resumeSecurity),
    bannerEnabled: false,
    bannerTitle: "Open to opportunities",
    bannerSubtitle: "Internships, freelance and collaborations",
    bannerCta: "Let's talk",
    footerBio:
      "Full-stack developer and SOC analyst focused on clean architecture, tested APIs, and dependable delivery.",
    footerRoleLine: "Full-Stack Developer & SOC Analyst",
  },
  about: {
    heroBadge: "",
    heroHeadline: "About",
    heroAccent: "Me",
    heroBio:
      "Third-year BCA student at Babu Banarasi Das University, Lucknow and Full-Stack Developer focused on MERN architectures, real-time messaging, and application security.",
    storyParagraphs: ABOUT_STORY,
    focusAreas: FOCUS_AREAS,
  },
  skills: {
    heroHeadline: "Skills",
    heroAccent: "",
    heroBio:
      "Production tools, frameworks, databases, and offensive/defensive security utilities used across shipped applications and lab environments.",
    skillGroups: SKILL_GROUPS,
  },
  contact: {
    email: QUICK_CONTACT.email,
    billingEmail: QUICK_CONTACT.billingEmail,
    supportEmail: QUICK_CONTACT.supportEmail,
    phone: QUICK_CONTACT.phone,
    whatsapp: QUICK_CONTACT.whatsapp,
    twitter: QUICK_CONTACT.twitter,
    instagram: QUICK_CONTACT.instagram,
    linkedin: QUICK_CONTACT.linkedin,
    github: QUICK_CONTACT.github,
    leetcode: QUICK_CONTACT.leetcode,
    gfg: QUICK_CONTACT.gfg,
    tryhackme: QUICK_CONTACT.tryhackme,
    medium: QUICK_CONTACT.medium,
    location: SITE_PROFILE.location || "Lucknow, Uttar Pradesh, India",
    responseSla: "Within 12-24h",
  },
  services: {
    heroHeadline: "Services",
    heroAccent: "",
    heroBio:
      "Transparent deliverables, clear turnaround times, and secure checkout built for founders, teams, and individuals who want reliable technical execution.",
    offerings: SERVICE_OFFERINGS,
  },
  season: DEFAULT_SEASON_SETTINGS,
  newYear: DEFAULT_NEW_YEAR_SETTINGS,
};

const mergeJourneyList = (staticItems, dbItems = []) => {
  if (!Array.isArray(dbItems) || dbItems.length === 0) {
    return staticItems;
  }

  const map = new Map();
  staticItems.forEach((item) => {
    map.set(item.id, item);
  });

  dbItems.forEach((doc) => {
    const key = doc.entryId || doc.id || String(doc._id);
    if (key === "ecsoc-2026" || doc.status === "draft") {
      map.delete(key);
      return;
    }
    const existing = map.get(key) || {};
    const merged = {
      ...existing,
      ...doc,
      id: key,
      icon:
        existing.icon ||
        JOURNEY_CATEGORY_ICONS[doc.category] ||
        Award,
      details:
        doc.details && Object.keys(doc.details).length > 0
          ? { ...(existing.details || {}), ...doc.details }
          : existing.details,
    };
    map.set(key, merged);
  });

  return Array.from(map.values()).sort((a, b) => {
    if (a.year !== b.year) return a.year - b.year;
    return String(a.duration || "").localeCompare(String(b.duration || ""));
  });
};

const mergeSectionsWithDefaults = (rawSections = {}) => {
  const merged = {};
  Object.keys(DEFAULT_SITE_SECTIONS).forEach((sectionKey) => {
    const base = DEFAULT_SITE_SECTIONS[sectionKey];
    const override = rawSections?.[sectionKey];
    if (override && typeof override === "object") {
      const nextSection = { ...base, ...override };
      if (sectionKey === "profile") {
        nextSection.resumeFullStack = normalizeResumeUrl(nextSection.resumeFullStack);
        nextSection.resumeSecurity = nextSection.resumeFullStack;
      }
      if (sectionKey === "season") {
        merged[sectionKey] = normalizeSeasonSettings(override);
        return;
      }
      if (sectionKey === "newYear") {
        merged[sectionKey] = normalizeNewYearSettings(override);
        return;
      }
      merged[sectionKey] = nextSection;
    } else {
      merged[sectionKey] = base;
    }
  });
  return merged;
};

const SiteContentContext = createContext({
  sections: DEFAULT_SITE_SECTIONS,
  profile: DEFAULT_SITE_SECTIONS.profile,
  about: DEFAULT_SITE_SECTIONS.about,
  skills: DEFAULT_SITE_SECTIONS.skills,
  contact: DEFAULT_SITE_SECTIONS.contact,
  services: DEFAULT_SITE_SECTIONS.services,
  season: DEFAULT_SITE_SECTIONS.season,
  newYear: DEFAULT_SITE_SECTIONS.newYear,
  statsMetrics: STATS_METRICS,
  journeyItems: STATIC_JOURNEY_DATA,
  loading: false,
  siteContentReady: true,
  refreshSiteContent: async () => {},
});

export const broadcastSiteContentSync = (sectionsPayload = null) => {
  if (typeof window === "undefined") return;
  try {
    if (sectionsPayload && typeof sectionsPayload === "object") {
      writeCache(CACHE_KEYS.SITE_CONTENT, sectionsPayload);
    }
    if ("BroadcastChannel" in window) {
      const channel = new BroadcastChannel(CMS_CHANNEL_NAME);
      channel.postMessage({
        type: "CMS_UPDATED",
        at: Date.now(),
        sections: sectionsPayload || null,
      });
      channel.close();
    }
  } catch {
    // ignore
  }
  window.dispatchEvent(
    new CustomEvent("portfolio:cms-updated", {
      detail: { sections: sectionsPayload || null },
    }),
  );
};

export const SiteContentProvider = ({ children }) => {
  const [sections, setSections] = useState(() => {
    const cachedSections = readCache(CACHE_KEYS.SITE_CONTENT)?.data;
    return cachedSections
      ? mergeSectionsWithDefaults(cachedSections)
      : DEFAULT_SITE_SECTIONS;
  });
  const [siteContentReady, setSiteContentReady] = useState(() =>
    Boolean(readCache(CACHE_KEYS.SITE_CONTENT)?.data),
  );
  const [journeyItems, setJourneyItems] = useState(() => {
    const cachedJourney = readCache(CACHE_KEYS.JOURNEY)?.data;
    return Array.isArray(cachedJourney) && cachedJourney.length > 0
      ? mergeJourneyList(STATIC_JOURNEY_DATA, cachedJourney)
      : STATIC_JOURNEY_DATA;
  });
  const [loading, setLoading] = useState(false);
  const { github, leetcode, isLive } = useCodingStats();

  const refreshSiteContent = useCallback(async () => {
    setLoading(true);
    try {
      const [siteRes, journeyRes] = await Promise.allSettled([
        getSiteContent(),
        getJourneyEntries(),
      ]);

      if (siteRes.status === "fulfilled" && siteRes.value?.data?.sections) {
        setSections(mergeSectionsWithDefaults(siteRes.value.data.sections));
      }

      if (journeyRes.status === "fulfilled" && Array.isArray(journeyRes.value?.data)) {
        setJourneyItems(mergeJourneyList(STATIC_JOURNEY_DATA, journeyRes.value.data));
      }
    } catch {
      // keep cached/fallback defaults
    } finally {
      setSiteContentReady(true);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSiteContent();

    const handleSyncEvent = (event) => {
      const payload = event?.detail?.sections || event?.data?.sections;
      if (payload && typeof payload === "object") {
        writeCache(CACHE_KEYS.SITE_CONTENT, payload);
        setSections(mergeSectionsWithDefaults(payload));
      }
      refreshSiteContent();
    };

    let channel = null;
    if (typeof window !== "undefined") {
      window.addEventListener("portfolio:cms-updated", handleSyncEvent);
      window.addEventListener("online", handleSyncEvent);
      if ("BroadcastChannel" in window) {
        try {
          channel = new BroadcastChannel(CMS_CHANNEL_NAME);
          channel.onmessage = (msgEvent) => handleSyncEvent(msgEvent);
        } catch {
          channel = null;
        }
      }
    }

    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("portfolio:cms-updated", handleSyncEvent);
        window.removeEventListener("online", handleSyncEvent);
      }
      if (channel) {
        channel.close();
      }
    };
  }, [refreshSiteContent]);

  const statsMetrics = useMemo(
    () =>
      STATS_METRICS.map((item) => {
        if (item.id === "leetcode" && isLive && leetcode?.totalSolved) {
          return {
            ...item,
            value: leetcode.totalSolved.toLocaleString("en-US"),
          };
        }
        if (item.id === "github" && isLive && github?.publicRepos) {
          return {
            ...item,
            value: github.publicRepos.toLocaleString("en-US"),
          };
        }
        return item;
      }),
    [github?.publicRepos, isLive, leetcode?.totalSolved],
  );

  const value = useMemo(
    () => ({
      sections,
      profile: sections.profile,
      about: sections.about,
      skills: sections.skills,
      contact: sections.contact,
      services: sections.services,
      season: sections.season,
      newYear: sections.newYear,
      statsMetrics,
      journeyItems,
      loading,
      siteContentReady,
      refreshSiteContent,
    }),
    [sections, statsMetrics, journeyItems, loading, siteContentReady, refreshSiteContent],
  );

  return (
    <SiteContentContext.Provider value={value}>
      {children}
    </SiteContentContext.Provider>
  );
};

export const useSiteContent = () => useContext(SiteContentContext);
