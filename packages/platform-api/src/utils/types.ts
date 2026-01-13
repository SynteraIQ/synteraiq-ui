/**
 * Shared types for platform-api package
 */

export interface FetchOptions extends RequestInit {
  authRequired?: boolean;
  logoutOnAuthError?: boolean; // Optional flag to handle logout on auth error
  timeout?: number; // Optional timeout in milliseconds (overrides default)
  silentError?: boolean; // Optional flag to suppress error logging
  throwOnError?: boolean; // Optional flag to control whether to throw errors (default: true)
  showNetworkErrorToast?: boolean; // Optional flag to show user-friendly network error toast
}

export type FetchClient = (endpoint: string, options?: FetchOptions) => Promise<Response>;

