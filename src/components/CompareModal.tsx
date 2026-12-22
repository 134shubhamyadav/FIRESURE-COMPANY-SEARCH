import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, GitCompareArrows, X } from 'lucide-react';
import { downloadCompaniesCsv } from '../lib/csvExport';
import {
  formatIncorporationDate,
  formatOptionalText,
  formatPaidUpCapital,
} from '../lib/formatters';
import type { CompanyRecord } from '../types/company';
import { StatusBadge } from './StatusBadge';

interface CompareModalProps {
  isOpen: boolean;
  companies: CompanyRecord[];
  onUnpin: (companyId: string) => void;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function CompareModal({
  isOpen,
  companies,
  onUnpin,
  onClose,
}: CompareModalProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (isOpen && companies.length < 2) {
      onCloseRef.current();
    }
  }, [isOpen, companies.length]);

  useEffect(() => {
    if (!isOpen || companies.length < 2) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      if (previouslyFocused && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
    // Only manage open/close lifecycle so unpinning inside the modal does not steal focus
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen || companies.length < 2) return null;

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

  const maxCapital = companies.reduce((max, c) => {
    if (c.paid_up_capital_inr === null) return max;
    return c.paid_up_capital_inr > max ? c.paid_up_capital_inr : max;
  }, -1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
    >
      <div
        className="animate-modal-backdrop fixed inset-0 bg-slate-900/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={panelRef}
        className="animate-modal-panel relative z-10 flex h-dvh sm:h-auto sm:max-h-[90dvh] w-full flex-col overflow-hidden rounded-none sm:rounded-xl border-0 sm:border border-slate-200 bg-white shadow-xl sm:max-w-4xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <GitCompareArrows className="h-5 w-5 text-blue-700 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2
                id="compare-modal-title"
                className="font-display text-base sm:text-lg font-semibold text-slate-900 truncate"
              >
                Side-by-Side Company Comparison ({companies.length})
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                downloadCompaniesCsv(companies, 'filesure-comparison.csv')
              }
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Export CSV</span>
            </button>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close comparison modal"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="flex-1 overflow-auto px-4 py-4 sm:px-6 sm:py-5">
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80">
                  <th className="w-40 px-4 py-3 text-xs font-semibold text-slate-500 align-top">
                    Attribute
                  </th>
                  {companies.map((company) => (
                    <th
                      key={company.id}
                      className="px-4 py-3 align-top border-l border-slate-200"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-display text-sm font-semibold text-slate-900 leading-snug break-words">
                          {company.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUnpin(company.id)}
                          aria-label={`Remove ${company.name} from comparison`}
                          className="rounded p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 shrink-0 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 bg-white">
                <tr>
                  <td className="px-4 py-3 text-xs font-medium text-slate-500 align-top">
                    Company number
                  </td>
                  {companies.map((company) => (
                    <td
                      key={company.id}
                      className="px-4 py-3 border-l border-slate-100 align-top"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-medium text-slate-900 tabular-nums break-all">
                          {formatOptionalText(company.company_number)}
                        </span>
                        {company.company_number && (
                          <button
                            type="button"
                            onClick={() => handleCopyNumber(company)}
                            aria-label={`Copy ${company.company_number}`}
                            className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
                          >
                            {copiedId === company.id ? (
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
                      </div>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="px-4 py-3 text-xs font-medium text-slate-500 align-top">
                    Company status
                  </td>
                  {companies.map((company) => (
                    <td
                      key={company.id}
                      className="px-4 py-3 border-l border-slate-100 align-top"
                    >
                      <StatusBadge status={company.status} />
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="px-4 py-3 text-xs font-medium text-slate-500 align-top">
                    Previously known as
                  </td>
                  {companies.map((company) => (
                    <td
                      key={company.id}
                      className="px-4 py-3 border-l border-slate-100 text-xs sm:text-sm text-slate-700 align-top break-words"
                    >
                      {company.old_name ? (
                        company.old_name
                      ) : (
                        <span className="text-slate-400">Not recorded</span>
                      )}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="px-4 py-3 text-xs font-medium text-slate-500 align-top">
                    Registered state
                  </td>
                  {companies.map((company) => (
                    <td
                      key={company.id}
                      className="px-4 py-3 border-l border-slate-100 font-medium text-slate-800 align-top"
                    >
                      {formatOptionalText(company.state)}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="px-4 py-3 text-xs font-medium text-slate-500 align-top">
                    Incorporation date
                  </td>
                  {companies.map((company) => (
                    <td
                      key={company.id}
                      className="px-4 py-3 border-l border-slate-100 font-medium text-slate-800 tabular-nums align-top whitespace-nowrap"
                    >
                      {formatIncorporationDate(company.incorporated)}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="px-4 py-3 text-xs font-medium text-slate-500 align-top">
                    Paid-up capital
                  </td>
                  {companies.map((company) => {
                    const isHighest =
                      maxCapital > 0 && company.paid_up_capital_inr === maxCapital;
                    return (
                      <td
                        key={company.id}
                        className="px-4 py-3 border-l border-slate-100 align-top whitespace-nowrap"
                      >
                        <div className="font-mono font-medium text-slate-900 tabular-nums">
                          {formatPaidUpCapital(company.paid_up_capital_inr)}
                        </div>
                        {isHighest && (
                          <div className="mt-0.5 text-[11px] font-medium text-blue-700">
                            Highest capital in selection
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/60 px-5 pt-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-3.5">
          <button
            type="button"
            onClick={() =>
              downloadCompaniesCsv(companies, 'filesure-comparison.csv')
            }
            className="sm:hidden inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
