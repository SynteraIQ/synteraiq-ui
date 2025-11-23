/**
 * Hook to access account settings (currency, timezone, locale)
 *
 * This hook provides access to account settings from the authenticated user.
 * Settings are loaded from /api/v1/auth/me endpoint during login.
 */

import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { AccountSettings } from '@/src/features/platform/auth/model/types';

const DEFAULT_SETTINGS: AccountSettings = {
  currency: 'INR',
  currency_symbol: '₹',
  timezone: 'Asia/Kolkata',
  locale: 'en-IN',
  number_format: 'indian',
  currency_unit: 'lakhs',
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

/**
 * Get number format from account settings
 * Returns 'indian', 'international', or 'absolute'
 */
export function useNumberFormat(): 'indian' | 'international' | 'absolute' {
  const settings = useAccountSettings();
  return (settings.number_format as 'indian' | 'international' | 'absolute') || 'indian';
}

/**
 * Get currency unit from account settings
 * Returns 'lakhs', 'absolute', or 'millions'
 */
export function useCurrencyUnit(): string {
  const settings = useAccountSettings();
  return settings.currency_unit || 'lakhs';
}
