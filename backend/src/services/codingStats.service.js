import { env } from "../config/env.js";

const DEFAULT_GITHUB_USERNAME = "nikhilxagr";
const DEFAULT_LEETCODE_USERNAME = "nikhilxagr";
const CACHE_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours + automatic IST midnight roll-over
const REQUEST_TIMEOUT_MS = 8500;
const REFRESH_COOLDOWN_MS = 60 * 1000;

const GITHUB_USERNAME_PATTERN = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;
const LEETCODE_USERNAME_PATTERN = /^[a-zA-Z0-9_-]{1,40}$/;

const statsCache = new Map();
const inFlightRequests = new Map();

export const STATIC_CODING_STATS_FALLBACK = {
  github: {
    username: DEFAULT_GITHUB_USERNAME,
    profileUrl: `https://github.com/${DEFAULT_GITHUB_USERNAME}`,
    publicRepos: 40,
    totalContributions: 1657,
    currentStreak: 437,
    longestStreak: 437,
    isStreakActive: true,
    sinceLabel: "Since Sep 2024",
    source: "fallback",
  },
  leetcode: {
    username: DEFAULT_LEETCODE_USERNAME,
    profileUrl: `https://leetcode.com/u/${DEFAULT_LEETCODE_USERNAME}/`,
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
};

const getIstDateString = (date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

const getYesterdayIstDateString = () =>
  getIstDateString(new Date(Date.now() - 24 * 60 * 60 * 1000));

const formatSinceLabel = (isoDate) => {
  if (!isoDate) return "Since Sep 2024";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "Since Sep 2024";
  const month = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" }).format(parsed);
  return `Since ${month} ${parsed.getUTCFullYear()}`;
};

export const sanitizeGitHubUsername = (value) => {
  const cleaned = String(value || DEFAULT_GITHUB_USERNAME).trim();
  return GITHUB_USERNAME_PATTERN.test(cleaned) ? cleaned : DEFAULT_GITHUB_USERNAME;
};

export const sanitizeLeetCodeUsername = (value) => {
  const cleaned = String(value || DEFAULT_LEETCODE_USERNAME).trim();
  return LEETCODE_USERNAME_PATTERN.test(cleaned) ? cleaned : DEFAULT_LEETCODE_USERNAME;
};

const fetchJson = async (url, options = {}) => {
  const response = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} from ${url}`);
  }
  return response.json();
};

const computeGitHubStreaks = (contributions, totalByYear = {}) => {
  const todayIst = getIstDateString();
  const yesterdayIst = getYesterdayIstDateString();

  const dayMap = new Map();
  for (const entry of contributions || []) {
    if (!entry?.date || typeof entry.count !== "number") continue;
    const prev = dayMap.get(entry.date) || 0;
    dayMap.set(entry.date, Math.max(prev, entry.count));
  }

  const sortedDates = [...dayMap.keys()]
    .filter((date) => date <= todayIst)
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

  // Find latest active day up to today (if today has 0 commits yet, yesterday keeps streak alive)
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
    if (latestActiveDate === todayIst || latestActiveDate === yesterdayIst) {
      let expectedTime = Date.parse(`${latestActiveDate}T00:00:00Z`);
      for (let i = latestActiveIdx; i >= 0; i -= 1) {
        const d = sortedDates[i];
        const t = Date.parse(`${d}T00:00:00Z`);
        if (t !== expectedTime || (dayMap.get(d) || 0) <= 0) {
          break;
        }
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

const fetchGitHubViaGraphQL = async (username, startYear, endYear) => {
  const days = [];
  const totalByYear = {};

  for (let year = startYear; year <= endYear; year += 1) {
    const from = `${year}-01-01T00:00:00Z`;
    const to = `${year}-12-31T23:59:59Z`;

    const payload = await fetchJson("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.githubToken}`,
        "Content-Type": "application/json",
        "User-Agent": "developer-portfolio-stats",
      },
      body: JSON.stringify({
        query: `query($login: String!, $from: DateTime!, $to: DateTime!) {
          user(login: $login) {
            contributionsCollection(from: $from, to: $to) {
              contributionCalendar {
                totalContributions
                weeks {
                  contributionDays {
                    date
                    contributionCount
                  }
                }
              }
            }
          }
        }`,
        variables: { login: username, from, to },
      }),
    });

    const calendar = payload?.data?.user?.contributionsCollection?.contributionCalendar;
    if (!calendar) {
      throw new Error("GitHub GraphQL missing contributionCalendar");
    }

    totalByYear[year] = calendar.totalContributions || 0;
    for (const week of calendar.weeks || []) {
      for (const day of week.contributionDays || []) {
        days.push({
          date: day.date,
          count: day.contributionCount || 0,
        });
      }
    }
  }

  return { days, totalByYear };
};

