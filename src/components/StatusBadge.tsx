import { AlertTriangle, Ban, CheckCircle2, GitMerge, HelpCircle } from 'lucide-react';
import type { CompanyStatus } from '../types/company';

interface StatusBadgeProps {
  status: CompanyStatus;
}

const STATUS_STYLES: Record<
  string,
  {
    container: string;
    Icon: typeof CheckCircle2;
  }
> = {
  Active: {
    container: 'bg-emerald-50/80 text-emerald-800 border-emerald-200/80',
    Icon: CheckCircle2,
  },
  Amalgamated: {
    container: 'bg-blue-50/80 text-blue-800 border-blue-200/80',
    Icon: GitMerge,
  },
  'Under Liquidation': {
    container: 'bg-amber-50/80 text-amber-800 border-amber-200/80',
    Icon: AlertTriangle,
  },
  'Strike Off': {
    container: 'bg-rose-50/80 text-rose-800 border-rose-200/80',
    Icon: Ban,
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const normalized = status?.trim() || 'Unknown';
  const style = STATUS_STYLES[normalized] ?? {
    container: 'bg-slate-100 text-slate-700 border-slate-200',
    Icon: HelpCircle,
  };
  const { Icon } = style;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 ${style.container}`}
      aria-label={`Company status: ${normalized}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{normalized}</span>
    </span>
  );
}
