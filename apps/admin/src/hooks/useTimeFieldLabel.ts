import { useCallback, useMemo } from 'react';

import { useLocale } from '@/src/features/platform/account/hooks/useAccountSettings';

const LOCALES_12H = ['en-us', 'en-ph', 'en-ca'];

const buildExample = (is12h: boolean): string =>
  is12h ? '02:30 PM' : '14:30';

export const useTimeFieldLabel = () => {
  const locale = useLocale();
  const normalizedLocale = (locale || 'en-IN').toLowerCase();

  const uses12Hour = useMemo(() => {
    return LOCALES_12H.some((code) => normalizedLocale.startsWith(code));
  }, [normalizedLocale]);

  const timeFormat = uses12Hour ? 'hh:mm A' : 'HH:mm';
  const timeFormatLabel = uses12Hour ? '12h' : '24h';
  const timeFormatExample = buildExample(uses12Hour);

  const formatTimeLabel = useCallback(
    (baseLabel: string) => `${baseLabel} (${timeFormatLabel})`,
    [timeFormatLabel],
  );

  return {
    locale: normalizedLocale,
    timeFormat,
    timeFormatLabel,
    timeFormatExample,
    formatTimeLabel,
  };
};


