import { env } from '@/config/env';
import { toast } from 'sonner';
import * as authUtils from '../features/auth/utils/auth-utils';

interface CustomFetchOptions extends RequestInit {
  authRequired?: boolean; // Optional flag to skip authentication
  logoutOnAuthError?: boolean; // Optional flag to handle logout on auth error
  timeout?: number; // Optional timeout in milliseconds (default: 30000ms)
  silentError?: boolean; // Optional flag to suppress error logging for non-critical endpoints
  throwOnError?: boolean; // Optional flag to control whether to throw errors (default: true)
  showNetworkErrorToast?: boolean; // Optional flag to show user-friendly network error toast
}

// Custom error class for better error handling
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

const logout = () => {
  authUtils.logout();
  window.location.href = '/logout';
}

const refreshAuthOrLogout = async () => {
  const user = await authUtils.refreshAuth();
  if (!user) {
    console.log('API CLIENT ERROR - could not refresh user, redirecting to logout');
    logout();
    throw new Error('Authentication required');
  }

  return user;
}

export const fetchClient = async (
  endpoint: string,
  {
    authRequired = true,
    logoutOnAuthError = true,
    timeout = 30000, // Default 30 second timeout
    silentError = false, // Don't log errors by default
    throwOnError = true, // Throw errors by default
    showNetworkErrorToast = false, // Don't show network toast by default
    ...options
  }: CustomFetchOptions = {}
) => {
  let token = authUtils.getAccessToken();

  if (!token && authRequired) {
    console.log('API CLIENT ERROR - No access token found, refreshing auth');
    await refreshAuthOrLogout();
    token = authUtils.getAccessToken();
  }

  const url = `${env.API_URL}${endpoint}`;

  // Debug: API request logging removed for production

  const headers: Record<string, string> = {
    ...options.headers as Record<string, string>,
  };

  if (authRequired) {
    headers['Authorization'] = `Bearer ${token}`;
  };

  // Only add Content-Type if not FormData
  if (!options.body || !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  // Create AbortController for timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, timeout);

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (authRequired && logoutOnAuthError && [401].includes(response.status)) {
      // Handle unauthorized access, e.g., redirect to login
      console.log('AUTH ERROR - Unauthorized access, refreshing auth');
      await refreshAuthOrLogout();
    }

    return response;
  } catch (error) {
    clearTimeout(timeoutId);

    // Handle timeout error specifically
    if (error instanceof Error && error.name === 'AbortError') {
      if (!silentError) {
        console.warn(`Request timeout for ${endpoint} after ${timeout / 1000}s`);
      }

      // Show user-friendly timeout message if requested
      if (showNetworkErrorToast) {
        toast.warning('Request taking too long', {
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
        statusText: 'Request Timeout'
      });
    }

    // Handle network errors - differentiate between network issues and actual errors
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      // This is typically a network connectivity issue, not necessarily an API error
      if (!silentError) {
        // Only log as debug/info level, not error
        console.debug(`Network connectivity issue for ${endpoint} - API may be offline or unreachable`);
      }

      // Show user-friendly network error if requested
      if (showNetworkErrorToast) {
        toast.info('Connection issue', {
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
      return new Response(JSON.stringify({
        error: 'Network unavailable',
        message: 'Cannot connect to server. Please check your connection.'
      }), {
        status: 503,
        statusText: 'Service Unavailable'
      });
    }

    // For other errors, respect the error handling flags
    if (!silentError) {
      console.error(`API request failed for ${endpoint}:`, error);
    }

    if (throwOnError) {
      throw error;
    }

    // Return a generic error response for non-throwing mode
    return new Response(JSON.stringify({
      error: 'Request failed',
      message: 'An unexpected error occurred. Please try again.'
    }), {
      status: 500,
      statusText: 'Internal Server Error'
    });
  }
};