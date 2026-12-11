import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_GITHUB_USERNAME,
  DEFAULT_LEETCODE_USERNAME,
  STATIC_CODING_STATS_FALLBACK,
  fetchCodingStats,
  isCodingStatsCacheFresh,
  readCodingStatsCache,
} from "@/services/codingStats.service";

const buildBaseline = (githubUsername, leetcodeUsername) => {
  const cached = readCodingStatsCache(githubUsername, leetcodeUsername);
  if (cached?.data) {
    return cached.data;
  }
  return {
    ...STATIC_CODING_STATS_FALLBACK,
    github: {
      ...STATIC_CODING_STATS_FALLBACK.github,
      username: githubUsername,
      profileUrl: `https://github.com/${githubUsername}`,
    },
    leetcode: {
      ...STATIC_CODING_STATS_FALLBACK.leetcode,
      username: leetcodeUsername,
      profileUrl: `https://leetcode.com/u/${leetcodeUsername}/`,
    },
  };
};

export const useCodingStats = ({
  githubUsername = DEFAULT_GITHUB_USERNAME,
  leetcodeUsername = DEFAULT_LEETCODE_USERNAME,
} = {}) => {
  const [stats, setStats] = useState(() =>
    buildBaseline(githubUsername, leetcodeUsername),
  );
  const [syncing, setSyncing] = useState(false);

  const sync = useCallback(
    async (forceRefresh = false) => {
      setSyncing(true);
      try {
        const nextStats = await fetchCodingStats({
          githubUsername,
          leetcodeUsername,
          forceRefresh,
        });
        if (nextStats) {
          setStats(nextStats);
        }
      } finally {
        setSyncing(false);
      }
    },
    [githubUsername, leetcodeUsername],
  );

  useEffect(() => {
    let active = true;
    const initialBaseline = buildBaseline(githubUsername, leetcodeUsername);
    setStats(initialBaseline);

    const runSync = async () => {
      const nextStats = await fetchCodingStats({
        githubUsername,
        leetcodeUsername,
      });
      if (active && nextStats) {
        setStats(nextStats);
      }
    };

    runSync();

    // Revalidate automatically if the visitor returns to the tab on a new day or expired TTL
    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;
      const cacheEntry = readCodingStatsCache(githubUsername, leetcodeUsername);
      if (!isCodingStatsCacheFresh(cacheEntry)) {
        runSync();
      }
    };

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", handleVisibilityChange);
    }

    return () => {
      active = false;
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
      }
    };
  }, [githubUsername, leetcodeUsername]);

  return {
    stats,
    github: stats.github,
    leetcode: stats.leetcode,
    isLive: Boolean(stats.isLive),
    syncing,
    refresh: () => sync(true),
  };
};
