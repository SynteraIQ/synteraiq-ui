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

export const deriveDisplayValue = ({
  absValue,
  displayValue,
  unit,
}: {
  absValue?: number | string | null;
  displayValue?: number | string | null;
  unit?: string;
}): number | undefined => {
  const normalized = normalizeDisplayUnit(unit);
  const displayNumber = toNumber(displayValue);
  if (displayNumber !== undefined) {
    return displayNumber;
  }
  const absNumber = toNumber(absValue);
  if (absNumber !== undefined) {
    return convertAbsToDisplay(absNumber, normalized);
  }
  return undefined;
};

export const formatCrossUtilAmount = ({
  displayValue,
  absValue,
  unit,
  currencySymbol,
  maximumFractionDigits,
}: {
  displayValue?: number | string | null;
  absValue?: number | string | null;
  unit?: string;
  currencySymbol?: string;
  maximumFractionDigits?: number;
}): string => {
  const normalized = normalizeDisplayUnit(unit);
  const value = deriveDisplayValue({ displayValue, absValue, unit: normalized });
  if (value === undefined) {
    return `${currencySymbol ?? '₹'}0`;
  }
  const suffix = getDisplayUnitSuffix(normalized);
  const fractionDigits = Number.isFinite(maximumFractionDigits) ? (maximumFractionDigits as number) : 2;
  return `${currencySymbol ?? '₹'}${value.toLocaleString('en-IN', { maximumFractionDigits: fractionDigits })}${suffix}`;
};

export const getDisplayUnitSuffix = (unit?: string): string => {
  const normalized = normalizeDisplayUnit(unit);
  if (DISPLAY_UNIT_LAKHS.has(normalized)) {
    return ' L';
  }
  if (DISPLAY_UNIT_CRORES.has(normalized)) {
    return ' Cr';
  }
  return '';
};

export const deriveAbsoluteAmount = ({
  displayValue,
  unit,
}: {
  displayValue?: number | string | null;
  unit?: string;
}): number | undefined => {
  const multiplier = getUnitMultiplier(unit);
  const displayNumber = toNumber(displayValue);
  if (displayNumber === undefined) {
    return undefined;
  }
  return displayNumber * multiplier;
};

export const computePercentAllocated = (allocated?: number, requested?: number): number => {
  if (!requested || requested <= 0) {
    return 0;
  }
  return Math.min((allocated ?? 0) / requested * 100, 100);
};

