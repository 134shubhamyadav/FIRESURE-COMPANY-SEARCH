import { useCallback, useEffect, useMemo, useState } from 'react';
import companiesCsvRaw from '../data/companies.csv?raw';
import { parseCompanyCsv } from '../lib/csvParser';
import { createCompanySearchEngine, sortSearchResults } from '../lib/search';
import type {
  CompanyRecord,
  CompanySearchResult,
  DatasetMetadata,
  SearchFilters,
  SortOption,
} from '../types/company';

const DEFAULT_FILTERS: SearchFilters = {
  state: 'ALL',
  status: 'ALL',
};

const VALID_SORT_OPTIONS: readonly SortOption[] = [
  'relevance',
  'capital_desc',
  'capital_asc',
  'incorporated_desc',
  'incorporated_asc',
  'name_asc',
];

const PAGE_SIZE = 24;
export const MAX_PINNED_COMPANIES = 3;
const PINNED_STORAGE_KEY = 'filesure.pinnedIds.v1';

function readInitialPinnedCompanies(records: CompanyRecord[]): CompanyRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PINNED_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const recordMap = new Map(records.map((r) => [r.id, r]));
    const restored: CompanyRecord[] = [];
    for (const id of parsed) {
      if (typeof id === 'string') {
        const match = recordMap.get(id);
        if (match && !restored.some((c) => c.id === match.id)) {
          restored.push(match);
        }
      }
      if (restored.length >= MAX_PINNED_COMPANIES) break;
    }
    return restored;
  } catch {
    return [];
  }
}

function readInitialUrlState(metadata: DatasetMetadata): {
  query: string;
  filters: SearchFilters;
  sort: SortOption;
} {
  if (typeof window === 'undefined') {
    return { query: '', filters: DEFAULT_FILTERS, sort: 'relevance' };
  }

  const params = new URLSearchParams(window.location.search);
  const rawQuery = params.get('q') ?? '';
  const rawState = params.get('state') ?? 'ALL';
  const rawStatus = params.get('status') ?? 'ALL';
  const rawSort = params.get('sort') ?? 'relevance';

  const validState = metadata.states.includes(rawState) ? rawState : 'ALL';
  const validStatus = metadata.statuses.includes(rawStatus) ? rawStatus : 'ALL';
  const validSort = VALID_SORT_OPTIONS.includes(rawSort as SortOption)
    ? (rawSort as SortOption)
    : 'relevance';

  return {
    query: rawQuery,
    filters: {
      state: validState,
      status: validStatus,
    },
    sort: validSort,
  };
}

export interface UseCompanySearchReturn {
  error: string | null;
  query: string;
  debouncedQuery: string;
  setQuery: (value: string) => void;
  commitQueryNow: () => void;
  clearQuery: () => void;
  filters: SearchFilters;
  setStateFilter: (state: string) => void;
  setStatusFilter: (status: string) => void;
  clearFilters: () => void;
  sort: SortOption;
  setSort: (sort: SortOption) => void;
  clearAll: () => void;
  hasActiveFilters: boolean;
  hasActiveQuery: boolean;
  hasAnyActiveState: boolean;
  metadata: DatasetMetadata;
  contextualStateCounts: Record<string, number>;
  contextualStatusCounts: Record<string, number>;
  contextualStateTotal: number;
  contextualStatusTotal: number;
  autocompleteSuggestions: CompanySearchResult[];
  results: CompanySearchResult[];
  visibleResults: CompanySearchResult[];
  hasMoreResults: boolean;
  loadMore: () => void;
  showAllResults: () => void;
  selectedCompany: CompanyRecord | null;
  setSelectedCompany: (company: CompanyRecord | null) => void;
  activeIndex: number;
  setActiveIndex: (index: number) => void;
  handleResultKeyNavigation: (key: string) => void;
  pinnedCompanies: CompanyRecord[];
  togglePinCompany: (company: CompanyRecord) => void;
  unpinCompany: (companyId: string) => void;
  clearPinned: () => void;
  isPinned: (companyId: string) => boolean;
}

