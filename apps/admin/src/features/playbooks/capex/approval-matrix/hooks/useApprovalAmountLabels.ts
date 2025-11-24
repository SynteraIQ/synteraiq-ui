import { useMemo } from 'react';
import {
  useCurrencySymbol,
  useCurrencyUnit,
} from '@/src/features/platform/account/hooks/useAccountSettings';
import {
  normalizeDisplayUnit,
  getDisplayUnitSuffix,
} from '@/src/features/playbooks/capex/cross-utilization/utils/amount-utils';

/**
 * Shared hook that builds helper strings for amount labels in approval matrix dialogs.
 */
export const useApprovalAmountLabels = () => {
  const currencySymbol = useCurrencySymbol();
  const normalizedUnit = normalizeDisplayUnit(useCurrencyUnit());
  const unitSuffix = getDisplayUnitSuffix(normalizedUnit);
  const amountUnitLabel = unitSuffix ? `${currencySymbol}${unitSuffix}` : currencySymbol;

  const formatAmountLabel = useMemo(
    () => (baseLabel: string) => `${baseLabel} (${amountUnitLabel})`,
    [amountUnitLabel]
  );

  return {
    currencySymbol,
    currencyUnit: normalizedUnit,
    amountUnitLabel,
    formatAmountLabel,
  };
};

