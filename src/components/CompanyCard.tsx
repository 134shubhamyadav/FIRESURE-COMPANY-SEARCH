import { memo, useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Copy, GitCompareArrows } from 'lucide-react';
import {
  formatIncorporationDate,
  formatOptionalText,
  formatPaidUpCapital,
} from '../lib/formatters';
import { MATCH_REASON_LABELS } from '../lib/search';
import type { CompanyRecord, MatchReason } from '../types/company';
import { HighlightedText } from './HighlightedText';
import { StatusBadge } from './StatusBadge';

interface CompanyCardProps {
  company: CompanyRecord;
  matchReason: MatchReason | null;
  duplicateNameCount: number;
  searchQuery?: string;
  isKeyboardActive?: boolean;
  isPinned?: boolean;
  pinLimitReached?: boolean;
  layoutMode?: 'list' | 'grid';
  onTogglePin?: (company: CompanyRecord) => void;
  onSelect: (company: CompanyRecord) => void;
}

export const CompanyCard = memo(function CompanyCard({
  company,
  matchReason,
  duplicateNameCount,
  searchQuery = '',
  isKeyboardActive = false,
  isPinned = false,
  pinLimitReached = false,
  layoutMode = 'list',
  onTogglePin,
  onSelect,
}: CompanyCardProps) {
  const [copied, setCopied] = useState(false);
  const cardRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (isKeyboardActive && cardRef.current) {
      cardRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [isKeyboardActive]);

  const handleCopyNumber = async (event: React.MouseEvent) => {
    event.stopPropagation();
    if (!company.company_number) return;
    try {
      await navigator.clipboard.writeText(company.company_number);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored safely if clipboard permission is unavailable
    }
  };

  const handleTogglePin = (event: React.MouseEvent) => {
    event.stopPropagation();
    onTogglePin?.(company);
  };

  const fieldsGridClass =
    layoutMode === 'grid'
      ? 'mt-4 grid grid-cols-1 gap-2 border-t border-slate-100 pt-3.5 sm:grid-cols-2'
      : 'mt-4 grid grid-cols-1 gap-2 border-t border-slate-100 pt-3.5 sm:grid-cols-3 sm:gap-2.5';

  const pinDisabled = pinLimitReached && !isPinned;

  return (
    <article
      ref={cardRef}
      className={`result-card-optimize animate-card-enter group relative flex h-full flex-col justify-between rounded-xl border bg-white p-4 sm:p-5 transition-[border-color,box-shadow,transform] duration-150 ${
        isKeyboardActive
          ? 'border-blue-600 ring-2 ring-blue-600/15 shadow-sm'
          : isPinned
          ? 'border-blue-300 shadow-xs'
          : 'border-slate-200/90 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-sm'
      }`}
    >
      <div>
        {/* Top section: Company name, status indicator, and registration number */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-base sm:text-[17px] font-semibold text-slate-900 leading-snug break-words group-hover:text-blue-700 transition-colors duration-150">
              <button
                type="button"
                onClick={() => onSelect(company)}
                aria-label={`View details for ${company.name}, registration number ${company.company_number}`}
                className="text-left focus:outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-blue-600 focus-visible:after:ring-offset-1 cursor-pointer"
              >
                <HighlightedText text={company.name} query={searchQuery} />
              </button>
            </h3>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
              <span className="font-mono text-[13px] font-medium text-slate-700 tabular-nums break-all">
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
                  onClick={handleCopyNumber}
                  aria-label={`Copy company number ${company.company_number}`}
                  className="relative z-10 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              )}

              {duplicateNameCount > 1 && (
                <>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-slate-500">
                    {duplicateNameCount} records share this name
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="self-start shrink-0">
            <StatusBadge status={company.status} />
          </div>
        </div>

        {/* Previous name, only when available */}
        {company.old_name && (
          <p className="mt-2.5 text-xs sm:text-[13px] text-slate-500 break-words">
            <span className="text-slate-400">Previously known as: </span>
            <span className="font-medium text-slate-600">
              <HighlightedText text={company.old_name} query={searchQuery} />
            </span>
          </p>
        )}

        {/* Middle section: Structured data fields grid */}
        <dl className={fieldsGridClass}>
          <div className="min-w-0 rounded-lg bg-slate-50/75 px-3 py-2 transition-colors duration-150 group-hover:bg-slate-100/70">
            <dt className="text-[11px] font-medium text-slate-500">Registered state</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-800 truncate">
              {formatOptionalText(company.state)}
            </dd>
          </div>

          <div className="min-w-0 rounded-lg bg-slate-50/75 px-3 py-2 transition-colors duration-150 group-hover:bg-slate-100/70">
            <dt className="text-[11px] font-medium text-slate-500">Incorporated</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-800 tabular-nums whitespace-nowrap">
              {formatIncorporationDate(company.incorporated)}
            </dd>
          </div>

          <div
            className={`min-w-0 rounded-lg bg-slate-50/75 px-3 py-2 transition-colors duration-150 group-hover:bg-slate-100/70 ${
              layoutMode === 'grid' ? 'sm:col-span-2 flex items-center justify-between gap-3' : ''
            }`}
          >
            <dt className="text-[11px] font-medium text-slate-500">Paid-up capital</dt>
            <dd
              className={`font-mono text-sm font-medium text-slate-900 tabular-nums whitespace-nowrap ${
                layoutMode === 'grid' ? '' : 'mt-0.5'
              }`}
            >
              {formatPaidUpCapital(company.paid_up_capital_inr)}
            </dd>
          </div>
        </dl>
      </div>

      {/* Bottom section: Match indicator + Compare pin + View details */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-slate-100 pt-3 text-xs">
        <div className="min-w-0">
          {matchReason ? (
            <span className="text-slate-500">
              {MATCH_REASON_LABELS[matchReason]}
            </span>
          ) : (
            <span className="text-slate-400">Directory record</span>
          )}
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 ml-auto">
          {onTogglePin && (
            <button
              type="button"
              disabled={pinDisabled}
              onClick={handleTogglePin}
              title={
                pinDisabled
                  ? 'Maximum 3 companies can be compared at once'
                  : isPinned
                  ? 'Remove from comparison'
                  : 'Pin to compare side-by-side'
              }
              aria-pressed={isPinned}
              className={`relative z-10 inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isPinned
                  ? 'bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100 cursor-pointer'
                  : pinDisabled
                  ? 'text-slate-300 cursor-not-allowed'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer'
              }`}
            >
              {isPinned ? (
                <>
                  <Check className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                  <span>Pinned</span>
                </>
              ) : (
                <>
                  <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Compare</span>
                </>
              )}
            </button>
          )}

          <span
            aria-hidden="true"
            className="inline-flex items-center gap-1 font-medium text-blue-700 group-hover:text-blue-800 whitespace-nowrap shrink-0"
          >
            <span>View details</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
});
