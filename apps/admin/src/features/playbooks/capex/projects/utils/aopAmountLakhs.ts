/**
 * AOP project forms label amounts as Lakhs (L). The API / DB store planned & project_cost in absolute ₹ (rupees).
 * @see AOPProjectYear.planned comment in synteraiq-engine
 */

export const RUPEES_PER_LAKH = 100_000;

/** Max lakhs accepted in UI (1M L = 100k Cr — effectively unlimited for practical use). */
export const MAX_LAKHS = 1_000_000;

/**
 * Convert lakhs entered in the form to rupees for API payloads (2 dp rupees).
 */
export function lakhsFormToRupees(lakhs: number): number {
  const n = Number(lakhs);
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * RUPEES_PER_LAKH * 100) / 100;
}

/**
 * Convert stored rupees to lakhs for form display (2 dp).
 */
export function rupeesToLakhsForm(rupees: number | string | null | undefined): number | undefined {
  if (rupees == null || rupees === '') return undefined;
  const n = typeof rupees === 'number' ? rupees : Number(rupees);
  if (!Number.isFinite(n)) return undefined;
  return Math.round((n / RUPEES_PER_LAKH) * 100) / 100;
}

/**
 * Parse a number input string into lakhs (decimals allowed), or undefined if empty/invalid.
 */
export function parseLakhsInput(raw: string): number | undefined {
  if (raw === '' || raw == null) return undefined;
  const n = parseFloat(String(raw).replace(/,/g, ''));
  if (!Number.isFinite(n) || n < 0) return undefined;
  if (n > MAX_LAKHS) return undefined;
  return Math.round(n * 100) / 100;
}
