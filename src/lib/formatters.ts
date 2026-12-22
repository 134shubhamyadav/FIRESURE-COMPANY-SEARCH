const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/**
 * Formats an ISO date string (YYYY-MM-DD) as "DD MMM YYYY"
 * without using Date() UTC parsing so timezone offsets never shift the day.
 */
export function formatIncorporationDate(dateStr: string | null | undefined): string {
  if (!dateStr) return 'Not available';
  const trimmed = dateStr.trim();
  if (!trimmed) return 'Not available';

  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(trimmed);
  if (!isoMatch) {
    return trimmed;
  }

  const year = Number(isoMatch[1]);
  const monthIdx = Number(isoMatch[2]) - 1;
  const day = Number(isoMatch[3]);

  if (
    Number.isNaN(year) ||
    Number.isNaN(monthIdx) ||
    Number.isNaN(day) ||
    monthIdx < 0 ||
    monthIdx > 11 ||
    day < 1 ||
    day > 31
  ) {
    return 'Not available';
  }

  const paddedDay = String(day).padStart(2, '0');
  return `${paddedDay} ${MONTH_NAMES[monthIdx]} ${year}`;
}

/**
 * Formats paid-up capital in Indian numbering system (e.g. ₹12,50,000).
 */
export function formatPaidUpCapital(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return 'Not available';
  }
  return inrFormatter.format(amount);
}

/**
 * Returns safe display text for optional string fields.
 */
export function formatOptionalText(value: string | null | undefined): string {
  if (!value) return 'Not available';
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : 'Not available';
}
