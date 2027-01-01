import mongoose from "mongoose";
import SiteContent from "../models/SiteContent.js";
import ApiError from "../utils/ApiError.js";
import { sendResponse } from "../utils/apiResponse.js";
import { logSecurityEvent } from "../utils/securityAudit.js";

const ALLOWED_SECTIONS = new Set([
  "profile",
  "about",
  "skills",
  "contact",
  "services",
  "season",
  "newYear",
]);

const VALID_SEASON_IDS = new Set([
  "winter",
  "spring",
  "summer",
  "monsoon",
  "autumn",
  "off",
]);

const DEFAULT_MONTH_MAP = {
  1: "winter",
  2: "spring",
  3: "spring",
  4: "summer",
  5: "summer",
  6: "summer",
  7: "monsoon",
  8: "monsoon",
  9: "monsoon",
  10: "autumn",
  11: "autumn",
  12: "winter",
};

const clampNum = (value, min, max, fallback) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
};

const sanitizeSeasonSection = (raw = {}) => {
  const monthMap = { ...DEFAULT_MONTH_MAP };
  if (raw.monthMap && typeof raw.monthMap === "object" && !Array.isArray(raw.monthMap)) {
    for (let month = 1; month <= 12; month += 1) {
      const key = String(month);
      const val = String(raw.monthMap[key] || "").toLowerCase().trim();
      if (VALID_SEASON_IDS.has(val)) {
        monthMap[key] = val;
      }
    }
  }

  const manualSeason = String(raw.manualSeason || "").toLowerCase().trim();
  const mode = String(raw.mode || "").toLowerCase().trim();
  const zone = String(raw.zone || "").toLowerCase().trim();

  return {
    enabled: raw.enabled !== false,
    mode: mode === "manual" ? "manual" : "auto",
    manualSeason: VALID_SEASON_IDS.has(manualSeason) ? manualSeason : "winter",
    zone: zone === "upper" ? "upper" : "full",
    intensity: Math.round(clampNum(raw.intensity, 10, 100, 56)),
    speed: Number(clampNum(raw.speed, 0.3, 1.8, 0.9).toFixed(2)),
    windFlow: Math.round(clampNum(raw.windFlow, -100, 100, 14)),
    opacity: Math.round(clampNum(raw.opacity, 15, 95, 72)),
    atmosphereStrength: Math.round(clampNum(raw.atmosphereStrength, 0, 100, 35)),
    showSurfaceTint: raw.showSurfaceTint === true,
    monthMap,
  };
};

const cleanGreetingField = (value, maxLen, fallback) => {
  const cleaned = String(value ?? "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLen);
  return cleaned || fallback;
};

const sanitizeNewYearSection = (raw = {}) => ({
  enabled: raw.enabled !== false,
  yearLabel: cleanGreetingField(raw.yearLabel, 12, "2027"),
  eyebrow: cleanGreetingField(raw.eyebrow, 40, "January 2027"),
  headline: cleanGreetingField(raw.headline, 60, "Happy New Year"),
  message: cleanGreetingField(
    raw.message,
    180,
    "Wishing you steady craft, resilient systems, and meaningful work ahead.",
  ),
  signature: cleanGreetingField(raw.signature, 50, "Nikhil Agrahari"),
  durationMs: Math.round(clampNum(raw.durationMs, 1500, 5000, 2600)),
});

const isDatabaseReady = (req) => {
  const ready = mongoose.connection.readyState === 1;
  req.app.locals.dbConnected = ready;
  return ready;
};

export const getSiteContent = async (req, res, next) => {
  try {
    if (!isDatabaseReady(req)) {
      sendResponse(res, 200, "Site content loaded in default mode", { sections: {} });
      return;
    }

    const doc = await SiteContent.findOne({ key: "main" }).lean();
    sendResponse(res, 200, "Site content fetched successfully", {
      sections: doc?.sections || {},
      updatedAt: doc?.updatedAt || null,
    });
  } catch (error) {
    next(error);
  }
};

export const updateSiteContent = async (req, res, next) => {
  try {
    const incomingSections = req.body?.sections;
    if (!incomingSections || typeof incomingSections !== "object" || Array.isArray(incomingSections)) {
      throw new ApiError(400, "sections object is required");
    }

    const existing = await SiteContent.findOne({ key: "main" }).lean();
    const mergedSections = { ...(existing?.sections || {}) };

    Object.entries(incomingSections).forEach(([sectionKey, sectionValue]) => {
      if (!ALLOWED_SECTIONS.has(sectionKey)) return;
      if (sectionValue && typeof sectionValue === "object" && !Array.isArray(sectionValue)) {
        if (sectionKey === "season") {
          mergedSections[sectionKey] = sanitizeSeasonSection(sectionValue);
        } else if (sectionKey === "newYear") {
          mergedSections[sectionKey] = sanitizeNewYearSection(sectionValue);
        } else {
          mergedSections[sectionKey] = sectionValue;
        }
      }
    });

    const updated = await SiteContent.findOneAndUpdate(
      { key: "main" },
      { key: "main", sections: mergedSections },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    ).lean();

    logSecurityEvent("ADMIN_SITE_CONTENT_UPDATED", req, {
      updatedKeys: Object.keys(incomingSections).filter((k) => ALLOWED_SECTIONS.has(k)),
    });

    sendResponse(res, 200, "Portfolio site content updated successfully", {
      sections: updated.sections || {},
      updatedAt: updated.updatedAt,
    });
  } catch (error) {
    next(error);
  }
};
