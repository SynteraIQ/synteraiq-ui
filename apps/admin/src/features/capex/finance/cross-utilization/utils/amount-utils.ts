const DISPLAY_UNIT_LAKHS = new Set(['L', 'LAC', 'LACS', 'LAKHS', 'LAKH']);
const DISPLAY_UNIT_CRORES = new Set(['CR', 'CRORE', 'CRORES']);

const toNumber = (value?: number | string | null): number | undefined => {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : undefined;
  }
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

export const normalizeDisplayUnit = (unit?: string): string => {
  if (!unit) return 'LACS';
  return unit.trim().toUpperCase();
};

const convertAbsToDisplay = (amountAbs: number, normalizedUnit: string): number => {
  if (DISPLAY_UNIT_LAKHS.has(normalizedUnit)) {
    return amountAbs / 100_000;
  }
  if (DISPLAY_UNIT_CRORES.has(normalizedUnit)) {
    return amountAbs / 10_000_000;
  }
  return amountAbs;
};

export const getUnitMultiplier = (unit?: string): number => {
  const normalized = normalizeDisplayUnit(unit);
  if (DISPLAY_UNIT_LAKHS.has(normalized)) {
    return 100_000;
  }
  if (DISPLAY_UNIT_CRORES.has(normalized)) {
    return 10_000_000;
  }
  return 1;
};

export const getDisplayUnitSuffix = (unit?: string): string => {
  const normalized = normalizeDisplayUnit(unit);
  if (DISPLAY_UNIT_LAKHS.has(normalized)) {
    return 'L';
  }
  if (DISPLAY_UNIT_CRORES.has(normalized)) {
    return 'Cr';
  }
  return '';
};

export const deriveDisplayValue = (
  displayValue?: number | string | null,
  absValue?: number | string | null,
  unit?: string,
): number | undefined => {
  const normalized = normalizeDisplayUnit(unit);
  const explicit = toNumber(displayValue);
  if (explicit !== undefined) {
    return explicit;
  }
  const absolute = toNumber(absValue);
  if (absolute !== undefined) {
    return convertAbsToDisplay(absolute, normalized);
  }
  return undefined;
};

interface FormatAmountOptions {
  displayValue?: number | string | null;
  absValue?: number | string | null;
  unit?: string;
  currencySymbol?: string;
  fallback?: string;
  maximumFractionDigits?: number;
}

export const formatCrossUtilAmount = ({
  displayValue,
  absValue,
  unit,
  currencySymbol = '₹',
  fallback = '—',
  maximumFractionDigits = 2,
}: FormatAmountOptions): string => {
  const value = deriveDisplayValue(displayValue, absValue, unit);
  if (value === undefined) {
    return fallback;
  }
  const normalized = normalizeDisplayUnit(unit);
  const suffix = getDisplayUnitSuffix(normalized);
  const formatted = value.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits,
  });
  return `${currencySymbol}${formatted}${suffix ? ` ${suffix}` : ''}`;
};

export const computePercentAllocated = (
  allocatedAbs?: number | string | null,
  requestedAbs?: number | string | null,
): number => {
  const allocated = toNumber(allocatedAbs);
  const requested = toNumber(requestedAbs);
  if (!requested || requested <= 0 || allocated === undefined) {
    return 0;
  }
  return Math.min((allocated / requested) * 100, 100);
};

