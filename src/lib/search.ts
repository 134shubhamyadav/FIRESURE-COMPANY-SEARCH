import Fuse from 'fuse.js';
import type {
  CompanyRecord,
  CompanySearchResult,
  MatchReason,
  SearchFilters,
  SortOption,
} from '../types/company';

interface IndexedCompany {
  record: CompanyRecord;
  companyNumberLower: string;
  companyNumberCompact: string;
  nameNorm: string;
  nameCore: string;
  nameCoreCompact: string;
  nameTokens: string[];
  nameMeaningfulTokens: string[];
  oldNameNorm: string;
  oldNameCore: string;
  oldNameCoreCompact: string;
  oldNameTokens: string[];
  oldNameMeaningfulTokens: string[];
}

export interface CompanySearchEngine {
  search: (query: string, filters?: SearchFilters) => CompanySearchResult[];
}

const CORPORATE_SUFFIX_PATTERNS: Array<[RegExp, string]> = [
  [/\bpvt\.?\s*(?:ltd|ldt|lmtd)\.?\b/g, 'private limited'],
  [/\b(?:private|privte|prvate)\s+(?:ltd|ldt|lmtd|limted|limtied)\.?\b/g, 'private limited'],
  [/\bpvt\.?\s+(?:limited|limted|limtied)\b/g, 'private limited'],
  [/\bpvtltd\b/g, 'private limited'],
  [/\bpublic\s+(?:ltd|ldt|lmtd)\.?\b/g, 'public limited'],
  [/\b(?:ltd|ldt|lmtd)\.?\b/g, 'limited'],
  [/\b(?:limted|limtied)\b/g, 'limited'],
  [/\b(?:privte|prvate)\b/g, 'private'],
  [/\bco\.?\b/g, 'company'],
];

const GENERIC_CORPORATE_TOKENS = new Set([
  'private',
  'limited',
  'public',
  'india',
  'pvt',
  'ltd',
  'ldt',
  'lmtd',
  'co',
  'company',
  'and',
]);

/**
 * Normalizes text for resilient matching:
 * - lowercases
 * - turns punctuation like (),.-/& into spaces (preserving & as "and")
 * - expands common corporate abbreviations and suffix typos (pvt ltd / pvt ldt -> private limited)
 * - collapses repeated whitespace
 */
function normalizeQueryText(input: string): string {
  if (!input) return '';
  let text = input
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[().,/\\'"-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  for (const [pattern, replacement] of CORPORATE_SUFFIX_PATTERNS) {
    text = text.replace(pattern, replacement);
  }

  return text.replace(/\s+/g, ' ').trim();
}

/**
 * Strips trailing corporate suffix tokens strictly as a secondary comparison key
 * (never mutating displayed names or meaningful words).
 */
