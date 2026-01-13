/**
 * Base API client utility for platform apps
 * 
 * Enhanced version with token refresh, retry logic, timeout handling, and error handling.
 * Works with both token-based (Bearer token) and cookie-based authentication.
 */

import type { FetchOptions } from './types';

/**
 * Custom error class for better error handling
 */
export class NetworkError extends Error {
  constructor(
    message: string,
    public endpoint: string,
    public isTimeout: boolean = false,
    public statusCode?: number
  ) {
    super(message);
    this.name = 'NetworkError';
  }
}

export interface ApiClientConfig {
  apiUrl: string;
  getAuthToken?: () => string | null;
  refreshToken?: () => Promise<string | null>; // Optional: token refresh function for token-based auth
  onAuthError?: () => void; // Called on 401/403 errors
  defaultTimeout?: number; // Default timeout in milliseconds (default: 60000)
  enableRetry?: boolean; // Enable automatic retry on 401 with token refresh (default: true)
  maxRetries?: number; // Maximum retry attempts (default: 1)
  showToast?: (message: string, options?: { description?: string; duration?: number }) => void; // Optional: toast notification function
}

/**
 * Create a fetch client function with configuration
 */
export function createFetchClient(config: ApiClientConfig) {
  const {
    apiUrl,
    getAuthToken,
    refreshToken,
    onAuthError,
    defaultTimeout = 60000,
    enableRetry = true,
    maxRetries = 1,
    showToast,
  } = config;

  return async function fetchClient(
    endpoint: string,
    options: FetchOptions = {}
  ): Promise<Response> {
    const {
      authRequired = true,
      logoutOnAuthError = true,
      timeout = defaultTimeout,
      silentError = false,
      throwOnError = true,
      showNetworkErrorToast = false,
      ...fetchOptions
    } = options;

    // Get initial token if using token-based auth
    let token: string | null = null;
    if (authRequired && getAuthToken) {
      token = getAuthToken();
    }

    // Construct full URL
    const url = `${apiUrl}${endpoint}`;

    // Build headers
    const headers: Record<string, string> = {
      ...(fetchOptions.headers as Record<string, string> || {}),
    };

    // Add Content-Type if not FormData and not already set
    if (!fetchOptions.body || !(fetchOptions.body instanceof FormData)) {
      if (!headers['Content-Type'] && !headers['content-type']) {
        headers['Content-Type'] = 'application/json';
      }
    }

    // Add auth token if provided
    if (authRequired && token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // Helper function to execute the request
    const executeRequest = async (requestHeaders: Record<string, string>): Promise<Response> => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      try {
        const response = await fetch(url, {
          ...fetchOptions,
          headers: requestHeaders as HeadersInit,
          signal: controller.signal,
          credentials: 'include', // Include cookies for cookie-based auth
        });
        clearTimeout(timeoutId);
        return response;
      } catch (error) {
        clearTimeout(timeoutId);
        throw error;
      }
    };

    try {
      // Make the initial request
      let response = await executeRequest(headers);
      let retryCount = 0;

      // If 401 and auth is required, refresh token and retry (with limit)
      if (
        authRequired &&
        logoutOnAuthError &&
        enableRetry &&
        refreshToken &&
        response.status === 401 &&
        retryCount < maxRetries
      ) {
        while (response.status === 401 && retryCount < maxRetries) {
          if (!silentError) {
            console.log(`AUTH ERROR - Unauthorized access, refreshing auth (attempt ${retryCount + 1}/${maxRetries})`);
          }

          // Try to refresh the token
          const newToken = await refreshToken();
          if (newToken && getAuthToken) {
            // Update token (refreshToken might have updated storage, so get it again)
            token = getAuthToken();
            if (token) {
              headers['Authorization'] = `Bearer ${token}`;
              if (!silentError) {
                console.log('AUTH REFRESHED - Retrying request with new token');
              }
              response = await executeRequest(headers);
              retryCount++;
            } else {
              // No token after refresh, break out of retry loop
              break;
            }
          } else {
            // Refresh failed, break out of retry loop
            break;
          }
        }
      }

      // Handle auth errors (401/403) - call onAuthError if provided
      if (!response.ok && (response.status === 401 || response.status === 403)) {
        if (onAuthError) {
          onAuthError();
        }
      }

      return response;
    } catch (error) {
      // Handle timeout error specifically
      if (error instanceof Error && error.name === 'AbortError') {
        if (!silentError) {
          console.warn(`Request timeout for ${endpoint} after ${timeout / 1000}s`);
        }

        // Show user-friendly timeout message if requested
        if (showNetworkErrorToast && showToast) {
          showToast('Request taking too long', {
            description: 'The server is taking longer than expected to respond. Please try again.',
            duration: 4000,
          });
        }

        const timeoutError = new NetworkError(
          `Request timeout after ${timeout / 1000}s`,
          endpoint,
          true,
          408
        );

        if (throwOnError) {
          throw timeoutError;
        }

        // Return a mock failed response for non-throwing mode
        return new Response(JSON.stringify({ error: 'Request timeout' }), {
          status: 408,
          statusText: 'Request Timeout',
        });
      }

      // Handle network errors - differentiate between network issues and actual errors
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        // This is typically a network connectivity issue, not necessarily an API error
        if (!silentError) {
          console.debug(`Network connectivity issue for ${endpoint} - API may be offline or unreachable`);
        }

        // Show user-friendly network error if requested
        if (showNetworkErrorToast && showToast) {
          showToast('Connection issue', {
            description: 'Unable to reach the server. Please check your connection and try again.',
            duration: 4000,
          });
        }

        const networkError = new NetworkError(
          'Network connectivity issue',
          endpoint,
          false,
          503
        );

        if (throwOnError) {
          throw networkError;
        }

        // Return a mock failed response for non-throwing mode
        return new Response(
          JSON.stringify({
            error: 'Network unavailable',
            message: 'Cannot connect to server. Please check your connection.',
          }),
          {
            status: 503,
            statusText: 'Service Unavailable',
          }
        );
      }

      // For other errors, respect the error handling flags
      if (!silentError) {
        console.error(`API request failed for ${endpoint}:`, error);
      }

      if (throwOnError) {
        throw error;
      }

      // Return a generic error response for non-throwing mode
      return new Response(
        JSON.stringify({
          error: 'Request failed',
          message: 'An unexpected error occurred. Please try again.',
        }),
        {
          status: 500,
          statusText: 'Internal Server Error',
        }
      );
    }
  };
}
