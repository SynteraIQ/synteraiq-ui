/**
 * Indian-style compact INR for large amounts: whole crores + remainder in lakhs (e.g. ₹10Cr58L).
 * Does not round the entire amount to whole crores; the lakh segment preserves remainder after crore units.
 */

const RUPEES_PER_CRORE = 10_000_000;
const RUPEES_PER_LAKH = 100_000;

/** Budget allocation APIs store INR amounts in lakhs (matches DB / engine `format_inr_cr_l` with LACS). */
export const BUDGET_LACS_TO_RUPEES = RUPEES_PER_LAKH;

function trimTrailingZeros(s: string): string {
  return s.replace(/\.?0+$/, '');
}

function formatLakhsDigits(lakhs: number): string {
  const rounded = Math.round(lakhs * 100) / 100;
  if (!Number.isFinite(rounded) || rounded <= 0) return '';
  if (Number.isInteger(rounded)) return String(rounded);
  return trimTrailingZeros(rounded.toFixed(2));
}

/**
 * @param rupees — Amount in absolute rupees (as stored by APIs).
 * @returns Compact string: sub–1 L shows ₹ with en-IN grouping; ≥1 L uses L and/or Cr segments.
 */
/** Matches strings that already start with a rupee sign (incl. U+20B9) or negative + rupee. */
const HAS_INR_PREFIX = /^-?(?:₹|\u20B9)/;

/**
 * Prefer API `*_display` when present; ensure ₹ prefix; fall back to `formatInrCrLFromLacs`.
 * Numeric amounts from budget allocation APIs are in lakhs (not absolute rupees).
 */
export function displayBudgetInr(
  display: string | number | undefined | null,
  amountLacs: number | null | undefined
): string {
  if (typeof display === 'number' && Number.isFinite(display)) {
    return formatInrCrLFromLacs(display);
  }
  if (display != null && typeof display !== 'string') {
    display = String(display);
  }
  const d = (display as string | undefined | null)?.trim() ?? '';
  if (d) {
    if (HAS_INR_PREFIX.test(d)) return d;
    if (d.startsWith('-')) {
      const rest = d.slice(1).trim();
      if (HAS_INR_PREFIX.test(rest)) return `-${rest}`;
      return `-₹${rest}`;
    }
    const rsStripped = d.replace(/^Rs\.?\s*/i, '').trim();
    return `₹${rsStripped}`;
  }
  return formatInrCrLFromLacs(amountLacs);
}

/** Format a value known to be in lakhs (CapEx budget_allocation fields) as compact ₹10Cr58L. */
export function formatInrCrLFromLacs(lacs: number | null | undefined): string {
  if (lacs == null || !Number.isFinite(lacs)) return formatInrCrL(0);
  return formatInrCrL(Number(lacs) * BUDGET_LACS_TO_RUPEES);
}

/** @param rupees — Absolute rupees (not lakhs). */
export function formatInrCrL(rupees: number | null | undefined): string {
  if (rupees == null || !Number.isFinite(rupees)) return '₹0';

  const n = Number(rupees);
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);

  if (abs < RUPEES_PER_LAKH) {
    const formatted = abs.toLocaleString('en-IN', { maximumFractionDigits: 0 });
    return `${sign}₹${formatted}`;
  }

  const crores = Math.floor(abs / RUPEES_PER_CRORE);
  const remainder = abs - crores * RUPEES_PER_CRORE;
  const lakhs = remainder / RUPEES_PER_LAKH;

  if (crores === 0) {
    const lStr = formatLakhsDigits(lakhs);
    return `${sign}₹${lStr}L`;
  }

  let out = `${sign}₹${crores}Cr`;
  const lStr = formatLakhsDigits(lakhs);
  if (lStr) {
    out += lStr + 'L';
  }
  return out;
}
