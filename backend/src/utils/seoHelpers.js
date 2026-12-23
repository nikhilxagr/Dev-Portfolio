import { env } from "../config/env.js";

/**
 * Normalize a title or custom slug string into a lowercase kebab-case URL slug.
 */
export const toSlug = (value = "") =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

/**
 * Apply shared slug normalization inside Mongoose pre('validate') hooks.
 */
export const normalizeSlugHook = (doc) => {
  if (!doc) return;
  if (doc.slug) {
    const normalized = toSlug(doc.slug);
    doc.slug = normalized || (doc.title ? toSlug(doc.title) : "");
    return;
  }
  if (doc.title) {
    doc.slug = toSlug(doc.title);
  }
};

/**
 * Trigger an optional Vercel deploy hook when published content changes.
 * Non-blocking and safe if VERCEL_DEPLOY_HOOK_URL is unset or unreachable.
 */
export const triggerVercelDeployHook = (reason, metadata = {}) => {
  const hookUrl = env.vercelDeployHookUrl;
  if (!hookUrl || !/^https:\/\//i.test(hookUrl)) {
    return;
  }

  fetch(hookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reason, ...metadata, timestamp: new Date().toISOString() }),
    signal: AbortSignal.timeout(4000),
  })
    .then((res) => {
      if (!res.ok) {
        console.warn(`[seo] Deploy hook returned HTTP ${res.status} (${reason})`);
      }
    })
    .catch((err) => {
      console.warn(`[seo] Deploy hook skipped (${reason}):`, err?.message || err);
    });
};
