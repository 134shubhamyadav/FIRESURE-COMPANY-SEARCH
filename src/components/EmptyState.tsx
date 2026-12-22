import { AlertCircle, SearchX } from 'lucide-react';

interface EmptyStateProps {
  mode: 'no-results' | 'filtered-empty' | 'error';
  query?: string;
  hasActiveFilters?: boolean;
  errorMessage?: string | null;
  onClearSearch?: () => void;
  onClearFilters?: () => void;
  onClearAll?: () => void;
}

export function EmptyState({
  mode,
  query = '',
  hasActiveFilters = false,
  errorMessage,
  onClearSearch,
  onClearFilters,
  onClearAll,
}: EmptyStateProps) {
  if (mode === 'error') {
    return (
      <div className="rounded-xl border border-rose-200 bg-white p-6 sm:p-8 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
          <AlertCircle className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="mt-4 font-display text-lg font-semibold text-slate-900">
          Unable to load company records
        </h3>
        <p className="mt-1.5 text-sm text-slate-600">
          {errorMessage || 'An unexpected error occurred while parsing the company dataset.'}
        </p>
      </div>
    );
  }

  if (mode === 'filtered-empty') {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-10 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
          <SearchX className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="mt-4 font-display text-lg font-semibold text-slate-900">
          No companies match these filters.
        </h3>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
          Try broadening the selected state or status filter to view matching companies.
        </p>
        {onClearFilters && (
          <div className="mt-5">
            <button
              type="button"
              onClick={onClearFilters}
              className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    );
  }

  const trimmedQuery = query.trim();
  const displayQuery =
    trimmedQuery.length > 80 ? `${trimmedQuery.slice(0, 80)}...` : trimmedQuery;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-10">
      <div className="mx-auto max-w-lg text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
          <SearchX className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="mt-4 font-display text-lg font-semibold text-slate-900">
          No companies found
        </h3>
        <p className="mt-1.5 text-sm text-slate-600 break-words">
          We couldn&apos;t find a company matching{' '}
          {displayQuery ? (
            <span className="font-medium text-slate-900 break-all">
              &ldquo;{displayQuery}&rdquo;
            </span>
          ) : (
            'your search'
          )}
          .
        </p>

        <ul className="mt-5 inline-block text-left text-xs sm:text-sm text-slate-600 space-y-1.5">
          <li>· Check the spelling of the company name.</li>
          <li>· Try a shorter company name or a single keyword.</li>
          <li>· Search using the previous company name.</li>
          <li>· Try entering the company registration number.</li>
          {hasActiveFilters && <li>· Remove one or more active filters.</li>}
        </ul>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {onClearSearch && (
            <button
              type="button"
              onClick={onClearSearch}
              className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors cursor-pointer"
            >
              Clear search
            </button>
          )}
          {hasActiveFilters && onClearAll && (
            <button
              type="button"
              onClick={onClearAll}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors cursor-pointer"
            >
              Clear search &amp; filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
