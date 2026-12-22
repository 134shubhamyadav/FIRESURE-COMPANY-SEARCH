import type { CompanyRecord, CompanySearchResult } from '../types/company';
import { SearchInput } from './SearchInput';

interface SearchHeroProps {
  query: string;
  suggestions: CompanySearchResult[];
  totalMatchingCount: number;
  totalCount: number;
  stateCount: number;
  oldNameCount: number;
  duplicateGroupCount: number;
  onQueryChange: (value: string) => void;
  onClearQuery: () => void;
  onCommitQuery: () => void;
  onKeyNavigation: (key: string) => void;
  onSelectSuggestion: (company: CompanyRecord) => void;
  onViewAllResults: () => void;
  onSelectExample: (exampleQuery: string) => void;
  onOpenShortcuts: () => void;
  disableGlobalFocusShortcut: boolean;
}

const SEARCH_EXAMPLES = [
  {
    label: 'Company',
    query: 'Manthan Logistics',
  },
  {
    label: 'Old name',
    query: 'Everline Foods',
  },
  {
    label: 'CIN',
    query: 'U26441RJ1988PLC100137',
  },
  {
    label: 'Typo',
    query: 'Chndika Textils',
  },
] as const;

export function SearchHero({
  query,
  suggestions,
  totalMatchingCount,
  totalCount,
  stateCount,
  oldNameCount,
  duplicateGroupCount,
  onQueryChange,
  onClearQuery,
  onCommitQuery,
  onKeyNavigation,
  onSelectSuggestion,
  onViewAllResults,
  onSelectExample,
  onOpenShortcuts,
  disableGlobalFocusShortcut,
}: SearchHeroProps) {
  return (
    <section
      id="search-top"
      className="relative border-b border-slate-200/80 bg-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:24px_24px] opacity-60 [mask-image:linear-gradient(to_bottom,white,transparent)]"
      />

      <div className="relative mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 sm:py-6 lg:px-10 lg:py-7">
        <div className="max-w-4xl">
          <p className="text-xs sm:text-[13px] font-medium text-blue-700">
            Corporate Registry Discovery · Client-Side Fuzzy &amp; Exact Index
          </p>
          <h1 className="mt-1.5 font-display text-[26px] sm:text-[34px] font-bold tracking-tight text-slate-900 leading-[1.15] text-balance">
            Find the right company.
          </h1>
          <p className="mt-1.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-2xl">
            Built for Chartered Accountants, legal teams, and compliance professionals. Search across registered names, former company names, and CIN identifiers with typo tolerance and zero record loss.
          </p>

          <div className="mt-4 sm:mt-5">
            <SearchInput
              value={query}
              suggestions={suggestions}
              totalMatchingCount={totalMatchingCount}
              onChange={onQueryChange}
              onClear={onClearQuery}
              onCommit={onCommitQuery}
              onKeyNavigation={onKeyNavigation}
              onSelectSuggestion={onSelectSuggestion}
              onViewAllResults={onViewAllResults}
              onOpenShortcuts={onOpenShortcuts}
              disableGlobalFocusShortcut={disableGlobalFocusShortcut}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <span className="font-medium text-slate-500 whitespace-nowrap mr-1">Try:</span>
            {SEARCH_EXAMPLES.map((example) => (
              <button
                key={example.query}
                type="button"
                onClick={() => onSelectExample(example.query)}
                title={`Try ${example.label}: ${example.query}`}
                className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-left text-xs text-slate-700 shadow-2xs hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
              >
                <span className="text-slate-500 shrink-0">{example.label}:</span>
                <span className="font-medium text-slate-900 truncate max-w-[200px] sm:max-w-none">{example.query}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Real validated dataset summary strip */}
        <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-200/80 pt-4 sm:grid-cols-4 sm:gap-6">
          <div>
            <dt className="text-xs font-medium text-slate-500">Registered records</dt>
            <dd className="mt-0.5 font-mono text-lg sm:text-xl font-semibold text-slate-900 tabular-nums">
              {totalCount.toLocaleString('en-IN')}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">States covered</dt>
            <dd className="mt-0.5 font-mono text-lg sm:text-xl font-semibold text-slate-900 tabular-nums">
              {stateCount}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Prior name records</dt>
            <dd className="mt-0.5 font-mono text-lg sm:text-xl font-semibold text-slate-900 tabular-nums">
              {oldNameCount}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Shared-name groups</dt>
            <dd className="mt-0.5 font-mono text-lg sm:text-xl font-semibold text-slate-900 tabular-nums">
              {duplicateGroupCount}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
