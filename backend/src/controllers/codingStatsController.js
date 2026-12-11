import { sendResponse } from "../utils/apiResponse.js";
import { getLiveCodingStats } from "../services/codingStats.service.js";

export const getCodingStats = async (req, res, next) => {
  try {
    const githubUsername = req.query.github;
    const leetcodeUsername = req.query.leetcode;
    const forceRefresh = req.query.refresh === "true";

    const stats = await getLiveCodingStats({
      githubUsername,
      leetcodeUsername,
      forceRefresh,
    });

    // Allow edge/browser caching up to 1h with stale-while-revalidate for smooth daily updates
    res.setHeader(
      "Cache-Control",
      forceRefresh
        ? "no-store"
        : "public, max-age=3600, stale-while-revalidate=43200",
    );

    return sendResponse(res, 200, "Coding stats retrieved successfully", stats);
  } catch (error) {
    return next(error);
  }
};
