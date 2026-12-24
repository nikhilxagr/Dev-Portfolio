import { api } from "./api";
import { QUICK_CONTACT } from "@/constants/siteData";

const STORAGE_PREFIX = "portfolio_coding_stats_v2";
const CLIENT_CACHE_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours + daily key rollover
const PUBLIC_FETCH_TIMEOUT_MS = 8500;

export const extractTrailingYearCalendar = (contributions = []) => {
  const dayMap = new Map();
  for (const entry of contributions) {
    if (!entry?.date) continue;
    dayMap.set(entry.date, (dayMap.get(entry.date) || 0) + (Number(entry.count) || 0));
  }

  const now = new Date();
  const endDateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate(),
  ).padStart(2, "0")}`;
  const endDate = new Date(`${endDateStr}T00:00:00Z`);
  const currentWeekSunday = new Date(endDate);
  currentWeekSunday.setUTCDate(currentWeekSunday.getUTCDate() - currentWeekSunday.getUTCDay());
  const gridStart = new Date(currentWeekSunday);
  gridStart.setUTCDate(gridStart.getUTCDate() - 52 * 7);
  const yearWindowStart = new Date(endDate);
  yearWindowStart.setUTCDate(yearWindowStart.getUTCDate() - 364);
  const yearWindowStartStr = yearWindowStart.toISOString().slice(0, 10);

  const calendarDays = [];
  let trailingYearContributions = 0;
  for (let d = new Date(gridStart); d <= endDate; d.setUTCDate(d.getUTCDate() + 1)) {
    const iso = d.toISOString().slice(0, 10);
    const count = dayMap.get(iso) || 0;
    calendarDays.push({ date: iso, count });
    if (iso >= yearWindowStartStr && iso <= endDateStr) {
      trailingYearContributions += count;
    }
  }

  return {
    calendarDays,
    trailingYearContributions,
    calendarEndDate: endDateStr,
  };
};

export const extractUsernameFromUrl = (url, fallback = "nikhilxagr") => {
  try {
    const parts = new URL(url).pathname.split("/").filter(Boolean);
    return parts[parts.length - 1] || fallback;
  } catch {
    return fallback;
  }
};

export const DEFAULT_GITHUB_USERNAME = extractUsernameFromUrl(
  QUICK_CONTACT.github,
  "nikhilxagr",
);
export const DEFAULT_LEETCODE_USERNAME = extractUsernameFromUrl(
  QUICK_CONTACT.leetcode,
  "nikhilxagr",
);

export const STATIC_CODING_STATS_FALLBACK = {
  github: {
    username: DEFAULT_GITHUB_USERNAME,
    profileUrl: QUICK_CONTACT.github || `https://github.com/${DEFAULT_GITHUB_USERNAME}`,
    publicRepos: 40,
    totalContributions: 1657,
    currentStreak: 437,
    longestStreak: 437,
    isStreakActive: true,
    sinceLabel: "Since Sep 2024",
    calendarDays: [],
    trailingYearContributions: null,
    calendarEndDate: null,
    source: "fallback",
  },
  leetcode: {
    username: DEFAULT_LEETCODE_USERNAME,
    profileUrl: QUICK_CONTACT.leetcode || `https://leetcode.com/u/${DEFAULT_LEETCODE_USERNAME}/`,
    totalSolved: 150,
    totalQuestions: 4124,
    easy: { solved: 109, total: 978 },
    medium: { solved: 40, total: 2152 },
    hard: { solved: 1, total: 994 },
    ranking: 1202742,
    streak: 52,
    totalActiveDays: 240,
    source: "fallback",
  },
  dayKey: "",
  updatedAt: null,
  isLive: false,
};

const inFlightRequests = new Map();

export const getLocalDayKey = (date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

const getYesterdayLocalDayKey = () =>
  getLocalDayKey(new Date(Date.now() - 24 * 60 * 60 * 1000));

const getStorageKey = (githubUsername, leetcodeUsername) =>
  `${STORAGE_PREFIX}:${String(githubUsername || DEFAULT_GITHUB_USERNAME).toLowerCase()}:${String(leetcodeUsername || DEFAULT_LEETCODE_USERNAME).toLowerCase()}`;

export const readCodingStatsCache = (
  githubUsername = DEFAULT_GITHUB_USERNAME,
  leetcodeUsername = DEFAULT_LEETCODE_USERNAME,
) => {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(
      getStorageKey(githubUsername, leetcodeUsername),
    );
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.data?.github || !parsed?.data?.leetcode) return null;
    return parsed;
  } catch {
    return null;
  }
};

