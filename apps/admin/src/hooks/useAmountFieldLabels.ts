import { useCallback, useMemo } from 'react';

import {
  useCurrencySymbol,
  useCurrencyUnit,
} from '@/src/features/platform/account/hooks/useAccountSettings';

const DISPLAY_UNIT_LAKHS = new Set(['L', 'LAC', 'LACS', 'LAKHS', 'LAKH']);
const DISPLAY_UNIT_CRORES = new Set(['CR', 'CRS', 'CRORE', 'CRORES']);

const normalizeDisplayUnit = (unit?: string): string => {
  if (!unit) return 'LACS';
  return unit.trim().toUpperCase();
};

const getUnitSuffix = (normalized: string): string => {
  if (DISPLAY_UNIT_LAKHS.has(normalized)) {
    return ' L';
  }
  if (DISPLAY_UNIT_CRORES.has(normalized)) {
    return ' Cr';
  }
  return '';
};

const getUnitName = (normalized: string): string => {
  if (DISPLAY_UNIT_LAKHS.has(normalized)) {
    return 'Lacs';
  }
  if (DISPLAY_UNIT_CRORES.has(normalized)) {
    return 'Crores';
  }
  return 'Units';
};

export const useAmountFieldLabels = () => {
  const currencySymbol = useCurrencySymbol();
  const currencyUnit = useCurrencyUnit();

  const normalizedUnit = useMemo(
    () => normalizeDisplayUnit(currencyUnit),
    [currencyUnit],
  );

  const amountUnitSuffix = useMemo(
    () => getUnitSuffix(normalizedUnit),
    [normalizedUnit],
  );

  const amountUnitName = useMemo(
    () => getUnitName(normalizedUnit),
    [normalizedUnit],
  );

  const amountUnitLabel = useMemo(
    () =>
      amountUnitSuffix
        ? `${currencySymbol}${amountUnitSuffix}`
        : currencySymbol,
    [currencySymbol, amountUnitSuffix],
  );

  const formatAmountLabel = useCallback(
    (baseLabel: string) => `${baseLabel} (${amountUnitLabel})`,
    [amountUnitLabel],
  );

  const formatAmountPlaceholder = useCallback(
    (action: 'enter' | 'select' = 'enter') =>
      `${action === 'enter' ? 'Enter' : 'Select'} amount in ${amountUnitName}`,
    [amountUnitName],
  );

  return {
    currencySymbol,
    currencyUnit: normalizedUnit,
    amountUnitLabel,
    amountUnitName,
    amountUnitSuffix,
    formatAmountLabel,
    formatAmountPlaceholder,
  };
};


