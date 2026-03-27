/**
 * Indian-style INR for budgets:
 * - Below 1 lakh rupees: grouped ₹.
 * - 1 Lakh to &lt; 1 Crore (1–99.99… L): **lakhs** (e.g. ₹45.6 L) — easier to read for smaller lines.
 * - ≥ 1 Crore (100 L+): **crores** with up to MAX_CR_DECIMAL_PLACES (e.g. ₹7.1148 Cr).
 *
 * 1 Cr = 100 L. Crore display uses up to 4 fractional digits so 2 dp in lakhs is preserved
 * when values are shown in Cr (e.g. 711.48 L → 7.1148 Cr).
 */

const RUPEES_PER_CRORE = 10_000_000;
const RUPEES_PER_LAKH = 100_000;

/** From this many lakhs upward, show amounts in crores; below, show in lakhs (L). */
const LACS_THRESHOLD_FOR_CR = 100;

/** Max fractional digits when showing amounts in crores (4 preserves 2 decimal places in lakhs). */
export const MAX_CR_DECIMAL_PLACES = 4 as const;

/** Max fractional digits when showing amounts in lakhs. */
const MAX_LACS_DECIMAL_PLACES = 4 as const;

/** Budget allocation APIs store INR amounts in lakhs (matches DB / engine `format_inr_cr_l` with LACS). */
export const BUDGET_LACS_TO_RUPEES = RUPEES_PER_LAKH;

function trimTrailingZeros(s: string): string {
  return s.replace(/\.?0+$/, '');
}

/** Format |crores| as a decimal string with at most MAX_CR_DECIMAL_PLACES fractional digits. */
function formatCroresAmount(croresAbs: number): string {
  if (!Number.isFinite(croresAbs) || croresAbs < 0) return '0';
  return trimTrailingZeros(croresAbs.toFixed(MAX_CR_DECIMAL_PLACES));
}

/** Format |lakhs| as a decimal string (for sub–1 Cr rows). */
function formatLacsAmount(lacsAbs: number): string {
  if (!Number.isFinite(lacsAbs) || lacsAbs < 0) return '0';
  return trimTrailingZeros(lacsAbs.toFixed(MAX_LACS_DECIMAL_PLACES));
}

/** Matches strings that already start with a rupee sign (incl. U+20B9) or negative + rupee. */
const HAS_INR_PREFIX = /^-?(?:₹|\u20B9)/;

/**
 * Format a budget line when numeric lakhs are known: always derive from `amountLacs` so display
 * matches totals (ignores mixed Cr+L strings from API `*_display`).
 * Otherwise falls back to `display` string or zero.
 */
export function displayBudgetInr(
  display: string | number | undefined | null,
  amountLacs: number | null | undefined
): string {
  if (amountLacs != null && Number.isFinite(Number(amountLacs))) {
    return formatInrCrLFromLacs(Number(amountLacs));
  }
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

/**
 * Format a value in lakhs (CapEx budget fields): **L** if &lt; 100 L, else **Cr** (≥ 1 Cr).
 */
export function formatInrCrLFromLacs(lacs: number | null | undefined): string {
  if (lacs == null || !Number.isFinite(lacs)) return formatInrCrL(0);

  const n = Number(lacs);
  const sign = n < 0 ? '-' : '';
  const absLacs = Math.abs(n);
  const absRupees = absLacs * BUDGET_LACS_TO_RUPEES;

  if (absRupees < RUPEES_PER_LAKH) {
    const formatted = absRupees.toLocaleString('en-IN', { maximumFractionDigits: 0 });
    return `${sign}₹${formatted}`;
  }

  if (absLacs < LACS_THRESHOLD_FOR_CR) {
    return `${sign}₹${formatLacsAmount(absLacs)} L`;
  }

  const crores = absLacs / 100;
  return `${sign}₹${formatCroresAmount(crores)} Cr`;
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

  const lakhs = abs / RUPEES_PER_LAKH;
  if (lakhs < LACS_THRESHOLD_FOR_CR) {
    return `${sign}₹${formatLacsAmount(lakhs)} L`;
  }

  const crores = abs / RUPEES_PER_CRORE;
  return `${sign}₹${formatCroresAmount(crores)} Cr`;
}
