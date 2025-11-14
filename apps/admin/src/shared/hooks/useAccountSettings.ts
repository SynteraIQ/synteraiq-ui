/**
 * Hook to access account settings (currency, timezone, locale)
 *
 * This hook provides access to account settings from the authenticated user.
 * Settings are loaded from /api/v1/auth/me endpoint during login.
 */

import { useAuth } from '@/src/shared/providers/AuthContext';
import { AccountSettings } from '@/src/features/shared/auth/model/types';

const DEFAULT_SETTINGS: AccountSettings = {
  currency: 'INR',
  currency_symbol: '₹',
  timezone: 'Asia/Kolkata',
  locale: 'en-IN',
};

export function useAccountSettings(): AccountSettings {
  const { user } = useAuth();

  // Return user's account settings or defaults
  return user?.account_settings || DEFAULT_SETTINGS;
}

/**
 * Get currency symbol from account settings
 */
export function useCurrencySymbol(): string {
  const settings = useAccountSettings();
  return settings.currency_symbol;
}

/**
 * Get currency code from account settings
 */
export function useCurrency(): string {
  const settings = useAccountSettings();
  return settings.currency;
}

/**
 * Get timezone from account settings
 */
export function useTimezone(): string {
  const settings = useAccountSettings();
  return settings.timezone;
}

/**
 * Get locale from account settings
 */
export function useLocale(): string {
  const settings = useAccountSettings();
  return settings.locale;
}
