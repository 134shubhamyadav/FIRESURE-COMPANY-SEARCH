import type { CompanyRecord } from '../types/company';

function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCompanyCsv(records: CompanyRecord[]): string {
  const headers = [
    'company_number',
    'name',
    'old_name',
    'state',
    'incorporated',
    'status',
    'paid_up_capital_inr',
  ];

  const rows = records.map((record) =>
    [
      escapeCsvCell(record.company_number),
      escapeCsvCell(record.name),
      escapeCsvCell(record.old_name),
      escapeCsvCell(record.state),
      escapeCsvCell(record.incorporated),
      escapeCsvCell(record.status),
      escapeCsvCell(record.paid_up_capital_inr),
    ].join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}

export function downloadCompaniesCsv(records: CompanyRecord[], filename: string): void {
  if (records.length === 0) return;
  const csvContent = buildCompanyCsv(records);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
