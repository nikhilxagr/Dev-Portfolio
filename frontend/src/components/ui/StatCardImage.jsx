import { Code2, ExternalLink, GitBranch, ShieldCheck } from "lucide-react";
import { useCodingStats } from "@/hooks/useCodingStats";

const formatDaysLabel = (count) => {
  const safe = Number(count ?? 0);
  return `${safe.toLocaleString("en-US")} ${safe === 1 ? "day" : "days"}`;
};

const StatCardShell = ({
  icon: Icon,
  title,
  linkLabel,
  profileUrl,
  ariaLabel,
  footerLeft,
  username,
  children,
}) => {
  const CardIcon = Icon;
  return (
  <article className="card-craft flex h-full flex-col justify-between rounded-xl border border-black/[0.08] bg-white p-5 hover:border-emerald-600/35 dark:border-white/[0.08] dark:bg-[#11141c] dark:hover:border-emerald-500/35">
    <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] pb-3 dark:border-white/[0.08]">
      <div className="flex items-center gap-2">
        <CardIcon size={16} strokeWidth={1.5} className="text-slate-600 dark:text-[#8b93a7]" />
        <span className="font-display text-sm font-medium text-slate-900 dark:text-[#eef0f5]">
          {title}
        </span>
      </div>
      <a
        href={profileUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel}
        className="group/link inline-flex items-center gap-1 text-xs font-medium text-emerald-700 transition-colors duration-150 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
      >
        {linkLabel}
        <ExternalLink size={12} strokeWidth={1.5} className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
      </a>
    </div>

    <div className="my-auto py-4">{children}</div>

    <div className="flex items-center justify-between border-t border-black/[0.06] pt-3 font-mono text-xs text-slate-600 dark:border-white/[0.06] dark:text-[#8b93a7]">
      <div>{footerLeft}</div>
      <span>@{username}</span>
    </div>
  </article>
  );
};

