import type { CompanyRecord, CompanySearchResult, SortOption } from '../types/company';
import { CompanyCard } from './CompanyCard';
import { CompanyTable } from './CompanyTable';
import type { ResultsLayoutMode } from './FilterBar';

interface CompanyListProps {
  results: CompanySearchResult[];
  totalMatchingCount: number;
  hasMoreResults: boolean;
  duplicateNameCounts: Record<string, number>;
  searchQuery: string;
  activeIndex: number;
  layoutMode: ResultsLayoutMode;
  sort: SortOption;
  isPinned: (companyId: string) => boolean;
  pinLimitReached: boolean;
  onSortChange: (sort: SortOption) => void;
  onTogglePin: (company: CompanyRecord) => void;
  onSelectCompany: (company: CompanyRecord) => void;
  onLoadMore: () => void;
  onShowAll: () => void;
}

export function CompanyList({
  results,
  totalMatchingCount,
  hasMoreResults,
  duplicateNameCounts,
  searchQuery,
  activeIndex,
  layoutMode,
  sort,
  isPinned,
  pinLimitReached,
  onSortChange,
  onTogglePin,
  onSelectCompany,
  onLoadMore,
  onShowAll,
}: CompanyListProps) {
  const remainingCount = totalMatchingCount - results.length;

  return (
    <div className="space-y-4">
      {layoutMode === 'table' ? (
        <>
          {/* Dense Table on md+ screens, cleanly falls back to cards on narrow phones */}
          <div className="hidden md:block">
            <CompanyTable
              results={results}
              duplicateNameCounts={duplicateNameCounts}
              searchQuery={searchQuery}
              activeIndex={activeIndex}
              sort={sort}
              isPinned={isPinned}
              pinLimitReached={pinLimitReached}
              onSortChange={onSortChange}
              onTogglePin={onTogglePin}
              onSelectCompany={onSelectCompany}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {results.map((item, idx) => (
              <CompanyCard
                key={item.company.id}
                company={item.company}
                matchReason={item.matchReason}
                duplicateNameCount={duplicateNameCounts[item.company.name] ?? 1}
                searchQuery={searchQuery}
                isKeyboardActive={idx === activeIndex}
                isPinned={isPinned(item.company.id)}
                pinLimitReached={pinLimitReached}
                layoutMode="list"
                onTogglePin={onTogglePin}
                onSelect={onSelectCompany}
              />
            ))}
          </div>
        </>
      ) : (
        <div
          className={
            layoutMode === 'grid'
              ? 'grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3'
              : 'grid grid-cols-1 gap-3'
          }
        >
          {results.map((item, idx) => (
            <CompanyCard
              key={item.company.id}
              company={item.company}
              matchReason={item.matchReason}
              duplicateNameCount={duplicateNameCounts[item.company.name] ?? 1}
              searchQuery={searchQuery}
              isKeyboardActive={idx === activeIndex}
              isPinned={isPinned(item.company.id)}
              pinLimitReached={pinLimitReached}
              layoutMode={layoutMode}
              onTogglePin={onTogglePin}
              onSelect={onSelectCompany}
            />
          ))}
        </div>
      )}

      {hasMoreResults && (
        <div className="flex flex-col items-center justify-center gap-2.5 pt-3">
          <p className="text-xs text-slate-500 tabular-nums">
            Displayed {results.length.toLocaleString('en-IN')} of{' '}
            {totalMatchingCount.toLocaleString('en-IN')} companies
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onLoadMore}
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors cursor-pointer"
            >
              Load {Math.min(24, remainingCount).toLocaleString('en-IN')} more companies
            </button>

            {remainingCount > 24 && (
              <button
                type="button"
                onClick={onShowAll}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors cursor-pointer"
              >
                Show all {totalMatchingCount.toLocaleString('en-IN')}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
