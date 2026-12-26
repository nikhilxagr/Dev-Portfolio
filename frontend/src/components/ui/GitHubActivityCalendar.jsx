import { memo, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useCodingStats } from "@/hooks/useCodingStats";
import { extractTrailingYearCalendar } from "@/services/codingStats.service";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const LEVEL_CLASSES = [
  "bg-[#ebedf0] dark:bg-[#161b26]",
  "bg-[#9be9a8] dark:bg-[#0e4429]",
  "bg-[#40c463] dark:bg-[#006d32]",
  "bg-[#30a14e] dark:bg-[#26a641]",
  "bg-[#216e39] dark:bg-[#39d353]",
];

const formatReadableDate = (isoDate) => {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  return `${MONTH_NAMES[m - 1]} ${d}, ${y}`;
};

const computeThresholds = (days) => {
  const nonZero = days
    .map((entry) => Number(entry.count) || 0)
    .filter((n) => n > 0)
    .sort((a, b) => a - b);

  if (nonZero.length === 0) return [1, 2, 3, 4];

  const maxCount = nonZero[nonZero.length - 1];
  if (maxCount <= 4) return [1, 2, 3, 4];

  const q1 = nonZero[Math.floor(nonZero.length * 0.25)] || 1;
  const q2 = nonZero[Math.floor(nonZero.length * 0.5)] || q1 + 1;
  const q3 = nonZero[Math.floor(nonZero.length * 0.75)] || q2 + 1;

  if (q1 === q3) {
    return [
      1,
      Math.max(2, Math.ceil(maxCount * 0.25)),
      Math.max(3, Math.ceil(maxCount * 0.5)),
      Math.max(4, Math.ceil(maxCount * 0.75)),
    ];
  }

  return [1, q1, q2, q3];
};

const getContributionLevel = (count, thresholds) => {
  if (!count || count <= 0) return 0;
  if (count > thresholds[3]) return 4;
  if (count > thresholds[2]) return 3;
  if (count > thresholds[1]) return 2;
  return 1;
};

