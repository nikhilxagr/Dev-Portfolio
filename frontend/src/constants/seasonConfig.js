export const VALID_SEASONS = new Set([
  "winter",
  "spring",
  "summer",
  "monsoon",
  "autumn",
  "off",
]);

export const SEASON_OPTIONS = [
  {
    id: "winter",
    label: "Winter · Snowfall",
    shortLabel: "Winter",
    effectLabel: "Snowfall",
    timelineSpan: "Dec – Jan (Shishira)",
    description: "Multi-depth outdoor snowfall with crisp crystal cores and drifting winter air.",
    defaults: { intensity: 56, speed: 0.9, windFlow: 14, opacity: 78, atmosphereStrength: 50 },
  },
  {
    id: "spring",
    label: "Spring · Breeze",
    shortLabel: "Spring",
    effectLabel: "Blossom Drift",
    timelineSpan: "Feb – Mar (Vasant)",
    description: "Mild seasonal transition with slow tumbling petals and clean air.",
    defaults: { intensity: 34, speed: 0.8, windFlow: 24, opacity: 58, atmosphereStrength: 30 },
  },
  {
    id: "summer",
    label: "Summer · Heat",
    shortLabel: "Summer",
    effectLabel: "Heat Shimmer",
    timelineSpan: "Apr – Jun (Grishma)",
    description: "Warm golden horizon glow with slow rising thermal motes and haze.",
    defaults: { intensity: 44, speed: 0.85, windFlow: 10, opacity: 64, atmosphereStrength: 62 },
  },
  {
    id: "monsoon",
    label: "Monsoon · Rain",
    shortLabel: "Monsoon",
    effectLabel: "Smooth Rain",
    timelineSpan: "Jul – Sep (Varsha)",
    description: "Tapered diagonal rain streaks with calm slate mist and edge ripples.",
    defaults: { intensity: 54, speed: 1.05, windFlow: 26, opacity: 62, atmosphereStrength: 48 },
  },
  {
    id: "autumn",
    label: "Autumn · Evening",
    shortLabel: "Autumn",
    effectLabel: "Amber Drift",
    timelineSpan: "Oct – Nov (Sharad)",
    description: "Clear post-monsoon calm with sparse slow-falling amber motes.",
    defaults: { intensity: 32, speed: 0.72, windFlow: -12, opacity: 56, atmosphereStrength: 34 },
  },
  {
    id: "off",
    label: "Off · Static",
    shortLabel: "Off",
    effectLabel: "Paused",
    timelineSpan: "Manual pause",
    description: "Disable seasonal particles and surface atmospheric tint across the site.",
    defaults: { intensity: 0, speed: 0.85, windFlow: 0, opacity: 0, atmosphereStrength: 0 },
  },
];

export const INDIAN_MONTHS = [
  { month: 1, key: "1", short: "Jan", name: "January", defaultSeason: "winter", traditional: "Winter Peak" },
  { month: 2, key: "2", short: "Feb", name: "February", defaultSeason: "spring", traditional: "Early Spring" },
  { month: 3, key: "3", short: "Mar", name: "March", defaultSeason: "spring", traditional: "Vasant Breeze" },
  { month: 4, key: "4", short: "Apr", name: "April", defaultSeason: "summer", traditional: "Early Heat" },
  { month: 5, key: "5", short: "May", name: "May", defaultSeason: "summer", traditional: "Peak Summer" },
  { month: 6, key: "6", short: "Jun", name: "June", defaultSeason: "summer", traditional: "Pre-Monsoon" },
  { month: 7, key: "7", short: "Jul", name: "July", defaultSeason: "monsoon", traditional: "Monsoon Onset" },
  { month: 8, key: "8", short: "Aug", name: "August", defaultSeason: "monsoon", traditional: "Heavy Rain" },
  { month: 9, key: "9", short: "Sep", name: "September", defaultSeason: "monsoon", traditional: "Late Monsoon" },
  { month: 10, key: "10", short: "Oct", name: "October", defaultSeason: "autumn", traditional: "Post-Monsoon" },
  { month: 11, key: "11", short: "Nov", name: "November", defaultSeason: "autumn", traditional: "Cool Evening" },
  { month: 12, key: "12", short: "Dec", name: "December", defaultSeason: "winter", traditional: "Winter Snow" },
];

export const INDIAN_DEFAULT_MONTH_MAP = INDIAN_MONTHS.reduce((acc, item) => {
  acc[item.key] = item.defaultSeason;
  return acc;
}, {});

