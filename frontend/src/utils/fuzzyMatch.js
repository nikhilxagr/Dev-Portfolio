export const levenshteinDistance = (a = "", b = "") => {
  const s = String(a);
  const t = String(b);
  if (s === t) return 0;
  if (!s.length) return t.length;
  if (!t.length) return s.length;

  const prev = Array.from({ length: t.length + 1 }, (_, i) => i);
  const curr = new Array(t.length + 1);

  for (let i = 1; i <= s.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= t.length; j += 1) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= t.length; j += 1) {
      prev[j] = curr[j];
    }
  }

  return prev[t.length];
};

export const isFuzzyTokenMatch = (queryToken, candidateToken) => {
  if (!queryToken || !candidateToken) return false;
  if (candidateToken.includes(queryToken)) return true;

  const len = queryToken.length;
  if (len < 4) return false;

  const maxDist = len >= 7 ? 2 : 1;
  if (Math.abs(candidateToken.length - len) > maxDist + 2) return false;

  if (levenshteinDistance(queryToken, candidateToken) <= maxDist) {
    return true;
  }

  // Also compare against same-length prefix for partial typing with 1 typo
  if (candidateToken.length >= len) {
    return levenshteinDistance(queryToken, candidateToken.slice(0, len)) <= 1;
  }

  return false;
};

export const fuzzyQueryMatch = (corpusText = "", rawQuery = "") => {
  const cleanQuery = String(rawQuery || "").toLowerCase().trim();
  if (!cleanQuery) return true;

  const corpusLower = String(corpusText || "").toLowerCase();
  if (corpusLower.includes(cleanQuery)) return true;

  const queryTokens = cleanQuery.split(/[^a-z0-9]+/).filter(Boolean);
  if (queryTokens.length === 0) return true;

  const corpusTokens = corpusLower.split(/[^a-z0-9]+/).filter(Boolean);

  return queryTokens.every(
    (qTok) =>
      corpusLower.includes(qTok) ||
      corpusTokens.some((cTok) => isFuzzyTokenMatch(qTok, cTok)),
  );
};
