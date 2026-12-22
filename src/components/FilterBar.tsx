import { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Ban,
  Check,
  CheckCircle2,
  Download,
  GitMerge,
  LayoutGrid,
  LayoutList,
  Link2,
  MapPin,
  ShieldCheck,
  Table2,
  X,
} from 'lucide-react';
import type { SearchFilters, SortOption } from '../types/company';
import { FilterSelect, type FilterSelectOption } from './FilterSelect';

export type ResultsLayoutMode = 'list' | 'grid' | 'table';

interface FilterBarProps {
  filters: SearchFilters;
  sort: SortOption;
  states: string[];
  statuses: string[];
  stateCounts: Record<string, number>;
  statusCounts: Record<string, number>;
  stateTotalCount: number;
  statusTotalCount: number;
  resultCount: number;
  totalCount: number;
  hasActiveQuery: boolean;
  hasActiveFilters: boolean;
  hasAnyActiveState: boolean;
  layoutMode: ResultsLayoutMode;
  onLayoutModeChange: (mode: ResultsLayoutMode) => void;
  onStateChange: (state: string) => void;
  onStatusChange: (status: string) => void;
  onSortChange: (sort: SortOption) => void;
  onExportCsv: () => void;
  onClearFilters: () => void;
  onClearAll: () => void;
}

const SORT_OPTIONS: FilterSelectOption[] = [
  { value: 'relevance', label: 'Sort: Relevance' },
  { value: 'capital_desc', label: 'Capital: High to Low' },
  { value: 'capital_asc', label: 'Capital: Low to High' },
  { value: 'incorporated_desc', label: 'Incorporated: Newest' },
  { value: 'incorporated_asc', label: 'Incorporated: Oldest' },
  { value: 'name_asc', label: 'Name: A to Z' },
];

function getStatusIcon(status: string) {
  switch (status) {
    case 'Active':
      return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />;
    case 'Amalgamated':
      return <GitMerge className="h-3.5 w-3.5 text-blue-700" />;
    case 'Under Liquidation':
      return <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />;
    case 'Strike Off':
      return <Ban className="h-3.5 w-3.5 text-rose-700" />;
    default:
      return undefined;
  }
}

export function FilterBar({
  filters,
  sort,
  states,
  statuses,
  stateCounts,
  statusCounts,
  stateTotalCount,
  statusTotalCount,
  resultCount,
  totalCount,
  hasActiveQuery,
  hasActiveFilters,
  hasAnyActiveState,
  layoutMode,
  onLayoutModeChange,
  onStateChange,
  onStatusChange,
  onSortChange,
  onExportCsv,
  onClearFilters,
  onClearAll,
}: FilterBarProps) {
  const [linkCopied, setLinkCopied] = useState(false);

  const resultNoun = resultCount === 1 ? 'company' : 'companies';
  const headingText =
    hasActiveQuery || hasActiveFilters
      ? `Showing ${resultCount.toLocaleString('en-IN')} matching ${resultNoun}`
      : `Showing ${totalCount.toLocaleString('en-IN')} ${resultNoun}`;

  const stateOptions: FilterSelectOption[] = [
    { value: 'ALL', label: 'All States', count: stateTotalCount },
    ...states.map((state) => ({
      value: state,
      label: state,
      count: stateCounts[state] ?? 0,
    })),
  ];

  const statusOptions: FilterSelectOption[] = [
    { value: 'ALL', label: 'All Statuses', count: statusTotalCount },
    ...statuses.map((status) => ({
      value: status,
      label: status,
      count: statusCounts[status] ?? 0,
      icon: getStatusIcon(status),
    })),
  ];

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored safely
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 tabular-nums">
            {headingText}
          </h2>

          {hasAnyActiveState && (
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-slate-300 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors cursor-pointer xl:hidden"
            >
              {linkCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  <span className="text-emerald-700">Link copied</span>
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy link</span>
                </>
              )}
            </button>
          )}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
            <FilterSelect
              label="Filter by registered state"
              value={filters.state}
              options={stateOptions}
              leadingIcon={<MapPin className="h-4 w-4" />}
              onChange={onStateChange}
            />

            <FilterSelect
              label="Filter by company status"
              value={filters.status}
              options={statusOptions}
              leadingIcon={<ShieldCheck className="h-4 w-4" />}
              onChange={onStatusChange}
            />

            <FilterSelect
              label="Sort results"
              value={sort}
              options={SORT_OPTIONS}
              leadingIcon={<ArrowUpDown className="h-4 w-4" />}
              align="right"
              onChange={(val) => onSortChange(val as SortOption)}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start">
            {/* View Switcher: List vs Grid vs Table (md+ viewports) */}
            <div
              role="group"
              aria-label="Results layout"
              className="hidden md:inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5"
            >
              <button
                type="button"
                onClick={() => onLayoutModeChange('list')}
                aria-pressed={layoutMode === 'list'}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  layoutMode === 'list'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutList className="h-3.5 w-3.5" aria-hidden="true" />
                <span>List</span>
              </button>
              <button
                type="button"
                onClick={() => onLayoutModeChange('grid')}
                aria-pressed={layoutMode === 'grid'}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  layoutMode === 'grid'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => onLayoutModeChange('table')}
                aria-pressed={layoutMode === 'table'}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  layoutMode === 'table'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Table</span>
              </button>
            </div>

            <button
              type="button"
              disabled={resultCount === 0}
              onClick={onExportCsv}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                resultCount > 0
                  ? 'border-slate-300 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50 cursor-pointer'
                  : 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Download className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Export CSV</span>
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <span>Clear filters</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {hasAnyActiveState && (
        <div
          className="flex flex-wrap items-center gap-2 text-xs text-slate-600"
          aria-live="polite"
        >
          <span className="text-slate-500">Active:</span>

          {filters.state !== 'ALL' && (
            <button
              type="button"
              onClick={() => onStateChange('ALL')}
              className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 font-medium text-blue-900 hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors cursor-pointer"
              aria-label={`Remove state filter ${filters.state}`}
            >
              <span>State: {filters.state}</span>
              <X className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
            </button>
          )}

          {filters.status !== 'ALL' && (
            <button
              type="button"
              onClick={() => onStatusChange('ALL')}
              className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 font-medium text-blue-900 hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors cursor-pointer"
              aria-label={`Remove status filter ${filters.status}`}
            >
              <span>Status: {filters.status}</span>
              <X className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
            </button>
          )}

          {sort !== 'relevance' && (
            <button
              type="button"
              onClick={() => onSortChange('relevance')}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors cursor-pointer"
              aria-label="Reset sort to relevance"
            >
              <span>
                {SORT_OPTIONS.find((opt) => opt.value === sort)?.label ?? sort}
              </span>
              <X className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={handleCopyShareLink}
            className="hidden xl:inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:border-slate-300 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors cursor-pointer"
          >
            {linkCopied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                <span className="text-emerald-700">Shareable link copied</span>
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Copy shareable link</span>
              </>
            )}
          </button>

          {(hasActiveQuery || hasActiveFilters || sort !== 'relevance') && (
            <button
              type="button"
              onClick={onClearAll}
              className="ml-1 text-xs font-medium text-blue-700 hover:text-blue-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded px-1 py-0.5 cursor-pointer"
            >
              Reset all
            </button>
          )}
        </div>
      )}
    </div>
  );
}