const fetchGitHubStats = async (username) => {
  const headers = {
    "User-Agent": "developer-portfolio-stats",
    Accept: "application/vnd.github+json",
  };
  if (env.githubToken) {
    headers.Authorization = `Bearer ${env.githubToken}`;
  }

  const profile = await fetchJson(`https://api.github.com/users/${encodeURIComponent(username)}`, {
    headers,
  });

  const createdYear = profile?.created_at
    ? new Date(profile.created_at).getUTCFullYear()
    : 2024;
  const currentYear = new Date().getUTCFullYear();

  let days = [];
  let totalByYear = {};
  let source = "github-public-contributions";

  if (env.githubToken) {
    try {
      const gql = await fetchGitHubViaGraphQL(username, createdYear, currentYear);
      days = gql.days;
      totalByYear = gql.totalByYear;
      source = "github-graphql";
    } catch {
      // Fall back silently to public contributions endpoint below
    }
  }

  if (days.length === 0) {
    const publicContrib = await fetchJson(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}`,
      { headers: { "User-Agent": "developer-portfolio-stats" } },
    );
    days = Array.isArray(publicContrib?.contributions) ? publicContrib.contributions : [];
    totalByYear = publicContrib?.total || {};
  }

  const streaks = computeGitHubStreaks(days, totalByYear);

  const dayMap = new Map();
  for (const entry of days) {
    if (!entry?.date) continue;
    dayMap.set(entry.date, (dayMap.get(entry.date) || 0) + (Number(entry.count) || 0));
  }
  const endDateStr = new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 10);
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
    username,
    profileUrl: `https://github.com/${username}`,
    publicRepos: Number(profile?.public_repos ?? STATIC_CODING_STATS_FALLBACK.github.publicRepos),
    totalContributions: streaks.totalContributions,
    currentStreak: streaks.currentStreak,
    longestStreak: streaks.longestStreak,
    isStreakActive: streaks.isStreakActive,
    sinceLabel: formatSinceLabel(profile?.created_at),
    calendarDays,
    trailingYearContributions,
    calendarEndDate: endDateStr,
    source,
  };
};

const fetchLeetCodeViaGraphQL = async (username) => {
  const payload = await fetchJson("https://leetcode.com/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Referer: "https://leetcode.com",
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    },
    body: JSON.stringify({
      query: `query getUserProfileStats($username: String!) {
        allQuestionsCount {
          difficulty
          count
        }
        matchedUser(username: $username) {
          username
          profile {
            ranking
          }
          submitStatsGlobal {
            acSubmissionNum {
              difficulty
              count
            }
          }
          userCalendar {
            streak
            totalActiveDays
          }
        }
      }`,
      variables: { username },
    }),
  });

  const matchedUser = payload?.data?.matchedUser;
  if (!matchedUser) {
    throw new Error(`LeetCode user '${username}' not found`);
  }

  const totalsMap = new Map(
    (payload?.data?.allQuestionsCount || []).map((item) => [item.difficulty, item.count]),
  );
  const solvedMap = new Map(
    (matchedUser?.submitStatsGlobal?.acSubmissionNum || []).map((item) => [
      item.difficulty,
      item.count,
    ]),
  );

  return {
    username,
    profileUrl: `https://leetcode.com/u/${username}/`,
    totalSolved: Number(solvedMap.get("All") ?? 0),
    totalQuestions: Number(totalsMap.get("All") ?? 0),
    easy: {
      solved: Number(solvedMap.get("Easy") ?? 0),
      total: Number(totalsMap.get("Easy") ?? STATIC_CODING_STATS_FALLBACK.leetcode.easy.total),
    },
    medium: {
      solved: Number(solvedMap.get("Medium") ?? 0),
      total: Number(totalsMap.get("Medium") ?? STATIC_CODING_STATS_FALLBACK.leetcode.medium.total),
    },
    hard: {
      solved: Number(solvedMap.get("Hard") ?? 0),
      total: Number(totalsMap.get("Hard") ?? STATIC_CODING_STATS_FALLBACK.leetcode.hard.total),
    },
    ranking: Number(matchedUser?.profile?.ranking ?? 0),
    streak: Number(matchedUser?.userCalendar?.streak ?? 0),
    totalActiveDays: Number(matchedUser?.userCalendar?.totalActiveDays ?? 0),
    source: "leetcode-graphql",
  };
};

