/** Non-negative integer string (no leading sign, no decimal point). */
const WHOLE_NON_NEGATIVE = /^\d+$/;

export function parseWholeAmountUnit(
  raw: string
): { ok: true; value: number } | { ok: false; message: string } {
  const t = raw.trim();
  if (t === '') {
    return { ok: false, message: 'Required' };
  }
  if (!WHOLE_NON_NEGATIVE.test(t)) {
    return { ok: false, message: 'Use a whole number (no decimals)' };
  }
  const value = parseInt(t, 10);
  if (value < 0) {
    return { ok: false, message: 'Must be 0 or greater' };
  }
  return { ok: true, value };
}

/** Empty / whitespace = no upper limit (unlimited). */
export function parseOptionalWholeAmountMax(
  raw: string
): { ok: true; value: number | null } | { ok: false; message: string } {
  const t = raw.trim();
  if (t === '') {
    return { ok: true, value: null };
  }
  const inner = parseWholeAmountUnit(t);
  if (!inner.ok) {
    return { ok: false, message: inner.message === 'Required' ? 'Use a whole number (no decimals)' : inner.message };
  }
  return { ok: true, value: inner.value };
}