export function useCompanySearch(): UseCompanySearchReturn {
  const datasetState = useMemo(() => {
    try {
      const parsed = parseCompanyCsv(companiesCsvRaw);
      return {
        records: parsed.records,
        metadata: parsed.metadata,
        error: null as string | null,
      };
    } catch (err) {
      return {
        records: [] as CompanyRecord[],
        metadata: {
          totalCount: 0,
          states: [],
          statuses: [],
          stateCounts: {},
          statusCounts: {},
          duplicateNameCounts: {},
          duplicateNameGroupCount: 0,
          recordsWithOldName: 0,
        },
        error: err instanceof Error ? err.message : 'Unable to load company dataset.',
      };
    }
  }, []);

  const initialUrlState = useMemo(
    () => readInitialUrlState(datasetState.metadata),
    [datasetState.metadata]
  );

  const [query, setQueryState] = useState(initialUrlState.query);
  const [debouncedQuery, setDebouncedQuery] = useState(initialUrlState.query);
  const [filters, setFilters] = useState<SearchFilters>(initialUrlState.filters);
  const [sort, setSortState] = useState<SortOption>(initialUrlState.sort);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedCompany, setSelectedCompany] = useState<CompanyRecord | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [pinnedCompanies, setPinnedCompanies] = useState<CompanyRecord[]>(() =>
    readInitialPinnedCompanies(datasetState.records)
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const ids = pinnedCompanies.map((c) => c.id);
      if (ids.length === 0) {
        window.localStorage.removeItem(PINNED_STORAGE_KEY);
      } else {
        window.localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(ids));
      }
    } catch {
      // Storage unavailable safely ignored
    }
  }, [pinnedCompanies]);

  const searchEngine = useMemo(() => {
    return createCompanySearchEngine(datasetState.records);
  }, [datasetState.records]);

  useEffect(() => {
    if (!query.trim()) {
      setDebouncedQuery('');
      setVisibleCount(PAGE_SIZE);
      setActiveIndex(-1);
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query);
      setVisibleCount(PAGE_SIZE);
      setActiveIndex(-1);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [query]);

  // Keep browser URL synchronized with active query, filters, and sort
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const params = new URLSearchParams();
      const trimmed = debouncedQuery.trim();
      if (trimmed && trimmed.length <= 250) {
        params.set('q', trimmed);
      }
      if (filters.state !== 'ALL') params.set('state', filters.state);
      if (filters.status !== 'ALL') params.set('status', filters.status);
      if (sort !== 'relevance') params.set('sort', sort);

      const searchString = params.toString();
      const nextUrl = `${window.location.pathname}${searchString ? `?${searchString}` : ''}${window.location.hash}`;
      window.history.replaceState(null, '', nextUrl);
    } catch {
      // History update safely ignored in restricted contexts
    }
  }, [debouncedQuery, filters, sort]);

  const setQuery = useCallback((value: string) => {
    setQueryState(value);
  }, []);

  const commitQueryNow = useCallback(() => {
    setDebouncedQuery(query);
    setVisibleCount(PAGE_SIZE);
  }, [query]);

  const clearQuery = useCallback(() => {
    setQueryState('');
    setDebouncedQuery('');
    setVisibleCount(PAGE_SIZE);
    setActiveIndex(-1);
  }, []);

  const setStateFilter = useCallback((state: string) => {
    setFilters((prev) => ({ ...prev, state }));
    setVisibleCount(PAGE_SIZE);
    setActiveIndex(-1);
  }, []);

  const setStatusFilter = useCallback((status: string) => {
    setFilters((prev) => ({ ...prev, status }));
    setVisibleCount(PAGE_SIZE);
    setActiveIndex(-1);
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setVisibleCount(PAGE_SIZE);
    setActiveIndex(-1);
  }, []);

  const setSort = useCallback((nextSort: SortOption) => {
    setSortState(nextSort);
    setVisibleCount(PAGE_SIZE);
    setActiveIndex(-1);
  }, []);

  const clearAll = useCallback(() => {
    setQueryState('');
    setDebouncedQuery('');
    setFilters(DEFAULT_FILTERS);
    setSortState('relevance');
    setVisibleCount(PAGE_SIZE);
    setActiveIndex(-1);
  }, []);

  const autocompleteSuggestions = useMemo(() => {
    if (datasetState.error || query.trim().length < 2) return [];
    return searchEngine.search(query, filters).slice(0, 6);
  }, [datasetState.error, searchEngine, query, filters]);

  const {
    contextualStateCounts,
    contextualStateTotal,
    contextualStatusCounts,
    contextualStatusTotal,
  } = useMemo(() => {
    if (datasetState.error) {
      return {
        contextualStateCounts: {} as Record<string, number>,
        contextualStateTotal: 0,
        contextualStatusCounts: {} as Record<string, number>,
        contextualStatusTotal: 0,
      };
    }

    const forStates = searchEngine.search(debouncedQuery, {
      state: 'ALL',
      status: filters.status,
    });
    const stateMap: Record<string, number> = {};
    for (const item of forStates) {
      if (item.company.state) {
        stateMap[item.company.state] = (stateMap[item.company.state] || 0) + 1;
      }
    }

    const forStatuses = searchEngine.search(debouncedQuery, {
      state: filters.state,
      status: 'ALL',
    });
    const statusMap: Record<string, number> = {};
    for (const item of forStatuses) {
      if (item.company.status) {
        statusMap[item.company.status] = (statusMap[item.company.status] || 0) + 1;
      }
    }

    return {
      contextualStateCounts: stateMap,
      contextualStateTotal: forStates.length,
      contextualStatusCounts: statusMap,
      contextualStatusTotal: forStatuses.length,
    };
  }, [datasetState.error, searchEngine, debouncedQuery, filters.state, filters.status]);

  const results = useMemo(() => {
    if (datasetState.error) return [];
    const matched = searchEngine.search(debouncedQuery, filters);
    return sortSearchResults(matched, sort);
  }, [datasetState.error, searchEngine, debouncedQuery, filters, sort]);

  const visibleResults = useMemo(() => {
    return results.slice(0, visibleCount);
  }, [results, visibleCount]);

  const hasMoreResults = results.length > visibleResults.length;

  const loadMore = useCallback(() => {
    setVisibleCount((prev) => prev + PAGE_SIZE);
  }, []);

  const showAllResults = useCallback(() => {
    setVisibleCount(results.length);
  }, [results.length]);

  const hasActiveFilters = filters.state !== 'ALL' || filters.status !== 'ALL';
  const hasActiveQuery = debouncedQuery.trim().length > 0;
  const hasAnyActiveState = hasActiveFilters || hasActiveQuery || sort !== 'relevance';

  const handleResultKeyNavigation = useCallback(
    (key: string) => {
      if (visibleResults.length === 0) return;

      if (key === 'ArrowDown') {
        setActiveIndex((prev) => (prev + 1 < visibleResults.length ? prev + 1 : 0));
      } else if (key === 'ArrowUp') {
        setActiveIndex((prev) => (prev > 0 ? prev - 1 : visibleResults.length - 1));
      } else if (key === 'Enter') {
        if (activeIndex >= 0 && activeIndex < visibleResults.length) {
          setSelectedCompany(visibleResults[activeIndex].company);
        } else if (visibleResults.length === 1) {
          setSelectedCompany(visibleResults[0].company);
        }
      }
    },
    [visibleResults, activeIndex]
  );

  const togglePinCompany = useCallback((company: CompanyRecord) => {
    setPinnedCompanies((prev) => {
      const exists = prev.some((c) => c.id === company.id);
      if (exists) {
        return prev.filter((c) => c.id !== company.id);
      }
      if (prev.length >= MAX_PINNED_COMPANIES) {
        return prev;
      }
      return [...prev, company];
    });
  }, []);

  const unpinCompany = useCallback((companyId: string) => {
    setPinnedCompanies((prev) => prev.filter((c) => c.id !== companyId));
  }, []);

  const clearPinned = useCallback(() => {
    setPinnedCompanies([]);
  }, []);

  const pinnedIdSet = useMemo(
    () => new Set(pinnedCompanies.map((c) => c.id)),
    [pinnedCompanies]
  );

  const isPinned = useCallback(
    (companyId: string) => pinnedIdSet.has(companyId),
    [pinnedIdSet]
  );

  return {
    error: datasetState.error,
    query,
    debouncedQuery,
    setQuery,
    commitQueryNow,
    clearQuery,
    filters,
    setStateFilter,
    setStatusFilter,
    clearFilters,
    sort,
    setSort,
    clearAll,
    hasActiveFilters,
    hasActiveQuery,
    hasAnyActiveState,
    metadata: datasetState.metadata,
    contextualStateCounts,
    contextualStatusCounts,
    contextualStateTotal,
    contextualStatusTotal,
    autocompleteSuggestions,
    results,
    visibleResults,
    hasMoreResults,
    loadMore,
    showAllResults,
    selectedCompany,
    setSelectedCompany,
    activeIndex,
    setActiveIndex,
    handleResultKeyNavigation,
    pinnedCompanies,
    togglePinCompany,
    unpinCompany,
    clearPinned,
    isPinned,
  };
}
