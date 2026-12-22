interface HighlightSegment {
  text: string;
  highlighted: boolean;
}

const GENERIC_SKIP_TOKENS = new Set(['and', 'the', 'of', 'in']);

function damerauDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[m][n];
}

/**
 * Splits text into safe highlight segments for exact substring, token prefix,
 * or close-typo word matches without using raw HTML injection.
 */
export function getHighlightSegments(text: string, rawQuery: string): HighlightSegment[] {
  if (!text) return [];
  const trimmed = rawQuery.trim();
  if (!trimmed || trimmed.length > 160) {
    return [{ text, highlighted: false }];
  }

  const normalizedTokens = trimmed
    .toLowerCase()
    .replace(/[().,/\\'"-]+/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !GENERIC_SKIP_TOKENS.has(t));

  // Expand common pvt/ltd abbreviations for visual matching
  const expandedTokens = new Set<string>(normalizedTokens);
  if (expandedTokens.has('pvt')) expandedTokens.add('private');
  if (expandedTokens.has('ltd')) expandedTokens.add('limited');

  const compactQuery = trimmed.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (compactQuery.length >= 4 && /^[a-z0-9]+$/i.test(text)) {
    // Alphanumeric CIN / registration number highlight
    const lowerText = text.toLowerCase();
    const idx = lowerText.indexOf(compactQuery);
    if (idx !== -1) {
      const before = text.slice(0, idx);
      const match = text.slice(idx, idx + compactQuery.length);
      const after = text.slice(idx + compactQuery.length);
      return [
        ...(before ? [{ text: before, highlighted: false }] : []),
        { text: match, highlighted: true },
        ...(after ? [{ text: after, highlighted: false }] : []),
      ];
    }
  }

  const tokens = Array.from(expandedTokens);
  if (tokens.length === 0) {
    return [{ text, highlighted: false }];
  }

  // Split preserving separators so original punctuation/spacing stays untouched
  const parts = text.split(/([A-Za-z0-9]+)/g).filter((p) => p.length > 0);
  const segments: HighlightSegment[] = [];

  for (const part of parts) {
    if (!/^[A-Za-z0-9]+$/.test(part)) {
      segments.push({ text: part, highlighted: false });
      continue;
    }

    const lowerPart = part.toLowerCase();
    let isMatch = false;

    for (const qt of tokens) {
      if (lowerPart.includes(qt)) {
        isMatch = true;
        break;
      }
      if (qt.length >= 4 && lowerPart.length >= 4) {
        const maxEdits = qt.length <= 5 ? 1 : 2;
        if (Math.abs(lowerPart.length - qt.length) <= maxEdits && damerauDistance(qt, lowerPart) <= maxEdits) {
          isMatch = true;
          break;
        }
      }
    }

    const prev = segments[segments.length - 1];
    if (prev && prev.highlighted === isMatch) {
      prev.text += part;
    } else {
      segments.push({ text: part, highlighted: isMatch });
    }
  }

  return segments;
}
