import { useEffect, useRef, useState } from 'react';
import { Check, Copy, GitCompareArrows, X } from 'lucide-react';
import {
  formatIncorporationDate,
  formatOptionalText,
  formatPaidUpCapital,
} from '../lib/formatters';
import type { CompanyRecord } from '../types/company';
import { StatusBadge } from './StatusBadge';

interface CompanyDetailsProps {
  company: CompanyRecord | null;
  duplicateNameCount: number;
  isPinned?: boolean;
  pinLimitReached?: boolean;
  onTogglePin?: (company: CompanyRecord) => void;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function CompanyDetails({
  company,
  duplicateNameCount,
  isPinned = false,
  pinLimitReached = false,
  onTogglePin,
  onClose,
}: CompanyDetailsProps) {
  const [copied, setCopied] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const isOpen = Boolean(company);

  useEffect(() => {
    setCopied(false);
  }, [company?.id]);

  useEffect(() => {
    if (!isOpen) return;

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
  }, [isOpen]);

  if (!company) return null;

  const handleCopyNumber = async () => {
    if (!company.company_number) return;
    try {
      await navigator.clipboard.writeText(company.company_number);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored safely
    }
  };

  const pinDisabled = pinLimitReached && !isPinned;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="company-details-title"
    >
      {/* Backdrop */}
      <div
        className="animate-modal-backdrop fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Responsive Modal (Desktop) / Full-Screen Sheet (Mobile) */}
      <div
        ref={panelRef}
        className="animate-modal-panel relative z-10 flex h-dvh sm:h-auto sm:max-h-[90dvh] w-full flex-col overflow-hidden rounded-none sm:rounded-xl border-0 sm:border border-slate-200 bg-white shadow-xl sm:max-w-xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <div className="mb-2">
              <StatusBadge status={company.status} />
            </div>
            <h2
              id="company-details-title"
              className="font-display text-lg sm:text-xl font-semibold text-slate-900 leading-snug break-words"
            >
              {company.name}
            </h2>
            {duplicateNameCount > 1 && (
              <p className="mt-1 text-xs text-slate-500">
                Note: {duplicateNameCount} records in this directory share the same company name. Verify using the registration number below.
              </p>
            )}
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close company details"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Registration number block */}
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">
                  Company registration number
                </p>
                <p className="mt-1 font-mono text-sm sm:text-base font-medium text-slate-900 tabular-nums break-all">
                  {formatOptionalText(company.company_number)}
                </p>
              </div>

              {company.company_number && (
                <button
                  type="button"
                  onClick={handleCopyNumber}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                      <span>Copy number</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Core structured attributes */}
          <dl className="mt-5 divide-y divide-slate-100 border-t border-b border-slate-100 text-sm">
            {company.old_name && (
              <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                <dt className="text-slate-500 shrink-0">Previously known as</dt>
                <dd className="font-medium text-slate-900 sm:text-right break-words">
                  {company.old_name}
                </dd>
              </div>
            )}

            <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <dt className="text-slate-500 shrink-0">Registered state</dt>
              <dd className="font-medium text-slate-900 sm:text-right">
                {formatOptionalText(company.state)}
              </dd>
            </div>

            <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <dt className="text-slate-500 shrink-0">Incorporation date</dt>
              <dd className="font-medium text-slate-900 tabular-nums sm:text-right">
                {formatIncorporationDate(company.incorporated)}
              </dd>
            </div>

            <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <dt className="text-slate-500 shrink-0">Company status</dt>
              <dd className="font-medium text-slate-900 sm:text-right">
                {formatOptionalText(company.status)}
              </dd>
            </div>

            <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <dt className="text-slate-500 shrink-0">Paid-up capital (INR)</dt>
              <dd className="font-mono font-medium text-slate-900 tabular-nums sm:text-right">
                {formatPaidUpCapital(company.paid_up_capital_inr)}
              </dd>
            </div>
          </dl>

          <p className="mt-4 text-xs text-slate-500 leading-relaxed">
            Record #{company.rowIndex} from the sample company directory dataset. Values are displayed directly from the source file.
          </p>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/60 px-5 pt-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-3.5">
          {onTogglePin && (
            <button
              type="button"
              disabled={pinDisabled}
              onClick={() => onTogglePin(company)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isPinned
                  ? 'border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100 cursor-pointer'
                  : pinDisabled
                  ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50 cursor-pointer'
              }`}
            >
              {isPinned ? (
                <>
                  <Check className="h-4 w-4 text-blue-700" aria-hidden="true" />
                  <span>Pinned to compare</span>
                </>
              ) : (
                <>
                  <GitCompareArrows className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  <span>{pinDisabled ? 'Compare tray full (3/3)' : 'Pin to compare'}</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