export const FLOW_PRESETS = [
  {
    id: "calm",
    label: "Calm Drift",
    description: "Sparse particles moving slowly for quiet reading",
    intensity: 28,
    speed: 0.55,
    windFlow: 8,
    opacity: 52,
    atmosphereStrength: 35,
  },
  {
    id: "balanced",
    label: "Balanced Smooth",
    description: "Natural smooth flow suited to long sessions",
    intensity: 56,
    speed: 0.9,
    windFlow: 16,
    opacity: 78,
    atmosphereStrength: 50,
  },
  {
    id: "lively",
    label: "Steady Brisk",
    description: "Richer density and stronger seasonal breeze",
    intensity: 72,
    speed: 1.25,
    windFlow: 32,
    opacity: 76,
    atmosphereStrength: 62,
  },
];

export const DEFAULT_SEASON_SETTINGS = {
  enabled: true,
  mode: "auto",
  manualSeason: "winter",
  zone: "full",
  intensity: 56,
  speed: 0.9,
  windFlow: 14,
  opacity: 72,
  atmosphereStrength: 35,
  showSurfaceTint: false,
  monthMap: { ...INDIAN_DEFAULT_MONTH_MAP },
};

const clampNumber = (value, min, max, fallback) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
};

export const getCurrentIstMonthNumber = (date = new Date()) => {
  try {
    const formatted = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      month: "numeric",
    }).format(date);
    const parsed = parseInt(formatted, 10);
    if (parsed >= 1 && parsed <= 12) return parsed;
  } catch {
    // fallback cleanly below
  }
  return date.getMonth() + 1;
};

export const getCurrentIstDateLabel = (date = new Date()) => {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
  } catch {
    return "";
  }
};

export const normalizeSeasonSettings = (raw = {}) => {
  const src = raw && typeof raw === "object" ? raw : {};
  const nextMonthMap = { ...INDIAN_DEFAULT_MONTH_MAP };

  if (src.monthMap && typeof src.monthMap === "object") {
    INDIAN_MONTHS.forEach(({ key }) => {
      const candidate = String(src.monthMap[key] || "").toLowerCase().trim();
      if (VALID_SEASONS.has(candidate)) {
        nextMonthMap[key] = candidate;
      }
    });
  }

  const manualCandidate = String(src.manualSeason || "").toLowerCase().trim();
  const modeCandidate = String(src.mode || "").toLowerCase().trim();
  const zoneCandidate = String(src.zone || "").toLowerCase().trim();

  return {
    enabled: src.enabled !== false,
    mode: modeCandidate === "manual" ? "manual" : "auto",
    manualSeason: VALID_SEASONS.has(manualCandidate)
      ? manualCandidate
      : DEFAULT_SEASON_SETTINGS.manualSeason,
    zone: zoneCandidate === "upper" ? "upper" : "full",
    intensity: Math.round(
      clampNumber(src.intensity, 10, 100, DEFAULT_SEASON_SETTINGS.intensity),
    ),
    speed: Number(
      clampNumber(src.speed, 0.3, 1.8, DEFAULT_SEASON_SETTINGS.speed).toFixed(2),
    ),
    windFlow: Math.round(
      clampNumber(src.windFlow, -100, 100, DEFAULT_SEASON_SETTINGS.windFlow),
    ),
    opacity: Math.round(
      clampNumber(src.opacity, 15, 95, DEFAULT_SEASON_SETTINGS.opacity),
    ),
    atmosphereStrength: Math.round(
      clampNumber(
        src.atmosphereStrength,
        0,
        100,
        DEFAULT_SEASON_SETTINGS.atmosphereStrength,
      ),
    ),
    showSurfaceTint: src.showSurfaceTint === true,
    monthMap: nextMonthMap,
  };
};

export const resolveEffectiveSeason = (rawSettings, date = new Date()) => {
  const settings = normalizeSeasonSettings(rawSettings);
  const istMonth = getCurrentIstMonthNumber(date);
  const monthMeta =
    INDIAN_MONTHS.find((m) => m.month === istMonth) || INDIAN_MONTHS[11];

  const resolvedSeason = !settings.enabled
    ? "off"
    : settings.mode === "manual"
      ? settings.manualSeason
      : settings.monthMap[monthMeta.key] || monthMeta.defaultSeason;

  const option =
    SEASON_OPTIONS.find((item) => item.id === resolvedSeason) || SEASON_OPTIONS[0];

  return {
    settings,
    activeSeason: option.id,
    seasonMeta: option,
    istMonth,
    monthMeta,
    istDateLabel: getCurrentIstDateLabel(date),
  };
};

export const getSeasonMeta = (seasonId) =>
  SEASON_OPTIONS.find((item) => item.id === seasonId) || SEASON_OPTIONS[0];