const GitHubActivityCalendar = ({
  username = "nikhilxagr",
  profileUrl = "https://github.com/nikhilxagr",
  showHeader = true,
  headingId,
  className = "",
}) => {
  const { github, syncing } = useCodingStats(username);
  const [directCalendar, setDirectCalendar] = useState(null);
  const [hoveredDay, setHoveredDay] = useState(null);
  const scrollContainerRef = useRef(null);

  const hookCalendarDays = github?.calendarDays;
  const hookTrailingYear = github?.trailingYearContributions;
  const hookTotalContributions = github?.totalContributions;
  const hasHookCalendar = Array.isArray(hookCalendarDays) && hookCalendarDays.length > 0;

  // Fallback direct GitHub fetch if API response came from a cached pre-update server without calendarDays
  useEffect(() => {
    if (hasHookCalendar || directCalendar?.calendarDays?.length) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (cancelled || !Array.isArray(json?.contributions)) return;
        setDirectCalendar(extractTrailingYearCalendar(json.contributions));
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [username, hasHookCalendar, directCalendar]);

  const fallbackCalendar = useMemo(() => extractTrailingYearCalendar([]), []);

  const calendarDays = useMemo(() => {
    if (hasHookCalendar) return hookCalendarDays;
    if (directCalendar?.calendarDays?.length) return directCalendar.calendarDays;
    return fallbackCalendar.calendarDays;
  }, [hasHookCalendar, hookCalendarDays, directCalendar, fallbackCalendar]);

  const endDateStr =
    (hasHookCalendar && github?.calendarEndDate) ||
    directCalendar?.calendarEndDate ||
    calendarDays[calendarDays.length - 1]?.date ||
    "";

  const trailingTotal = useMemo(() => {
    if (hasHookCalendar && typeof hookTrailingYear === "number") {
      return hookTrailingYear;
    }
    if (typeof directCalendar?.trailingYearContributions === "number") {
      return directCalendar.trailingYearContributions;
    }
    if (!hasHookCalendar && !directCalendar) {
      return typeof hookTotalContributions === "number" ? hookTotalContributions : null;
    }
    return calendarDays.reduce((sum, d) => sum + (Number(d.count) || 0), 0);
  }, [
    hasHookCalendar,
    hookTrailingYear,
    hookTotalContributions,
    directCalendar,
    calendarDays,
  ]);

  const { weeks, monthLabels, thresholds } = useMemo(() => {
    const chunked = [];
    for (let i = 0; i < calendarDays.length; i += 7) {
      const weekSlice = calendarDays.slice(i, i + 7);
      while (weekSlice.length < 7) {
        weekSlice.push(null);
      }
      chunked.push(weekSlice);
    }

    const labels = [];
    let lastLabeledCol = -4;

    chunked.forEach((week, colIdx) => {
      const firstOfMonth = week.find((d) => d && d.date.endsWith("-01"));
      const anchor = firstOfMonth || (colIdx === 0 ? week[0] : null);
      if (!anchor) return;

      const monthIdx = Number(anchor.date.slice(5, 7)) - 1;
      if (monthIdx < 0 || monthIdx > 11) return;

      // Avoid edge crowding on the trailing partial month or overlapping week-0 fragments
      if (colIdx === 0 && week.some((d) => d && Number(d.date.slice(8, 10)) > 24)) {
        return;
      }
      if (colIdx - lastLabeledCol < 3) return;
      if (chunked.length - colIdx < 2) return;

      labels.push({
        colIdx,
        label: MONTH_NAMES[monthIdx],
        key: `${anchor.date.slice(0, 7)}-${colIdx}`,
      });
      lastLabeledCol = colIdx;
    });

    return {
      weeks: chunked,
      monthLabels: labels,
      thresholds: computeThresholds(calendarDays),
    };
  }, [calendarDays]);

  // On narrow viewports, default horizontal scroll to the most recent month columns
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    if (el.scrollWidth > el.clientWidth) {
      el.scrollLeft = el.scrollWidth - el.clientWidth;
    }
  }, [weeks.length]);

  const isWaitingForDaily = !hasHookCalendar && !directCalendar?.calendarDays?.length && syncing;
  const displayUrl = github?.profileUrl || profileUrl;
  const gridColStyle = useMemo(
    () => ({ gridTemplateColumns: `repeat(${weeks.length}, minmax(9px, 1fr))` }),
    [weeks.length],
  );

  return (
    <div className={className}>
      {showHeader && (
        <div className="mb-6 flex items-center justify-between border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
          <h2
            id={headingId}
            className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]"
          >
            GitHub activity
          </h2>
          <a
            href={displayUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1.5 rounded px-1 py-0.5 font-mono text-xs text-slate-600 transition-colors duration-150 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 sm:text-sm dark:text-[#a3a9b8] dark:hover:text-[#eef0f5]"
          >
            GitHub
            <ArrowUpRight size={14} strokeWidth={1.5} className="btn-icon-ext" />
          </a>
        </div>
      )}

      <div className="rounded-xl border border-black/[0.08] bg-white p-4 sm:p-5 dark:border-white/[0.08] dark:bg-[#0c0e14]">
        <div
          ref={scrollContainerRef}
          role="region"
          className="overflow-x-auto pb-1"
          aria-label={`GitHub contribution graph for ${username}`}
        >
          <div className="min-w-fit w-full">
            {/* Month Labels */}
            <div className="mb-2 grid gap-[3px]" style={gridColStyle} aria-hidden="true">
              {monthLabels.map((item) => (
                <span
                  key={item.key}
                  style={{ gridColumn: `${item.colIdx + 1} / span 3` }}
                  className="whitespace-nowrap font-mono text-[11px] text-slate-500 dark:text-[#8f96a6]"
                >
                  {item.label}
                </span>
              ))}
            </div>

            {/* 53-Week x 7-Day Heatmap */}
            <div
              className="grid gap-[3px]"
              style={gridColStyle}
              role="group"
              aria-label="Daily GitHub contributions"
              onMouseLeave={() => setHoveredDay(null)}
            >
              {weeks.map((week, wIdx) => (
                <div key={`w-${wIdx}`} className="grid grid-rows-7 gap-[3px]">
                  {week.map((day, dIdx) => {
                    if (!day) {
                      return <span key={`empty-${wIdx}-${dIdx}`} className="aspect-square w-full" />;
                    }

                    const level = getContributionLevel(day.count, thresholds);
                    const dateLabel = formatReadableDate(day.date);
                    const labelText = `${day.count} ${
                      day.count === 1 ? "contribution" : "contributions"
                    } on ${dateLabel}`;

                    return (
                      <button
                        key={day.date}
                        type="button"
                        aria-label={labelText}
                        onMouseEnter={() => setHoveredDay(day)}
                        onFocus={() => setHoveredDay(day)}
                        onBlur={() => setHoveredDay(null)}
                        className={`aspect-square w-full rounded-[3px] transition-colors duration-150 hover:ring-1 hover:ring-black/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:hover:ring-white/40 ${LEVEL_CLASSES[level]}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer: Annual Total / Hovered Cell Readout + Legend */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-xs sm:text-sm tabular-nums text-slate-600 dark:text-[#8f96a6]">
            {hoveredDay ? (
              <>
                <span className="font-medium text-slate-900 dark:text-[#eef0f5]">
                  {hoveredDay.count} {hoveredDay.count === 1 ? "contribution" : "contributions"}
                </span>{" "}
                on {formatReadableDate(hoveredDay.date)}
              </>
            ) : isWaitingForDaily ? (
              "Loading contribution calendar"
            ) : (
              <>
                {typeof trailingTotal === "number"
                  ? trailingTotal.toLocaleString("en-US")
                  : "—"}{" "}
                contributions in the year to {formatReadableDate(endDateStr)}
              </>
            )}
          </p>

          <div
            role="group"
            className="flex items-center gap-2 font-mono text-xs text-slate-500 dark:text-[#8f96a6]"
            aria-label="Contribution intensity scale"
          >
            <span>Less</span>
            <div className="flex items-center gap-1">
              {LEVEL_CLASSES.map((cls, idx) => (
                <span
                  key={idx}
                  className={`h-3 w-3 rounded-[2px] ${cls}`}
                  aria-hidden="true"
                />
              ))}
            </div>
            <span>More</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(GitHubActivityCalendar);
