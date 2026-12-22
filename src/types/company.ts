export type CompanyStatus =
  | 'Active'
  | 'Amalgamated'
  | 'Strike Off'
  | 'Under Liquidation'
  | string;

export interface CompanyRecord {
  /** Stable internal identifier preserving all rows without deduplication */
  id: string;
  /** Original 1-based CSV data row index */
  rowIndex: number;
  /** Complete registration number stored strictly as string */
  company_number: string;
  /** Current registered company name */
  name: string;
  /** Previous company name, if any */
  old_name: string;
  /** Registered state */
  state: string;
  /** Raw incorporation date string (YYYY-MM-DD) */
  incorporated: string;
  /** Current company status */
  status: CompanyStatus;
  /** Paid-up capital in INR (null if missing or invalid) */
  paid_up_capital_inr: number | null;
}

export type MatchReason =
  | 'company_number'
  | 'exact_match'
  | 'name_match'
  | 'previous_name'
  | 'similar_spelling';

export interface CompanySearchResult {
  company: CompanyRecord;
  matchReason: MatchReason | null;
  /** Lower rank tier = higher priority (1..8) */
  tier: number;
  /** Score within tier (0 = best) */
  score: number;
}

export interface SearchFilters {
  state: string;
  status: string;
}

export type SortOption =
  | 'relevance'
  | 'capital_desc'
  | 'capital_asc'
  | 'incorporated_desc'
  | 'incorporated_asc'
  | 'name_asc';

export interface DatasetMetadata {
  totalCount: number;
  states: string[];
  statuses: string[];
  stateCounts: Record<string, number>;
  statusCounts: Record<string, number>;
  duplicateNameCounts: Record<string, number>;
  duplicateNameGroupCount: number;
  recordsWithOldName: number;
}
