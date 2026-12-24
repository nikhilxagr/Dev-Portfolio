import { lazy } from "react";

const RELOAD_GUARD_KEY = "portfolio_chunk_reload_at";
const RELOAD_COOLDOWN_MS = 15000;

export const isChunkLoadError = (error) => {
  const message = String(error?.message || error || "").toLowerCase();
  const name = String(error?.name || "").toLowerCase();
  return (
    name === "chunkloaderror" ||
    message.includes("loading chunk") ||
    message.includes("loading css chunk") ||
    message.includes("failed to fetch dynamically imported module") ||
    message.includes("error loading dynamically imported module") ||
    message.includes("importing a module script failed") ||
    message.includes("unable to preload css")
  );
};

export const tryGuardedChunkReload = () => {
  if (typeof window === "undefined") return false;
  try {
    const lastReload = Number(window.sessionStorage.getItem(RELOAD_GUARD_KEY) || 0);
    if (lastReload && Date.now() - lastReload < RELOAD_COOLDOWN_MS) {
      return false;
    }
    window.sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()));
    window.location.reload();
    return true;
  } catch {
    return false;
  }
};

const sleep = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

export const retryDynamicImport = async (importer, retries = 2) => {
  let lastError = null;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await importer();
    } catch (error) {
      lastError = error;
      if (attempt < retries && typeof window !== "undefined") {
        await sleep(300 * (attempt + 1));
      }
    }
  }

  if (isChunkLoadError(lastError) && tryGuardedChunkReload()) {
    // Wait briefly so the browser completes the navigation reload instead of flashing an error boundary
    await sleep(3000);
  }

  throw lastError;
};

export const lazyWithRetry = (importer) =>
  lazy(() => retryDynamicImport(importer));
