import { useCallback, useMemo } from 'react';

import { useLocale } from '@/src/features/platform/account/hooks/useAccountSettings';

const DEFAULT_DATE_FORMAT = 'DD/MM/YYYY';

const LOCALE_DATE_MAP: Record<string, string> = {
  'en-us': 'MM/DD/YYYY',
  'en-ca': 'MM/DD/YYYY',
  'en-gb': 'DD/MM/YYYY',
  'en-in': 'DD/MM/YYYY',
  'en-au': 'DD/MM/YYYY',
  'en-nz': 'DD/MM/YYYY',
  'ja-jp': 'YYYY/MM/DD',
  'ko-kr': 'YYYY.MM.DD',
  'de-de': 'DD.MM.YYYY',
  'fr-fr': 'DD/MM/YYYY',
};

const buildExample = (format: string): string => {
  return format
    .replace('YYYY', '2025')
    .replace('MM', '04')
    .replace('DD', '15');
};

export const useDateFieldLabel = () => {
  const locale = useLocale();
  const normalizedLocale = (locale || 'en-IN').toLowerCase();

  const dateFormat = useMemo(() => {
    if (LOCALE_DATE_MAP[normalizedLocale]) {
      return LOCALE_DATE_MAP[normalizedLocale];
    }
    if (normalizedLocale.endsWith('-us')) {
      return 'MM/DD/YYYY';
    }
    return DEFAULT_DATE_FORMAT;
  }, [normalizedLocale]);

  const dateFormatExample = useMemo(
    () => buildExample(dateFormat),
    [dateFormat],
  );

  const formatDateLabel = useCallback(
    (baseLabel: string) => `${baseLabel} (${dateFormat})`,
    [dateFormat],
  );

  return {
    locale: normalizedLocale,
    dateFormat,
    dateFormatExample,
    formatDateLabel,
  };
};


