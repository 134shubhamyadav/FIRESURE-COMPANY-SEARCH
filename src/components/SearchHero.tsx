import { useEffect, useRef } from 'react';
import type { CompanyRecord, CompanySearchResult } from '../types/company';
import { LiveWaveBackground } from './LiveWaveBackground';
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
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof window === 'undefined') return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (prefersReducedMotion || !isFinePointer) return;

    let rafId = 0;

    const handlePointerMove = (event: PointerEvent) => {
      if (rafId) window.cancelAnimationFrame(rafId);
      const rect = el.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
      const ny = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;

      rafId = window.requestAnimationFrame(() => {
        el.style.setProperty('--parallax-x', `${(nx * -26).toFixed(1)}px`);
        el.style.setProperty('--parallax-y', `${(ny * -18).toFixed(1)}px`);
      });
    };

    const handlePointerLeave = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        el.style.setProperty('--parallax-x', '0px');
        el.style.setProperty('--parallax-y', '0px');
      });
    };

    el.addEventListener('pointermove', handlePointerMove, { passive: true });
    el.addEventListener('pointerleave', handlePointerLeave);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      el.removeEventListener('pointermove', handlePointerMove);
      el.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="search-top"
      className="relative z-20 border-b border-slate-200/80 bg-white"
    >
      <LiveWaveBackground variant="hero" />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 sm:py-6 lg:px-10 lg:py-7">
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
