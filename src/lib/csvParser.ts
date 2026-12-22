import Papa from 'papaparse';
import type { CompanyRecord, DatasetMetadata } from '../types/company';

interface RawCsvRow {
  company_number?: string;
  name?: string;
  old_name?: string;
  state?: string;
  incorporated?: string;
  status?: string;
  paid_up_capital_inr?: string;
}

interface ParsedCompanyDataset {
  records: CompanyRecord[];
  metadata: DatasetMetadata;
}

/**
 * Parses raw CSV text into validated CompanyRecord entries without deduplication
 * or mutating company_number strings.
 */
export function parseCompanyCsv(csvText: string): ParsedCompanyDataset {
  if (!csvText || !csvText.trim()) {
    throw new Error('Company dataset CSV is empty or unavailable.');
  }

  const parsed = Papa.parse<RawCsvRow>(csvText, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (header) => header.trim(),
  });

  if (parsed.errors.length > 0 && parsed.data.length === 0) {
    throw new Error(`Failed to parse company CSV: ${parsed.errors[0].message}`);
  }

  const records: CompanyRecord[] = [];
  const stateCounts: Record<string, number> = {};
  const statusCounts: Record<string, number> = {};
  const nameCounts: Record<string, number> = {};
  let recordsWithOldName = 0;

  parsed.data.forEach((row, index) => {
    const companyNumber = typeof row.company_number === 'string' ? row.company_number.trim() : '';
    const name = typeof row.name === 'string' ? row.name.trim() : '';
    const oldName = typeof row.old_name === 'string' ? row.old_name.trim() : '';
    const state = typeof row.state === 'string' ? row.state.trim() : '';
    const incorporated = typeof row.incorporated === 'string' ? row.incorporated.trim() : '';
    const status = typeof row.status === 'string' ? row.status.trim() : '';
    const rawCapital = typeof row.paid_up_capital_inr === 'string' ? row.paid_up_capital_inr.trim() : '';

    if (!companyNumber && !name) {
      return;
    }

    let paidUpCapital: number | null = null;
    if (rawCapital !== '') {
      const parsedNum = Number(rawCapital);
      if (Number.isFinite(parsedNum) && parsedNum >= 0) {
        paidUpCapital = parsedNum;
      }
    }

    if (state) stateCounts[state] = (stateCounts[state] || 0) + 1;
    if (status) statusCounts[status] = (statusCounts[status] || 0) + 1;
    if (oldName) recordsWithOldName += 1;
    if (name) {
      nameCounts[name] = (nameCounts[name] || 0) + 1;
    }

    records.push({
      id: `row-${index + 1}-${companyNumber || 'unknown'}`,
      rowIndex: index + 1,
      company_number: companyNumber,
      name: name || 'Unnamed Company',
      old_name: oldName,
      state,
      incorporated,
      status,
      paid_up_capital_inr: paidUpCapital,
    });
  });

  const duplicateNameCounts: Record<string, number> = {};
  let duplicateNameGroupCount = 0;
  for (const [companyName, count] of Object.entries(nameCounts)) {
    if (count > 1) {
      duplicateNameCounts[companyName] = count;
      duplicateNameGroupCount += 1;
    }
  }

  return {
    records,
    metadata: {
      totalCount: records.length,
      states: Object.keys(stateCounts).sort((a, b) => a.localeCompare(b)),
      statuses: Object.keys(statusCounts).sort((a, b) => a.localeCompare(b)),
      stateCounts,
      statusCounts,
      duplicateNameCounts,
      duplicateNameGroupCount,
      recordsWithOldName,
    },
  };
}
