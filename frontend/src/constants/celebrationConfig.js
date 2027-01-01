export const DEFAULT_NEW_YEAR_SETTINGS = {
  enabled: true,
  yearLabel: "2027",
  headline: "Happy New Year",
  durationMs: 2600,
};

const cleanString = (value, maxLength, fallback) => {
  const cleaned = String(value ?? "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLength);
  return cleaned || fallback;
};

export const normalizeNewYearSettings = (raw = {}) => {
  const src = raw && typeof raw === "object" ? raw : {};
  const parsedDuration = Number(src.durationMs);
  const durationMs = Number.isFinite(parsedDuration)
    ? Math.min(5000, Math.max(1500, Math.round(parsedDuration)))
    : DEFAULT_NEW_YEAR_SETTINGS.durationMs;

  return {
    enabled: src.enabled !== false,
    yearLabel: cleanString(
      src.yearLabel,
      12,
      DEFAULT_NEW_YEAR_SETTINGS.yearLabel,
    ),
    headline: cleanString(src.headline, 60, DEFAULT_NEW_YEAR_SETTINGS.headline),
    durationMs,
  };
};