export const GitHubStreakCard = ({
  username = "nikhilxagr",
  profileUrl = "https://github.com/nikhilxagr",
  stats: providedStats,
}) => {
  const { github: liveGithub } = useCodingStats({ githubUsername: username });
  const data = providedStats || liveGithub;
  const resolvedProfileUrl = profileUrl || data.profileUrl || `https://github.com/${username}`;
  const isStreakActive = Boolean(data.isStreakActive ?? (data.currentStreak ?? 0) > 0);
  const totalContributions = Number(data.totalContributions ?? 1657).toLocaleString("en-US");
  const currentStreakLabel = formatDaysLabel(data.currentStreak ?? 437);
  const longestStreakLabel = formatDaysLabel(data.longestStreak ?? 437);

  return (
    <StatCardShell
      icon={GitBranch}
      title="GitHub Activity"
      linkLabel="GitHub"
      profileUrl={resolvedProfileUrl}
      ariaLabel="View GitHub Profile for Nikhil Agrahari"
      username={username}
      footerLeft={
        <span className="inline-flex items-center gap-1.5">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isStreakActive
                ? "bg-emerald-600 dark:bg-emerald-400"
                : "bg-slate-400 dark:bg-[#8b93a7]"
            }`}
          />
          {isStreakActive ? "Active Streak" : `${Number(data.publicRepos ?? 40)} Repos`}
        </span>
      }
    >
      <div className="space-y-3">
        <div className="flex items-baseline justify-between rounded-lg border border-black/[0.06] bg-slate-50 px-4 py-3 dark:border-white/[0.06] dark:bg-[#1a1e28]">
          <div>
            <p className="font-mono text-xs text-slate-600 dark:text-[#8b93a7]">
              Total Contributions
            </p>
            <p className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-slate-900 tabular-nums dark:text-[#eef0f5]">
              {totalContributions}
            </p>
          </div>
          <span className="font-mono text-xs text-slate-600 dark:text-[#8b93a7]">
            {data.sinceLabel || "Since Sep 2024"}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-emerald-600/25 bg-emerald-500/[0.08] p-3 dark:border-emerald-500/30 dark:bg-emerald-500/10">
            <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">
              Current Streak
            </p>
            <p className="mt-1 font-display text-xl font-medium text-emerald-800 tabular-nums dark:text-emerald-300">
              {currentStreakLabel}
            </p>
          </div>
          <div className="rounded-lg border border-black/[0.06] bg-slate-50 p-3 dark:border-white/[0.06] dark:bg-[#1a1e28]">
            <p className="font-mono text-xs text-slate-600 dark:text-[#8b93a7]">
              Longest Streak
            </p>
            <p className="mt-1 font-display text-xl font-medium text-slate-900 tabular-nums dark:text-[#eef0f5]">
              {longestStreakLabel}
            </p>
          </div>
        </div>
      </div>
    </StatCardShell>
  );
};

export const LeetCodeStatsCard = ({
  username = "nikhilxagr",
  profileUrl = "https://leetcode.com/u/nikhilxagr/",
  stats: providedStats,
}) => {
  const { leetcode: liveLeetcode } = useCodingStats({ leetcodeUsername: username });
  const data = providedStats || liveLeetcode;
  const resolvedProfileUrl =
    profileUrl || data.profileUrl || `https://leetcode.com/u/${username}/`;

  const easySolved = Number(data.easy?.solved ?? 109);
  const easyTotal = Number(data.easy?.total ?? 978);
  const mediumSolved = Number(data.medium?.solved ?? 40);
  const mediumTotal = Number(data.medium?.total ?? 2152);
  const hardSolved = Number(data.hard?.solved ?? 1);
  const hardTotal = Number(data.hard?.total ?? 994);

  const solvedTotal = Number(
    data.totalSolved ?? easySolved + mediumSolved + hardSolved,
  );
  const pctDenominator = Math.max(1, easySolved + mediumSolved + hardSolved);
  const easyPct = (easySolved / pctDenominator) * 100;
  const mediumPct = (mediumSolved / pctDenominator) * 100;
  const hardPct = Math.max(0, 100 - easyPct - mediumPct);

  const breakdown = [
    {
      label: "Easy",
      count: easySolved.toLocaleString("en-US"),
      total: easyTotal.toLocaleString("en-US"),
    },
    {
      label: "Medium",
      count: mediumSolved.toLocaleString("en-US"),
      total: mediumTotal.toLocaleString("en-US"),
    },
    {
      label: "Hard",
      count: hardSolved.toLocaleString("en-US"),
      total: hardTotal.toLocaleString("en-US"),
    },
  ];

  const streakMeta =
    typeof data.streak === "number" && data.streak > 0
      ? `${data.streak.toLocaleString("en-US")}-day streak`
      : typeof data.totalActiveDays === "number" && data.totalActiveDays > 0
        ? `${data.totalActiveDays.toLocaleString("en-US")} active days`
        : "Daily active";

  const rankLabel =
    typeof data.ranking === "number" && data.ranking > 0
      ? `Rank #${data.ranking.toLocaleString("en-US")}`
      : "LeetCode Global";

  return (
    <StatCardShell
      icon={Code2}
      title="LeetCode Progress"
      linkLabel="LeetCode"
      profileUrl={resolvedProfileUrl}
      ariaLabel="View LeetCode Profile for Nikhil Agrahari"
      username={username}
      footerLeft={<span className="tabular-nums">{rankLabel}</span>}
    >
      <div className="space-y-3">
        <div className="flex items-baseline justify-between rounded-lg border border-black/[0.06] bg-slate-50 px-4 py-3 dark:border-white/[0.06] dark:bg-[#1a1e28]">
          <div>
            <p className="font-mono text-xs text-slate-600 dark:text-[#8b93a7]">
              Problems Solved
            </p>
            <p className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-slate-900 tabular-nums dark:text-[#eef0f5]">
              {solvedTotal.toLocaleString("en-US")}
            </p>
          </div>
          <span className="font-mono text-xs text-emerald-700 tabular-nums dark:text-emerald-400">
            {streakMeta}
          </span>
        </div>

        {/* Single stacked distribution bar */}
        <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
          <div
            className="h-full bg-emerald-600 transition-[width] duration-500 ease-out dark:bg-emerald-400"
            style={{ width: `${easyPct.toFixed(1)}%` }}
          />
          <div
            className="h-full bg-slate-400 transition-[width] duration-500 ease-out dark:bg-[#a3a9b8]"
            style={{ width: `${mediumPct.toFixed(1)}%` }}
          />
          <div
            className="h-full bg-slate-600 transition-[width] duration-500 ease-out dark:bg-[#eef0f5]"
            style={{ width: `${hardPct.toFixed(1)}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {breakdown.map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-black/[0.06] bg-slate-50 p-2.5 dark:border-white/[0.06] dark:bg-[#1a1e28]"
            >
              <p className="font-mono text-xs text-slate-600 dark:text-[#8b93a7]">
                {item.label}
              </p>
              <p className="mt-1 font-display text-base font-medium text-slate-900 tabular-nums dark:text-[#eef0f5]">
                {item.count}
                <span className="text-xs font-normal text-slate-600 dark:text-[#8b93a7]">
                  /{item.total}
                </span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </StatCardShell>
  );
};

export const TryHackMeBadgeCard = ({
  username = "nikhilxagr",
  profileUrl = "https://tryhackme.com/p/nikhilxagr",
}) => (
  <StatCardShell
    icon={ShieldCheck}
    title="TryHackMe Security"
    linkLabel="TryHackMe"
    profileUrl={profileUrl}
    ariaLabel="View TryHackMe Profile for Nikhil Agrahari"
    username={username}
    footerLeft={
      <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400">
        Top 1% Global
      </span>
    }
  >
    <div className="space-y-3">
      <div className="flex items-baseline justify-between rounded-lg border border-black/[0.06] bg-slate-50 px-4 py-3 dark:border-white/[0.06] dark:bg-[#1a1e28]">
        <div>
          <p className="font-mono text-xs text-slate-600 dark:text-[#8b93a7]">
            Total Points
          </p>
          <p className="mt-1 font-display text-2xl font-medium tracking-[-0.02em] text-slate-900 tabular-nums dark:text-[#eef0f5]">
            38,011
          </p>
        </div>
        <span className="font-mono text-xs text-slate-600 dark:text-[#8b93a7]">
          Rank [0xB]
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-lg border border-black/[0.06] bg-slate-50 p-2.5 dark:border-white/[0.06] dark:bg-[#1a1e28]">
          <p className="font-mono text-xs text-slate-600 dark:text-[#8b93a7]">
            Streak
          </p>
          <p className="mt-1 font-display text-base font-medium text-slate-900 tabular-nums dark:text-[#eef0f5]">
            172d
          </p>
        </div>
        <div className="rounded-lg border border-black/[0.06] bg-slate-50 p-2.5 dark:border-white/[0.06] dark:bg-[#1a1e28]">
          <p className="font-mono text-xs text-slate-600 dark:text-[#8b93a7]">
            Rooms
          </p>
          <p className="mt-1 font-display text-base font-medium text-slate-900 tabular-nums dark:text-[#eef0f5]">
            275+
          </p>
        </div>
        <div className="rounded-lg border border-black/[0.06] bg-slate-50 p-2.5 dark:border-white/[0.06] dark:bg-[#1a1e28]">
          <p className="font-mono text-xs text-slate-600 dark:text-[#8b93a7]">
            Badges
          </p>
          <p className="mt-1 font-display text-base font-medium text-slate-900 tabular-nums dark:text-[#eef0f5]">
            19
          </p>
        </div>
      </div>
    </div>
  </StatCardShell>
);
