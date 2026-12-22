import { Download, GitCompareArrows, X } from 'lucide-react';
import { downloadCompaniesCsv } from '../lib/csvExport';
import type { CompanyRecord } from '../types/company';

interface CompareTrayProps {
  pinnedCompanies: CompanyRecord[];
  onUnpin: (companyId: string) => void;
  onClearAll: () => void;
  onOpenCompare: () => void;
}

export function CompareTray({
  pinnedCompanies,
  onUnpin,
  onClearAll,
  onOpenCompare,
}: CompareTrayProps) {
  if (pinnedCompanies.length === 0) return null;

  const canCompare = pinnedCompanies.length >= 2;

  return (
    <div
      role="region"
      aria-label="Company comparison tray"
      className="animate-modal-panel fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-xs shadow-[0_-4px_20px_-6px_rgba(15,23,42,0.12)]"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-1.5 px-4 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:gap-2.5 sm:px-6 sm:pt-3 sm:pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:px-10">
        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 whitespace-nowrap shrink-0 tabular-nums">
            <GitCompareArrows className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-700" aria-hidden="true" />
            <span>Compare ({pinnedCompanies.length}/3)</span>
          </span>

          <div className="flex items-center gap-1.5 min-w-0">
            {pinnedCompanies.map((company) => (
              <span
                key={company.id}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 sm:py-1 text-xs text-slate-800 max-w-[145px] sm:max-w-[220px]"
              >
                <span className="truncate font-medium">{company.name}</span>
                <button
                  type="button"
                  onClick={() => onUnpin(company.id)}
                  aria-label={`Remove ${company.name} from comparison`}
                  className="text-slate-400 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded cursor-pointer shrink-0"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClearAll}
            className="rounded-lg px-2.5 py-1.5 sm:py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            Clear
          </button>

          <button
            type="button"
            onClick={() =>
              downloadCompaniesCsv(pinnedCompanies, 'filesure-pinned-companies.csv')
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs font-medium text-slate-800 hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            disabled={!canCompare}
            onClick={onOpenCompare}
            className={`rounded-lg px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              canCompare
                ? 'bg-blue-700 text-white hover:bg-blue-800 cursor-pointer'
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            {canCompare ? 'Compare side-by-side' : 'Select 1 more'}
          </button>
        </div>
      </div>
    </div>
  );
}