export const writeCodingStatsCache = (
  githubUsername,
  leetcodeUsername,
  data,
) => {
  if (typeof window === "undefined" || !data) return;
  try {
    window.localStorage.setItem(
      getStorageKey(githubUsername, leetcodeUsername),
      JSON.stringify({
        dayKey: getLocalDayKey(),
        fetchedAtMs: Date.now(),
        data,
      }),
    );
  } catch {
    // ignore storage quota failures
  }
};

export const isCodingStatsCacheFresh = (cacheEntry) => {
  if (!cacheEntry) return false;
  return (
    cacheEntry.dayKey === getLocalDayKey() &&
    Date.now() - Number(cacheEntry.fetchedAtMs || 0) < CLIENT_CACHE_TTL_MS
  );
};

const formatSinceLabel = (isoDate) => {
  if (!isoDate) return "Since Sep 2024";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "Since Sep 2024";
  const month = new Intl.DateTimeFormat("en-US", {
    month: "short",
    timeZone: "UTC",
  }).format(parsed);
  return `Since ${month} ${parsed.getUTCFullYear()}`;
};

const computeGitHubStreaksFromContributions = (contributions, totalByYear = {}) => {
  const today = getLocalDayKey();
  const yesterday = getYesterdayLocalDayKey();

  const dayMap = new Map();
  for (const entry of contributions || []) {
    if (!entry?.date || typeof entry.count !== "number") continue;
    dayMap.set(entry.date, Math.max(dayMap.get(entry.date) || 0, entry.count));
  }

  const sortedDates = [...dayMap.keys()]
    .filter((date) => date <= today)
    .sort((a, b) => a.localeCompare(b));

  const yearTotals = Object.values(totalByYear || {}).reduce(
    (sum, n) => sum + (Number.isFinite(Number(n)) ? Number(n) : 0),
    0,
  );
  const dailySum = sortedDates.reduce((sum, date) => sum + (dayMap.get(date) || 0), 0);
  const totalContributions = yearTotals > 0 ? yearTotals : dailySum;

  let longestStreak = 0;
  let running = 0;
  let prevTime = null;

  for (const date of sortedDates) {
    const count = dayMap.get(date) || 0;
    const currentTime = Date.parse(`${date}T00:00:00Z`);
    const isConsecutive =
      prevTime !== null && Math.round((currentTime - prevTime) / 86400000) === 1;

    if (count > 0) {
      running = isConsecutive ? running + 1 : 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
    prevTime = currentTime;
  }

  let latestActiveIdx = -1;
  for (let i = sortedDates.length - 1; i >= 0; i -= 1) {
    if ((dayMap.get(sortedDates[i]) || 0) > 0) {
      latestActiveIdx = i;
      break;
    }
  }

  let currentStreak = 0;
  if (latestActiveIdx >= 0) {
    const latestActiveDate = sortedDates[latestActiveIdx];
    if (latestActiveDate === today || latestActiveDate === yesterday) {
      let expectedTime = Date.parse(`${latestActiveDate}T00:00:00Z`);
      for (let i = latestActiveIdx; i >= 0; i -= 1) {
        const d = sortedDates[i];
        const t = Date.parse(`${d}T00:00:00Z`);
        if (t !== expectedTime || (dayMap.get(d) || 0) <= 0) break;
        currentStreak += 1;
        expectedTime -= 86400000;
      }
    }
  }

  return {
    totalContributions,
    currentStreak,
    longestStreak,
    isStreakActive: currentStreak > 0,
  };
};

const fetchJsonWithTimeout = async (url) => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(PUBLIC_FETCH_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
};

const fetchPublicDirectFallback = async (githubUsername, leetcodeUsername, baseline) => {
  const [ghUserRes, ghContribRes, lcMirrorRes] = await Promise.allSettled([
    fetchJsonWithTimeout(`https://api.github.com/users/${encodeURIComponent(githubUsername)}`),
    fetchJsonWithTimeout(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(githubUsername)}`,
    ),
    fetchJsonWithTimeout(
      `https://alfa-leetcode-api.onrender.com/userProfile/${encodeURIComponent(leetcodeUsername)}`,
    ),
  ]);

  let github = { ...baseline.github };
  let anyLive = false;

  if (ghContribRes.status === "fulfilled" && Array.isArray(ghContribRes.value?.contributions)) {
    const streaks = computeGitHubStreaksFromContributions(
      ghContribRes.value.contributions,
      ghContribRes.value.total,
    );
    const calendar = extractTrailingYearCalendar(ghContribRes.value.contributions);
    github = {
      ...github,
      ...streaks,
      ...calendar,
      source: "github-public-direct",
    };
    anyLive = true;
  }

  if (ghUserRes.status === "fulfilled" && ghUserRes.value) {
    github = {
      ...github,
      publicRepos: Number(ghUserRes.value.public_repos ?? github.publicRepos),
      sinceLabel: formatSinceLabel(ghUserRes.value.created_at),
    };
    anyLive = true;
  }

  let leetcode = { ...baseline.leetcode };
  if (lcMirrorRes.status === "fulfilled" && typeof lcMirrorRes.value?.totalSolved === "number") {
    const lc = lcMirrorRes.value;
    leetcode = {
      ...leetcode,
      totalSolved: Number(lc.totalSolved),
      totalQuestions: Number(lc.totalQuestions || leetcode.totalQuestions),
      easy: {
        solved: Number(lc.easySolved ?? leetcode.easy.solved),
        total: Number(lc.totalEasy ?? leetcode.easy.total),
      },
      medium: {
        solved: Number(lc.mediumSolved ?? leetcode.medium.solved),
        total: Number(lc.totalMedium ?? leetcode.medium.total),
      },
      hard: {
        solved: Number(lc.hardSolved ?? leetcode.hard.solved),
        total: Number(lc.totalHard ?? leetcode.hard.total),
      },
      ranking: Number(lc.ranking ?? leetcode.ranking),
      source: "leetcode-public-direct",
    };
    anyLive = true;
  }

  return {
    github,
    leetcode,
    dayKey: getLocalDayKey(),
    updatedAt: new Date().toISOString(),
    isLive: anyLive,
  };
};

