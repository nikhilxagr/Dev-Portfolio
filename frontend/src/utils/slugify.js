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
 * Extract Markdown h2/h3 headings outside fenced code blocks for Table of Contents.
 */
export const extractMarkdownHeadings = (markdown = "") => {
  const source = String(markdown || "");
  if (!source) return [];

  const lines = source.split(/\r?\n/);
  const headings = [];
  const seenIds = new Map();
  let inCodeBlock = false;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (/^(```|~~~)/.test(trimmed)) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const match = trimmed.match(/^(#{2,3})\s+(.+?)\s*#*$/);
    if (!match) continue;

    const level = match[1].length;
    const text = match[2]
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[`*_~]/g, "")
      .trim();

    if (!text) continue;

    const baseId = toSlug(text) || `section-${headings.length + 1}`;
    const count = seenIds.get(baseId) || 0;
    seenIds.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count + 1}`;

    headings.push({ id, text, level });
  }

  return headings;
};
