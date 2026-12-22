import { useEffect, useId, useRef, useState } from 'react';
import { ArrowDownRight, Keyboard, Search, X } from 'lucide-react';
import { formatOptionalText } from '../lib/formatters';
import { MATCH_REASON_LABELS } from '../lib/search';
import type { CompanyRecord, CompanySearchResult } from '../types/company';
import { HighlightedText } from './HighlightedText';
import { StatusBadge } from './StatusBadge';

interface SearchInputProps {
  value: string;
  suggestions?: CompanySearchResult[];
  totalMatchingCount?: number;
  onChange: (value: string) => void;
  onClear: () => void;
  onCommit: () => void;
  onKeyNavigation: (key: string) => void;
  onSelectSuggestion?: (company: CompanyRecord) => void;
  onViewAllResults?: () => void;
  onOpenShortcuts?: () => void;
  disableGlobalFocusShortcut?: boolean;
}

export function SearchInput({
  value,
  suggestions = [],
  totalMatchingCount = 0,
  onChange,
  onClear,
  onCommit,
  onKeyNavigation,
  onSelectSuggestion,
  onViewAllResults,
  onOpenShortcuts,
  disableGlobalFocusShortcut = false,
}: SearchInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const listboxId = useId();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(-1);

  const showSuggestions = isDropdownOpen && value.trim().length >= 2;

  useEffect(() => {
    function handleGlobalKeyDown(event: KeyboardEvent) {
      if (disableGlobalFocusShortcut) return;
      if (
        event.key === '/' &&
        document.activeElement !== inputRef.current &&
        !(document.activeElement instanceof HTMLInputElement) &&
        !(document.activeElement instanceof HTMLTextAreaElement) &&
        !(document.activeElement instanceof HTMLSelectElement) &&
        !(document.activeElement instanceof HTMLElement && document.activeElement.isContentEditable)
      ) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [disableGlobalFocusShortcut]);

  useEffect(() => {
    if (!showSuggestions) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
        setHighlightedIdx(-1);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showSuggestions]);

  useEffect(() => {
    if (highlightedIdx >= 0 && optionRefs.current[highlightedIdx]) {
      optionRefs.current[highlightedIdx]?.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightedIdx]);

  const handleSelectSuggestion = (company: CompanyRecord) => {
    setIsDropdownOpen(false);
    setHighlightedIdx(-1);
    onCommit();
    onSelectSuggestion?.(company);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (showSuggestions && suggestions.length > 0) {
        setHighlightedIdx((prev) =>
          prev + 1 < suggestions.length ? prev + 1 : 0
        );
      } else {
        onKeyNavigation('ArrowDown');
      }
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (showSuggestions && suggestions.length > 0) {
        setHighlightedIdx((prev) =>
          prev > 0 ? prev - 1 : suggestions.length - 1
        );
      } else {
        onKeyNavigation('ArrowUp');
      }
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      if (
        showSuggestions &&
        highlightedIdx >= 0 &&
        highlightedIdx < suggestions.length
      ) {
        handleSelectSuggestion(suggestions[highlightedIdx].company);
        return;
      }
      setIsDropdownOpen(false);
      setHighlightedIdx(-1);
      onCommit();
      onKeyNavigation('Enter');
      return;
    }

    if (event.key === 'Escape') {
      if (showSuggestions) {
        event.preventDefault();
        setIsDropdownOpen(false);
        setHighlightedIdx(-1);
        return;
      }
      if (value) {
        event.preventDefault();
        onClear();
      }
      return;
    }

    if (event.key === 'Tab') {
      setIsDropdownOpen(false);
      setHighlightedIdx(-1);
    }
  };

  const activeDescendantId =
    showSuggestions && highlightedIdx >= 0 && highlightedIdx < suggestions.length
      ? `${listboxId}-opt-${highlightedIdx}`
      : undefined;

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor="company-search-input" className="sr-only">
        Search company name, previous name or company number
      </label>
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-4 h-5 w-5 text-slate-400"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id="company-search-input"
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showSuggestions}
          aria-controls={showSuggestions ? listboxId : undefined}
          aria-activedescendant={activeDescendantId}
          value={value}
          onChange={(e) => {
            const nextVal = e.target.value;
            onChange(nextVal);
            setIsDropdownOpen(nextVal.trim().length >= 2);
            setHighlightedIdx(-1);
          }}
          onClick={() => {
            if (value.trim().length >= 2) {
              setIsDropdownOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search company name, previous name or company number..."
          autoComplete="off"
          spellCheck={false}
          aria-describedby="search-input-guidance"
          className="w-full rounded-xl border border-slate-300 bg-white py-3.5 pl-12 pr-20 text-[15px] sm:text-base text-slate-900 placeholder:text-slate-400 shadow-xs transition-colors focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/15"
        />
        <div className="absolute right-2.5 flex items-center gap-1.5">
          {value ? (
            <button
              type="button"
              onClick={() => {
                setIsDropdownOpen(false);
                setHighlightedIdx(-1);
                onClear();
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.focus()}
              title="Press / to focus search"
              aria-label="Focus search bar (shortcut /)"
              className="hidden sm:inline-flex h-7 items-center rounded-md border border-slate-200 bg-slate-50 px-2 font-mono text-xs text-slate-500 hover:border-slate-300 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
            >
              /
            </button>
          )}
        </div>
      </div>

      {/* Autocomplete Suggestions Popover */}
      {showSuggestions && (
        <div className="animate-dropdown absolute left-0 right-0 z-40 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          {suggestions.length > 0 ? (
            <>
              <div
                id={listboxId}
                role="listbox"
                aria-label="Quick matching companies"
                className="max-h-[min(22rem,55dvh)] divide-y divide-slate-100 overflow-y-auto"
              >
                {suggestions.map((item, idx) => {
                  const isHighlighted = idx === highlightedIdx;
                  const { company, matchReason } = item;
                  return (
                    <button
                      key={company.id}
                      ref={(el) => {
                        optionRefs.current[idx] = el;
                      }}
                      id={`${listboxId}-opt-${idx}`}
                      type="button"
                      role="option"
                      aria-selected={isHighlighted}
                      onMouseEnter={() => setHighlightedIdx(idx)}
                      onMouseDown={(e) => {
                        // Keep input from blurring before click fires
                        e.preventDefault();
                      }}
                      onClick={() => handleSelectSuggestion(company)}
                      className={`flex w-full flex-col gap-1 px-4 py-3 text-left transition-colors cursor-pointer focus:outline-none ${
                        isHighlighted ? 'bg-blue-50/80' : 'bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-display text-sm font-semibold text-slate-900 leading-snug break-words">
                          <HighlightedText text={company.name} query={value} />
                        </span>
                        <StatusBadge status={company.status} />
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                        <span className="font-mono font-medium text-slate-700 tabular-nums">
                          <HighlightedText
                            text={formatOptionalText(company.company_number)}
                            query={value}
                          />
                        </span>
                        {company.state && (
                          <>
                            <span className="text-slate-300" aria-hidden="true">
                              ·
                            </span>
                            <span>{company.state}</span>
                          </>
                        )}
                        {matchReason && (
                          <>
                            <span className="text-slate-300" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-slate-500">
                              {MATCH_REASON_LABELS[matchReason]}
                            </span>
                          </>
                        )}
                      </div>

                      {company.old_name && (
                        <p className="text-xs text-slate-500 truncate">
                          <span className="text-slate-400">Previously known as: </span>
                          <span className="font-medium text-slate-600">
                            <HighlightedText text={company.old_name} query={value} />
                          </span>
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>

              {onViewAllResults && totalMatchingCount > suggestions.length && (
                <div className="border-t border-slate-200 bg-slate-50/80 px-4 py-2">
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setIsDropdownOpen(false);
                      setHighlightedIdx(-1);
                      onCommit();
                      onViewAllResults();
                    }}
                    className="inline-flex w-full items-center justify-between gap-2 text-xs font-medium text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded py-1 cursor-pointer"
                  >
                    <span>
                      View all {totalMatchingCount.toLocaleString('en-IN')} matching companies in directory
                    </span>
                    <ArrowDownRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="px-4 py-3.5 text-xs sm:text-sm text-slate-600">
              No quick matches found for this query under the current filters. Press{' '}
              <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-700">
                Enter
              </kbd>{' '}
              or clear filters to view full directory guidance.
            </div>
          )}
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <p id="search-input-guidance" className="text-xs text-slate-500">
          Handles partial names, common typos, corporate suffixes (Pvt Ltd / Private Limited), previous names, and registration numbers.
        </p>
        {onOpenShortcuts && (
          <button
            type="button"
            onClick={onOpenShortcuts}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded px-1 py-0.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Shortcuts</span>
            <kbd className="inline-flex h-5 min-w-[20px] items-center justify-center rounded border border-slate-200 bg-slate-50 px-1 font-mono text-[11px] text-slate-600">
              ?
            </kbd>
          </button>
        )}
      </div>
    </div>
  );
}
