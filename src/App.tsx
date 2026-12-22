import { useCallback, useEffect, useState } from 'react';
import { CompanyDetails } from './components/CompanyDetails';
import { CompanyList } from './components/CompanyList';
import { CompareModal } from './components/CompareModal';
import { CompareTray } from './components/CompareTray';
import { EmptyState } from './components/EmptyState';
import { FilterBar, type ResultsLayoutMode } from './components/FilterBar';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { LiveWaveBackground } from './components/LiveWaveBackground';
import { Navbar } from './components/Navbar';
import { ProjectOverview } from './components/ProjectOverview';
import { SearchHero } from './components/SearchHero';
import { MAX_PINNED_COMPANIES, useCompanySearch } from './hooks/useCompanySearch';
import { downloadCompaniesCsv } from './lib/csvExport';

const LAYOUT_STORAGE_KEY = 'filesure.layoutMode.v1';

function readInitialLayoutMode(): ResultsLayoutMode {
  if (typeof window === 'undefined') return 'list';
  try {
    const saved = window.localStorage.getItem(LAYOUT_STORAGE_KEY);
    if (saved === 'list' || saved === 'grid' || saved === 'table') {
      return saved;
    }
  } catch {
    // Storage unavailable safely ignored
  }
  return 'list';
}

export default function App() {
  const {
    error,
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
    metadata,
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
    handleResultKeyNavigation,
    pinnedCompanies,
    togglePinCompany,
    unpinCompany,
    clearPinned,
    isPinned,
  } = useCompanySearch();

  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [layoutMode, setLayoutMode] = useState<ResultsLayoutMode>(readInitialLayoutMode);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(LAYOUT_STORAGE_KEY, layoutMode);
    } catch {
      // Storage unavailable safely ignored
    }
  }, [layoutMode]);

  const focusSearchInput = useCallback(() => {
    window.requestAnimationFrame(() => {
      document.getElementById('company-search-input')?.focus();
    });
  }, []);

  const hasAnyModalOpen =
    Boolean(selectedCompany) || isShortcutsOpen || isCompareOpen;

  useEffect(() => {
    function handleGlobalShortcut(event: KeyboardEvent) {
      if (hasAnyModalOpen) return;

      const activeEl = document.activeElement;
      const isEditing =
        activeEl instanceof HTMLInputElement ||
        activeEl instanceof HTMLTextAreaElement ||
        activeEl instanceof HTMLSelectElement ||
        (activeEl instanceof HTMLElement && activeEl.isContentEditable);

      if (isEditing) return;

      if (event.key === '?') {
        event.preventDefault();
        setIsShortcutsOpen(true);
      }
    }

    window.addEventListener('keydown', handleGlobalShortcut);
    return () => window.removeEventListener('keydown', handleGlobalShortcut);
  }, [hasAnyModalOpen]);

  const handleSelectExample = useCallback(
    (exampleQuery: string) => {
      setQuery(exampleQuery);
      const searchEl = document.getElementById('search-top');
      searchEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      focusSearchInput();
    },
    [setQuery, focusSearchInput]
  );

  const handleViewAllResults = useCallback(() => {
    document
      .getElementById('directory')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleExportFilteredCsv = useCallback(() => {
    const matchingRecords = results.map((r) => r.company);
    downloadCompaniesCsv(matchingRecords, 'filesure-company-results.csv');
  }, [results]);

  const handleCloseDetails = useCallback(() => setSelectedCompany(null), [setSelectedCompany]);
  const handleCloseCompare = useCallback(() => setIsCompareOpen(false), []);
  const handleCloseShortcuts = useCallback(() => setIsShortcutsOpen(false), []);
  const handleOpenShortcuts = useCallback(() => setIsShortcutsOpen(true), []);

  const pinLimitReached = pinnedCompanies.length >= MAX_PINNED_COMPANIES;

  return (
    <div className="relative min-h-dvh w-full flex flex-col bg-[#F8FAFC] text-slate-900">
      <LiveWaveBackground variant="canvas" />
      <Navbar totalCount={metadata.totalCount} onResetHome={clearAll} />

      <main className="relative z-10 flex-1">
        <SearchHero
          query={query}
          suggestions={autocompleteSuggestions}
          totalMatchingCount={results.length}
          totalCount={metadata.totalCount}
          stateCount={metadata.states.length}
          oldNameCount={metadata.recordsWithOldName}
          duplicateGroupCount={metadata.duplicateNameGroupCount}
          onQueryChange={setQuery}
          onClearQuery={clearQuery}
          onCommitQuery={commitQueryNow}
          onKeyNavigation={handleResultKeyNavigation}
          onSelectSuggestion={setSelectedCompany}
          onViewAllResults={handleViewAllResults}
          onSelectExample={handleSelectExample}
          onOpenShortcuts={handleOpenShortcuts}
          disableGlobalFocusShortcut={hasAnyModalOpen}
        />

        <section
          id="directory"
          aria-label="Company search results"
          className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-6 sm:py-9 lg:px-10"
        >
          {error ? (
            <EmptyState mode="error" errorMessage={error} />
          ) : (
            <div className="space-y-5">
              <FilterBar
                filters={filters}
                sort={sort}
                states={metadata.states}
                statuses={metadata.statuses}
                stateCounts={contextualStateCounts}
                statusCounts={contextualStatusCounts}
                stateTotalCount={contextualStateTotal}
                statusTotalCount={contextualStatusTotal}
                resultCount={results.length}
                totalCount={metadata.totalCount}
                hasActiveQuery={hasActiveQuery}
                hasActiveFilters={hasActiveFilters}
                hasAnyActiveState={hasAnyActiveState}
                layoutMode={layoutMode}
                onLayoutModeChange={setLayoutMode}
                onStateChange={setStateFilter}
                onStatusChange={setStatusFilter}
                onSortChange={setSort}
                onExportCsv={handleExportFilteredCsv}
                onClearFilters={clearFilters}
                onClearAll={clearAll}
              />

              {results.length === 0 ? (
                hasActiveQuery ? (
                  <EmptyState
                    mode="no-results"
                    query={debouncedQuery}
                    hasActiveFilters={hasActiveFilters}
                    onClearSearch={clearQuery}
                    onClearAll={clearAll}
                  />
                ) : (
                  <EmptyState
                    mode="filtered-empty"
                    onClearFilters={clearFilters}
                  />
                )
              ) : (
                <CompanyList
                  results={visibleResults}
                  totalMatchingCount={results.length}
                  hasMoreResults={hasMoreResults}
                  duplicateNameCounts={metadata.duplicateNameCounts}
                  searchQuery={debouncedQuery}
                  activeIndex={activeIndex}
                  layoutMode={layoutMode}
                  sort={sort}
                  isPinned={isPinned}
                  pinLimitReached={pinLimitReached}
                  onSortChange={setSort}
                  onTogglePin={togglePinCompany}
                  onSelectCompany={setSelectedCompany}
                  onLoadMore={loadMore}
                  onShowAll={showAllResults}
                />
              )}
            </div>
          )}
        </section>

        <ProjectOverview
          metadata={metadata}
          onTryQuery={handleSelectExample}
        />
      </main>

      <footer
        className={`relative z-10 border-t border-slate-200/80 bg-white ${
          pinnedCompanies.length > 0 ? 'pb-24 sm:pb-16' : ''
        }`}
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <span>Filesure Company Search</span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              Directory of {metadata.totalCount.toLocaleString('en-IN')} fictional company records for search evaluation.
            </span>
            <span className="hidden sm:inline text-slate-300" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={handleOpenShortcuts}
              className="font-medium text-slate-600 hover:text-slate-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded cursor-pointer"
            >
              Keyboard shortcuts (?)
            </button>
          </div>
        </div>
      </footer>

      <CompareTray
        pinnedCompanies={pinnedCompanies}
        onUnpin={unpinCompany}
        onClearAll={clearPinned}
        onOpenCompare={() => setIsCompareOpen(true)}
      />

      <CompanyDetails
        company={selectedCompany}
        duplicateNameCount={
          selectedCompany
            ? (metadata.duplicateNameCounts[selectedCompany.name] ?? 1)
            : 1
        }
        isPinned={selectedCompany ? isPinned(selectedCompany.id) : false}
        pinLimitReached={pinLimitReached}
        onTogglePin={togglePinCompany}
        onClose={handleCloseDetails}
      />

      <CompareModal
        isOpen={isCompareOpen}
        companies={pinnedCompanies}
        onUnpin={unpinCompany}
        onClose={handleCloseCompare}
      />

      <KeyboardShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={handleCloseShortcuts}
        onFocusSearch={focusSearchInput}
      />
    </div>
  );
}