export const fetchCodingStats = async ({
  githubUsername = DEFAULT_GITHUB_USERNAME,
  leetcodeUsername = DEFAULT_LEETCODE_USERNAME,
  forceRefresh = false,
} = {}) => {
  const gh = String(githubUsername || DEFAULT_GITHUB_USERNAME).trim();
  const lc = String(leetcodeUsername || DEFAULT_LEETCODE_USERNAME).trim();
  const key = `${gh.toLowerCase()}::${lc.toLowerCase()}`;

  const cached = readCodingStatsCache(gh, lc);
  if (!forceRefresh && isCodingStatsCacheFresh(cached)) {
    return cached.data;
  }

  if (inFlightRequests.has(key)) {
    return inFlightRequests.get(key);
  }

  const baseline = cached?.data || {
    ...STATIC_CODING_STATS_FALLBACK,
    github: {
      ...STATIC_CODING_STATS_FALLBACK.github,
      username: gh,
      profileUrl: `https://github.com/${gh}`,
    },
    leetcode: {
      ...STATIC_CODING_STATS_FALLBACK.leetcode,
      username: lc,
      profileUrl: `https://leetcode.com/u/${lc}/`,
    },
  };

  const requestPromise = (async () => {
    try {
      const response = await api.get("/coding-stats", {
        params: {
          github: gh,
          leetcode: lc,
          ...(forceRefresh ? { refresh: "true" } : {}),
        },
        timeout: 10000,
      });

      const payload = response?.data?.data;
      if (payload?.github && payload?.leetcode) {
        if (payload.isLive) {
          writeCodingStatsCache(gh, lc, payload);
        }
        return payload;
      }
    } catch {
      // Backend unreachable or disabled — fall back to CORS-enabled public sources below
    }

    try {
      const directPayload = await fetchPublicDirectFallback(gh, lc, baseline);
      if (directPayload.isLive) {
        writeCodingStatsCache(gh, lc, directPayload);
        return directPayload;
      }
    } catch {
      // Final fallback below
    }

    return baseline;
  })().finally(() => {
    inFlightRequests.delete(key);
  });

  inFlightRequests.set(key, requestPromise);
  return requestPromise;
};