function stripTrailingCorporateSuffix(normalized: string): string {
  return normalized
    .replace(/\b(private\s+limited|public\s+limited|limited)\s*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function compactAlphanumeric(input: string): string {
  return input.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function tokenize(normalized: string): string[] {
  if (!normalized) return [];
  return normalized.split(' ').filter(Boolean);
}

/**
 * Optimal string alignment (restricted Damerau-Levenshtein) distance
 * supporting insertions, deletions, substitutions, and adjacent character swaps.
 */
function damerauLevenshtein(a: string, b: string): number {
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
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[m][n];
}

function maxAllowedEdits(tokenLen: number): number {
  if (tokenLen <= 2) return 0;
  if (tokenLen <= 4) return 1;
  if (tokenLen <= 9) return 2;
  return 3;
}

/**
 * Checks if every query token matches as a prefix or substring of at least one target token.
 */
function allTokensMatch(queryTokens: string[], targetTokens: string[], targetNorm: string): boolean {
  if (queryTokens.length === 0 || targetTokens.length === 0) return false;
  return queryTokens.every((qt) => {
    if (qt.length <= 2) {
      return targetTokens.some((tt) => tt.startsWith(qt));
    }
    return targetNorm.includes(qt) || targetTokens.some((tt) => tt.startsWith(qt));
  });
}

/**
 * Checks whether all meaningful query tokens have a tight fuzzy/prefix match
 * against target tokens and returns a normalized penalty score (null if no match).
 */
function fuzzyTokenMatchScore(
  meaningfulQueryTokens: string[],
  targetTokens: string[]
): number | null {
  if (meaningfulQueryTokens.length === 0 || targetTokens.length === 0) return null;

  let totalNormalizedDistance = 0;

  for (const qt of meaningfulQueryTokens) {
    const allowed = maxAllowedEdits(qt.length);
    let bestDist = Infinity;

    for (const tt of targetTokens) {
      if (tt.startsWith(qt)) {
        bestDist = 0;
        break;
      }
      if (Math.abs(tt.length - qt.length) > allowed + 1) continue;
      const dist = damerauLevenshtein(qt, tt);
      if (dist < bestDist) {
        bestDist = dist;
      }
    }

    if (bestDist > allowed) {
      return null;
    }

    totalNormalizedDistance += bestDist / Math.max(qt.length, 1);
  }

  const extraTokensPenalty = Math.max(0, targetTokens.length - meaningfulQueryTokens.length) * 0.002;
  return totalNormalizedDistance / meaningfulQueryTokens.length + extraTokensPenalty;
}

/**
 * Scores how tightly query tokens align with target tokens (lower is better).
 */
function computeTokenAlignmentScore(queryTokens: string[], targetTokens: string[], targetNorm: string): number {
  let score = 0;
  let matchedAtExactIndex = 0;
  queryTokens.forEach((qt, idx) => {
    if (targetTokens[idx] && targetTokens[idx].startsWith(qt)) {
      matchedAtExactIndex += 1;
    } else if (targetTokens.some((tt) => tt === qt)) {
      score += 0.05;
    } else if (targetTokens.some((tt) => tt.startsWith(qt))) {
      score += 0.1;
    } else if (targetNorm.includes(qt)) {
      score += 0.2;
    }
  });
  const extraTokensPenalty = Math.max(0, targetTokens.length - queryTokens.length) * 0.01;
  return score + extraTokensPenalty - matchedAtExactIndex * 0.02;
}

export const MATCH_REASON_LABELS: Record<MatchReason, string> = {
  company_number: 'Company number match',
  exact_match: 'Exact match',
  name_match: 'Name match',
  previous_name: 'Previous name match',
  similar_spelling: 'Similar spelling',
};

export function createCompanySearchEngine(records: CompanyRecord[]): CompanySearchEngine {
  const indexed: IndexedCompany[] = records.map((record) => {
    const nameNorm = normalizeQueryText(record.name);
    const oldNameNorm = normalizeQueryText(record.old_name);
    const nameCore = stripTrailingCorporateSuffix(nameNorm);
    const oldNameCore = stripTrailingCorporateSuffix(oldNameNorm);
    const nameTokens = tokenize(nameNorm);
    const oldNameTokens = tokenize(oldNameNorm);
    return {
      record,
      companyNumberLower: record.company_number.toLowerCase().trim(),
      companyNumberCompact: compactAlphanumeric(record.company_number),
      nameNorm,
      nameCore,
      nameCoreCompact: compactAlphanumeric(nameCore),
      nameTokens,
      nameMeaningfulTokens: nameTokens.filter((t) => !GENERIC_CORPORATE_TOKENS.has(t)),
      oldNameNorm,
      oldNameCore,
      oldNameCoreCompact: compactAlphanumeric(oldNameCore),
      oldNameTokens,
      oldNameMeaningfulTokens: oldNameTokens.filter((t) => !GENERIC_CORPORATE_TOKENS.has(t)),
    };
  });

  const fuse = new Fuse(indexed, {
    keys: [
      { name: 'nameCore', weight: 0.48 },
      { name: 'nameNorm', weight: 0.22 },
      { name: 'oldNameCore', weight: 0.18 },
      { name: 'oldNameNorm', weight: 0.07 },
      { name: 'companyNumberLower', weight: 0.05 },
    ],
    includeScore: true,
    includeMatches: true,
    ignoreLocation: true,
    threshold: 0.4,
    minMatchCharLength: 2,
    shouldSort: true,
  });

  function passesFilters(record: CompanyRecord, filters?: SearchFilters): boolean {
    if (!filters) return true;
    if (filters.state && filters.state !== 'ALL' && record.state !== filters.state) {
      return false;
    }
    if (filters.status && filters.status !== 'ALL' && record.status !== filters.status) {
      return false;
    }
    return true;
  }

  function filterOnly(filters?: SearchFilters): CompanySearchResult[] {
    return records
      .filter((record) => passesFilters(record, filters))
      .map((company) => ({
        company,
        matchReason: null,
        tier: 0,
        score: 0,
      }));
  }

  function search(rawQuery: string, filters?: SearchFilters): CompanySearchResult[] {
    const trimmed = rawQuery.trim();
    if (!trimmed) {
      return filterOnly(filters);
    }

    const rawLower = trimmed.toLowerCase();
    const compactQuery = compactAlphanumeric(trimmed);
    const normQuery = normalizeQueryText(trimmed);
    const coreQuery = stripTrailingCorporateSuffix(normQuery);
    const compactCoreQuery = compactAlphanumeric(coreQuery);
    const queryTokens = tokenize(normQuery);
    const meaningfulQueryTokens = queryTokens.filter((t) => !GENERIC_CORPORATE_TOKENS.has(t));

    if (!normQuery && !compactQuery) {
      return [];
    }

    const resultsMap = new Map<string, CompanySearchResult>();

    // Tiers 1–7: Deterministic exact, prefix, and strong partial matching
    for (const item of indexed) {
      if (!passesFilters(item.record, filters)) continue;

      let tier: number | null = null;
      let score = 0;
      let matchReason: MatchReason | null = null;

      // Tier 1: Exact company number (or compact alphanumeric match)
      if (
        item.companyNumberLower === rawLower ||
        (compactQuery.length >= 6 && item.companyNumberCompact === compactQuery)
      ) {
        tier = 1;
        score = 0;
        matchReason = 'company_number';
      }
      // Tier 2: Exact current company name (raw or suffix-normalized)
      else if (
        item.record.name.toLowerCase().trim() === rawLower ||
        (normQuery.length > 0 && item.nameNorm === normQuery)
      ) {
        tier = 2;
        score = 0;
        matchReason = 'exact_match';
      }
      // Tier 3: Exact previous company name (raw or suffix-normalized)
      else if (
        item.oldNameNorm.length > 0 &&
        (item.record.old_name.toLowerCase().trim() === rawLower || item.oldNameNorm === normQuery)
      ) {
        tier = 3;
        score = 0;
        matchReason = 'previous_name';
      }
      // Tier 1b: Partial/prefix company number match (e.g. "U63241UP" or "100137")
      else if (
        compactQuery.length >= 4 &&
        (item.companyNumberCompact.startsWith(compactQuery) ||
          item.companyNumberCompact.includes(compactQuery))
      ) {
        tier = item.companyNumberCompact.startsWith(compactQuery) ? 1.4 : 4.5;
        score = item.companyNumberCompact.indexOf(compactQuery) * 0.01;
        matchReason = 'company_number';
      }
      // Tier 4: Current name prefix or compact spacing-agnostic match
      else if (
        normQuery.length > 0 &&
        (item.nameCore === normQuery ||
          (coreQuery.length >= 3 && item.nameCore === coreQuery && queryTokens.length === item.nameTokens.length) ||
          item.nameNorm.startsWith(normQuery) ||
          (compactCoreQuery.length >= 5 && item.nameCoreCompact === compactCoreQuery))
      ) {
        tier = 4;
        score =
          item.nameCore === normQuery || item.nameCoreCompact === compactCoreQuery
            ? 0
            : 0.05 + (item.nameNorm.length - normQuery.length) * 0.001;
        matchReason = 'name_match';
      }
      // Tier 5: Previous name prefix or compact spacing-agnostic match
      else if (
        item.oldNameNorm.length > 0 &&
        normQuery.length > 0 &&
        (item.oldNameCore === normQuery ||
          item.oldNameNorm.startsWith(normQuery) ||
          (compactCoreQuery.length >= 5 && item.oldNameCoreCompact === compactCoreQuery))
      ) {
        tier = 5;
        score =
          item.oldNameCore === normQuery || item.oldNameCoreCompact === compactCoreQuery
            ? 0
            : 0.05 + (item.oldNameNorm.length - normQuery.length) * 0.001;
        matchReason = 'previous_name';
      }
      // Tier 6: Strong partial current-name match (all query tokens present or substring)
      else if (
        normQuery.length >= 2 &&
        (item.nameNorm.includes(normQuery) || allTokensMatch(queryTokens, item.nameTokens, item.nameNorm))
      ) {
        tier = 6;
        score = computeTokenAlignmentScore(queryTokens, item.nameTokens, item.nameNorm);
        matchReason = 'name_match';
      }
      // Tier 7: Strong partial old-name match
      else if (
        item.oldNameNorm.length > 0 &&
        normQuery.length >= 2 &&
        (item.oldNameNorm.includes(normQuery) || allTokensMatch(queryTokens, item.oldNameTokens, item.oldNameNorm))
      ) {
        tier = 7;
        score = computeTokenAlignmentScore(queryTokens, item.oldNameTokens, item.oldNameNorm);
        matchReason = 'previous_name';
      }

      if (tier !== null && matchReason !== null) {
        resultsMap.set(item.record.id, {
          company: item.record,
          matchReason,
          tier,
          score,
        });
      }
    }

    // Tier 8: Typo-tolerant fuzzy search (Fuse.js + Damerau-Levenshtein token alignment)
    if (normQuery.length >= 3 && normQuery.length <= 160 && meaningfulQueryTokens.length > 0) {
      // 8A: Token-level Damerau-Levenshtein matching across meaningful tokens
      // Handles multi-word typos ("Chndika Textils") and transposed characters ("Chnadika") accurately
      for (const item of indexed) {
        if (!passesFilters(item.record, filters)) continue;
        if (resultsMap.has(item.record.id)) continue;

        const nameFuzzyScore = fuzzyTokenMatchScore(meaningfulQueryTokens, item.nameTokens);
        if (nameFuzzyScore !== null && nameFuzzyScore <= 0.36) {
          resultsMap.set(item.record.id, {
            company: item.record,
            matchReason: 'similar_spelling',
            tier: 8.0,
            score: nameFuzzyScore,
          });
          continue;
        }

        if (item.oldNameTokens.length > 0) {
          const oldFuzzyScore = fuzzyTokenMatchScore(meaningfulQueryTokens, item.oldNameTokens);
          if (oldFuzzyScore !== null && oldFuzzyScore <= 0.36) {
            resultsMap.set(item.record.id, {
              company: item.record,
              matchReason: 'previous_name',
              tier: 8.2,
              score: oldFuzzyScore,
            });
            continue;
          }
        }

        // Compact core Damerau-Levenshtein fallback (handles combined missing/extra spaces + typos, e.g. "ChndikaTextils")
        if (compactCoreQuery.length >= 6 && compactCoreQuery.length <= 36) {
          const maxCompactEdits = compactCoreQuery.length <= 10 ? 2 : 3;
          if (
            item.nameCoreCompact.length >= 5 &&
            Math.abs(item.nameCoreCompact.length - compactCoreQuery.length) <= maxCompactEdits
          ) {
            const dist = damerauLevenshtein(compactCoreQuery, item.nameCoreCompact);
            if (dist <= maxCompactEdits) {
              resultsMap.set(item.record.id, {
                company: item.record,
                matchReason: 'similar_spelling',
                tier: 8.03,
                score: dist / compactCoreQuery.length,
              });
              continue;
            }
          }
          if (
            item.oldNameCoreCompact.length >= 5 &&
            Math.abs(item.oldNameCoreCompact.length - compactCoreQuery.length) <= maxCompactEdits
          ) {
            const dist = damerauLevenshtein(compactCoreQuery, item.oldNameCoreCompact);
            if (dist <= maxCompactEdits) {
              resultsMap.set(item.record.id, {
                company: item.record,
                matchReason: 'previous_name',
                tier: 8.23,
                score: dist / compactCoreQuery.length,
              });
            }
          }
        }
      }

      // 8B: Fuse.js full-pattern fallback (e.g. missing spaces like "chandikatextiles" or extra spaces like "chan dika")
      const fuseInput = coreQuery.length >= 3 ? coreQuery : normQuery;
      if (fuseInput.length >= 3 && fuseInput.length <= 32) {
        const fuseHits = fuse.search(fuseInput);
        for (const hit of fuseHits) {
          const item = hit.item;
          if (!passesFilters(item.record, filters)) continue;
          if (resultsMap.has(item.record.id)) continue;

          const fuseScore = hit.score ?? 1;
          if (fuseScore > 0.34) continue;

          const matchedKey = hit.matches?.[0]?.key;
          const isOldNameMatch = matchedKey === 'oldNameNorm' || matchedKey === 'oldNameCore';
          const isNumberMatch = matchedKey === 'companyNumberLower';

          // Require meaningful overlap so generic words alone don't flood unrelated matches
          const targetSample = isOldNameMatch
            ? item.oldNameCore
            : isNumberMatch
            ? item.companyNumberLower
            : item.nameCore;

          if (!targetSample) continue;

          const tier = isOldNameMatch ? 8.25 : isNumberMatch ? 8.15 : 8.05;
          const matchReason: MatchReason = isOldNameMatch
            ? 'previous_name'
            : isNumberMatch
            ? 'company_number'
            : 'similar_spelling';

          resultsMap.set(item.record.id, {
            company: item.record,
            matchReason,
            tier,
            score: fuseScore,
          });
        }
      }
    }

    return Array.from(resultsMap.values()).sort((a, b) => {
      if (a.tier !== b.tier) return a.tier - b.tier;
      if (Math.abs(a.score - b.score) > 0.001) return a.score - b.score;
      return a.company.name.localeCompare(b.company.name);
    });
  }

  return {
    search,
  };
}

export function sortSearchResults(
  results: CompanySearchResult[],
  sortOption: SortOption
): CompanySearchResult[] {
  if (sortOption === 'relevance') {
    return results;
  }

  return [...results].sort((a, b) => {
    const compA = a.company;
    const compB = b.company;

    if (sortOption === 'capital_desc' || sortOption === 'capital_asc') {
      const capA = compA.paid_up_capital_inr;
      const capB = compB.paid_up_capital_inr;
      if (capA === null && capB === null) {
        return compA.name.localeCompare(compB.name);
      }
      if (capA === null) return 1;
      if (capB === null) return -1;
      if (capA !== capB) {
        return sortOption === 'capital_desc' ? capB - capA : capA - capB;
      }
      return compA.name.localeCompare(compB.name);
    }

    if (sortOption === 'incorporated_desc' || sortOption === 'incorporated_asc') {
      const dateA = compA.incorporated.trim();
      const dateB = compB.incorporated.trim();
      if (!dateA && !dateB) return compA.name.localeCompare(compB.name);
      if (!dateA) return 1;
      if (!dateB) return -1;
      if (dateA !== dateB) {
        return sortOption === 'incorporated_desc'
          ? dateB.localeCompare(dateA)
          : dateA.localeCompare(dateB);
      }
      return compA.name.localeCompare(compB.name);
    }

    // name_asc
    const nameDiff = compA.name.localeCompare(compB.name);
    if (nameDiff !== 0) return nameDiff;
    return compA.company_number.localeCompare(compB.company_number);
  });
}
