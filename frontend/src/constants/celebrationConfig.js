export const DEFAULT_NEW_YEAR_SETTINGS = {
  enabled: true,
  yearLabel: "2027",
  eyebrow: "January 2027",
  headline: "Happy New Year",
  message:
    "Wishing you steady craft, resilient systems, and meaningful work ahead.",
  signature: "Nikhil Agrahari",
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
    eyebrow: cleanString(src.eyebrow, 40, DEFAULT_NEW_YEAR_SETTINGS.eyebrow),
    headline: cleanString(src.headline, 60, DEFAULT_NEW_YEAR_SETTINGS.headline),
    message: cleanString(src.message, 180, DEFAULT_NEW_YEAR_SETTINGS.message),
    signature: cleanString(
      src.signature,
      50,
      DEFAULT_NEW_YEAR_SETTINGS.signature,
    ),
    durationMs,
  };
};