const fetchLeetCodeViaMirror = async (username) => {
  const data = await fetchJson(
    `https://alfa-leetcode-api.onrender.com/userProfile/${encodeURIComponent(username)}`,
    { headers: { "User-Agent": "developer-portfolio-stats" } },
  );

  if (typeof data?.totalSolved !== "number") {
    throw new Error("Unexpected response from LeetCode mirror API");
  }

  return {
    username,
    profileUrl: `https://leetcode.com/u/${username}/`,
    totalSolved: Number(data.totalSolved),
    totalQuestions: Number(data.totalQuestions || 0),
    easy: {
      solved: Number(data.easySolved ?? 0),
      total: Number(data.totalEasy ?? STATIC_CODING_STATS_FALLBACK.leetcode.easy.total),
    },
    medium: {
      solved: Number(data.mediumSolved ?? 0),
      total: Number(data.totalMedium ?? STATIC_CODING_STATS_FALLBACK.leetcode.medium.total),
    },
    hard: {
      solved: Number(data.hardSolved ?? 0),
      total: Number(data.totalHard ?? STATIC_CODING_STATS_FALLBACK.leetcode.hard.total),
    },
    ranking: Number(data.ranking ?? 0),
    streak: null,
    totalActiveDays: null,
    source: "leetcode-mirror",
  };
};

const fetchLeetCodeStats = async (username) => {
  try {
    return await fetchLeetCodeViaGraphQL(username);
  } catch (graphqlError) {
    try {
      return await fetchLeetCodeViaMirror(username);
    } catch {
      throw graphqlError;
    }
  }
};

export const getLiveCodingStats = async ({
  githubUsername = DEFAULT_GITHUB_USERNAME,
  leetcodeUsername = DEFAULT_LEETCODE_USERNAME,
  forceRefresh = false,
} = {}) => {
  const safeGithub = sanitizeGitHubUsername(githubUsername);
  const safeLeetcode = sanitizeLeetCodeUsername(leetcodeUsername);
  const cacheKey = `${safeGithub.toLowerCase()}::${safeLeetcode.toLowerCase()}`;
  const todayIst = getIstDateString();
  const cached = statsCache.get(cacheKey);

  const isFresh =
    cached &&
    cached.dayKey === todayIst &&
    Date.now() - cached.fetchedAtMs < CACHE_TTL_MS;

  const withinCooldown =
    cached && Date.now() - cached.fetchedAtMs < REFRESH_COOLDOWN_MS;

  if (isFresh && (!forceRefresh || withinCooldown)) {
    return { ...cached.payload, cacheStatus: "hit" };
  }

  if (inFlightRequests.has(cacheKey)) {
    return inFlightRequests.get(cacheKey);
  }

  const refreshPromise = (async () => {
    try {
      const [ghResult, lcResult] = await Promise.allSettled([
        fetchGitHubStats(safeGithub),
        fetchLeetCodeStats(safeLeetcode),
      ]);

      const previousPayload = cached?.payload;
      const github =
        ghResult.status === "fulfilled"
          ? ghResult.value
          : previousPayload?.github || {
              ...STATIC_CODING_STATS_FALLBACK.github,
              username: safeGithub,
              profileUrl: `https://github.com/${safeGithub}`,
            };

      const leetcode =
        lcResult.status === "fulfilled"
          ? lcResult.value
          : previousPayload?.leetcode || {
              ...STATIC_CODING_STATS_FALLBACK.leetcode,
              username: safeLeetcode,
              profileUrl: `https://leetcode.com/u/${safeLeetcode}/`,
            };

      const anyLive =
        ghResult.status === "fulfilled" || lcResult.status === "fulfilled";

      const payload = {
        github,
        leetcode,
        dayKey: todayIst,
        updatedAt: new Date().toISOString(),
        isLive: anyLive,
      };

      if (anyLive) {
        statsCache.set(cacheKey, {
          dayKey: todayIst,
          fetchedAtMs: Date.now(),
          payload,
        });
      }

      return { ...payload, cacheStatus: anyLive ? "refreshed" : "fallback" };
    } finally {
      inFlightRequests.delete(cacheKey);
    }
  })();

  inFlightRequests.set(cacheKey, refreshPromise);
  return refreshPromise;
};
