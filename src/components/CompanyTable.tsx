import { memo, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Check, Copy, GitCompareArrows } from 'lucide-react';
import {
  formatIncorporationDate,
  formatOptionalText,
  formatPaidUpCapital,
} from '../lib/formatters';
import { MATCH_REASON_LABELS } from '../lib/search';
import type { CompanyRecord, CompanySearchResult, SortOption } from '../types/company';
import { HighlightedText } from './HighlightedText';
import { StatusBadge } from './StatusBadge';

interface CompanyTableProps {
  results: CompanySearchResult[];
  duplicateNameCounts: Record<string, number>;
  searchQuery: string;
  activeIndex: number;
  sort: SortOption;
  isPinned: (companyId: string) => boolean;
  pinLimitReached: boolean;
  onSortChange: (sort: SortOption) => void;
  onTogglePin: (company: CompanyRecord) => void;
  onSelectCompany: (company: CompanyRecord) => void;
}

export const CompanyTable = memo(function CompanyTable({
  results,
  duplicateNameCounts,
  searchQuery,
  activeIndex,
  sort,
  isPinned,
  pinLimitReached,
  onSortChange,
  onTogglePin,
  onSelectCompany,
}: CompanyTableProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const activeRowRef = useRef<HTMLTableRowElement>(null);

  useEffect(() => {
    if (activeIndex >= 0 && activeRowRef.current) {
      activeRowRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [activeIndex]);

  const handleCopyNumber = async (company: CompanyRecord) => {
    if (!company.company_number) return;
    try {
      await navigator.clipboard.writeText(company.company_number);
      setCopiedId(company.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored safely
    }
  };

  const toggleDateSort = () => {
    if (sort === 'incorporated_desc') {
      onSortChange('incorporated_asc');
    } else if (sort === 'incorporated_asc') {
      onSortChange('relevance');
    } else {
      onSortChange('incorporated_desc');
    }
  };

  const toggleCapitalSort = () => {
    if (sort === 'capital_desc') {
      onSortChange('capital_asc');
    } else if (sort === 'capital_asc') {
      onSortChange('relevance');
    } else {
      onSortChange('capital_desc');
    }
  };

  const toggleNameSort = () => {
    onSortChange(sort === 'name_asc' ? 'relevance' : 'name_asc');
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table
          aria-label="Matching companies directory"
          className="w-full min-w-[920px] border-collapse text-left text-sm"
        >
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold text-slate-600">
              <th
                scope="col"
                aria-sort={sort === 'name_asc' ? 'ascending' : 'none'}
                className="px-4 py-3 whitespace-nowrap"
              >
                <button
                  type="button"
                  onClick={toggleNameSort}
                  className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded cursor-pointer"
                >
                  <span>Company</span>
                  {sort === 'name_asc' ? (
                    <ArrowUp className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                  ) : (
                    <ArrowUpDown className="h-3 w-3 text-slate-400" aria-hidden="true" />
                  )}
                </button>
              </th>
              <th scope="col" className="px-4 py-3 whitespace-nowrap">
                Registration No.
              </th>
              <th scope="col" className="px-4 py-3 whitespace-nowrap">
                State
              </th>
              <th
                scope="col"
                aria-sort={
                  sort === 'incorporated_desc'
                    ? 'descending'
                    : sort === 'incorporated_asc'
                    ? 'ascending'
                    : 'none'
                }
                className="px-4 py-3 whitespace-nowrap"
              >
                <button
                  type="button"
                  onClick={toggleDateSort}
                  className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded cursor-pointer"
                >
                  <span>Incorporated</span>
                  {sort === 'incorporated_desc' ? (
                    <ArrowDown className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                  ) : sort === 'incorporated_asc' ? (
                    <ArrowUp className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                  ) : (
                    <ArrowUpDown className="h-3 w-3 text-slate-400" aria-hidden="true" />
                  )}
                </button>
              </th>
              <th scope="col" className="px-4 py-3 whitespace-nowrap">
                Status
              </th>
              <th
                scope="col"
                aria-sort={
                  sort === 'capital_desc'
                    ? 'descending'
                    : sort === 'capital_asc'
                    ? 'ascending'
                    : 'none'
                }
                className="px-4 py-3 text-right whitespace-nowrap"
              >
                <button
                  type="button"
                  onClick={toggleCapitalSort}
                  className="inline-flex items-center justify-end gap-1 font-semibold text-slate-700 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded cursor-pointer"
                >
                  <span>Paid-up Capital</span>
                  {sort === 'capital_desc' ? (
                    <ArrowDown className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                  ) : sort === 'capital_asc' ? (
                    <ArrowUp className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                  ) : (
                    <ArrowUpDown className="h-3 w-3 text-slate-400" aria-hidden="true" />
                  )}
                </button>
              </th>
              <th scope="col" className="px-4 py-3 text-right whitespace-nowrap">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 bg-white">
            {results.map((item, idx) => {
              const { company, matchReason } = item;
              const dupCount = duplicateNameCounts[company.name] ?? 1;
              const pinned = isPinned(company.id);
              const pinDisabled = pinLimitReached && !pinned;
              const isActive = idx === activeIndex;

              return (
                <tr
                  key={company.id}
                  ref={isActive ? activeRowRef : undefined}
                  className={`result-row-optimize transition-colors ${
                    isActive
                      ? 'bg-blue-50/80'
                      : pinned
                      ? 'bg-blue-50/35 hover:bg-blue-50/60'
                      : 'hover:bg-slate-50/80'
                  }`}
                >
                  <td className="px-4 py-3 align-top max-w-[320px]">
                    <button
                      type="button"
                      onClick={() => onSelectCompany(company)}
                      className="text-left font-display text-sm font-semibold text-slate-900 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded leading-snug break-words cursor-pointer"
                    >
                      <HighlightedText text={company.name} query={searchQuery} />
                    </button>

                    {(company.old_name || dupCount > 1 || matchReason) && (
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                        {company.old_name && (
                          <span className="truncate max-w-[280px]">
                            <span className="text-slate-400">Prev: </span>
                            <HighlightedText text={company.old_name} query={searchQuery} />
                          </span>
                        )}
                        {dupCount > 1 && (
                          <span className="text-slate-500">
                            {dupCount}× same name
                          </span>
                        )}
                        {matchReason && (
                          <span className="text-slate-400">
                            {MATCH_REASON_LABELS[matchReason]}
                          </span>
                        )}
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-3 align-top whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-medium text-slate-800 tabular-nums">
                        {company.company_number ? (
                          <HighlightedText
                            text={company.company_number}
                            query={searchQuery}
                          />
                        ) : (
                          formatOptionalText(company.company_number)
                        )}
                      </span>
                      {company.company_number && (
                        <button
                          type="button"
                          onClick={() => handleCopyNumber(company)}
                          aria-label={`Copy ${company.company_number}`}
                          className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors cursor-pointer"
                        >
                          {copiedId === company.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-3 align-top text-xs sm:text-sm text-slate-700 whitespace-nowrap">
                    {formatOptionalText(company.state)}
                  </td>

                  <td className="px-4 py-3 align-top text-xs sm:text-sm text-slate-700 tabular-nums whitespace-nowrap">
                    {formatIncorporationDate(company.incorporated)}
                  </td>

                  <td className="px-4 py-3 align-top whitespace-nowrap">
                    <StatusBadge status={company.status} />
                  </td>

                  <td className="px-4 py-3 align-top text-right font-mono text-xs sm:text-sm font-medium text-slate-900 tabular-nums whitespace-nowrap">
                    {formatPaidUpCapital(company.paid_up_capital_inr)}
                  </td>

                  <td className="px-4 py-3 align-top text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        disabled={pinDisabled}
                        onClick={() => onTogglePin(company)}
                        aria-pressed={pinned}
                        title={
                          pinDisabled
                            ? 'Maximum 3 companies can be compared at once'
                            : pinned
                            ? 'Remove from comparison'
                            : 'Pin to compare'
                        }
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          pinned
                            ? 'bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100 cursor-pointer'
                            : pinDisabled
                            ? 'text-slate-300 cursor-not-allowed'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer'
                        }`}
                      >
                        {pinned ? (
                          <>
                            <Check className="h-3 w-3 text-blue-700" aria-hidden="true" />
                            <span>Pinned</span>
                          </>
                        ) : (
                          <>
                            <GitCompareArrows className="h-3 w-3" aria-hidden="true" />
                            <span>Pin</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectCompany(company)}
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-blue-700 hover:border-blue-300 hover:bg-blue-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors cursor-pointer"
                      >
                        Details
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
});
