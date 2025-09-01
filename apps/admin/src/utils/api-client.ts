import { env } from '@/config/env';
import { getToken } from './auth';
import { toast } from 'sonner';
import { handleEnhancedApiError, EnhancedErrorOptions, createRetryHandler } from './error-handler';

export interface CustomFetchOptions extends RequestInit {
  authRequired?: boolean; // Optional flag to skip authentication
  logoutOnAuthError?: boolean; // Optional flag to handle logout on auth error
  timeout?: number; // Optional timeout in milliseconds (default: 30000ms)
  silentError?: boolean; // Optional flag to suppress error logging for non-critical endpoints
  throwOnError?: boolean; // Optional flag to control whether to throw errors (default: true)
  showNetworkErrorToast?: boolean; // Optional flag to show user-friendly network error toast
  enableRetry?: boolean; // Optional flag to enable automatic retry for server errors
  maxRetries?: number; // Maximum number of retries (default: 3)
  retryDelay?: number; // Initial retry delay in milliseconds (default: 1000ms)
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

export const fetchClient = async (
  endpoint: string, 
  { 
    authRequired = true, 
    logoutOnAuthError = true, 
    timeout = 30000, // Default 30 second timeout
    silentError = false, // Don't log errors by default
    throwOnError = true, // Throw errors by default
    showNetworkErrorToast = false, // Don't show network toast by default
    enableRetry = false, // Don't retry by default
    maxRetries = 3, // Maximum 3 retries
    retryDelay = 1000, // 1 second initial delay
    ...options 
  }: CustomFetchOptions = {}
) => {
  const token = await getToken();

  if (!token && authRequired) {
    throw new Error('Authentication required');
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

  // Create the actual fetch function
  const performFetch = async (): Promise<Response> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Check for HTTP errors
      if (!response.ok) {
        const error = {
          status: response.status,
          statusCode: response.status,
          message: `HTTP ${response.status}: ${response.statusText}`,
          endpoint
        };

        // Handle with enhanced error handler
        const handledError = handleEnhancedApiError(error, endpoint, {
          onAuthError: logoutOnAuthError ? () => {
            window.location.href = '/login';
          } : undefined,
          silentError,
          showToast: showNetworkErrorToast
        });

        if (throwOnError) {
          throw handledError;
        }

        // Return a mock response for non-throwing mode
        return new Response(JSON.stringify({
          error: handledError.detail?.code || 'REQUEST_FAILED',
          message: handledError.message
        }), {
          status: response.status,
          statusText: response.statusText
        });
      }

      return response;
    } catch (error) {
      clearTimeout(timeoutId);

      // Handle timeout errors
      if (error instanceof Error && error.name === 'AbortError') {
        const timeoutError = {
          name: 'AbortError',
          message: `Request timeout after ${timeout / 1000}s`,
          status: 408,
          endpoint
        };

        const handledError = handleEnhancedApiError(timeoutError, endpoint, {
          onAuthError: logoutOnAuthError ? () => {
            window.location.href = '/login';
          } : undefined,
          silentError,
          showToast: showNetworkErrorToast
        });

        if (throwOnError) {
          throw handledError;
        }

        return new Response(JSON.stringify({
          error: 'TIMEOUT',
          message: handledError.message
        }), {
          status: 408,
          statusText: 'Request Timeout'
        });
      }

      // Handle all other errors
      const handledError = handleEnhancedApiError(error, endpoint, {
        onAuthError: logoutOnAuthError ? () => {
          window.location.href = '/login';
        } : undefined,
        silentError,
        showToast: showNetworkErrorToast
      });

      if (throwOnError) {
        throw handledError;
      }

      return new Response(JSON.stringify({
        error: handledError.detail?.code || 'REQUEST_FAILED',
        message: handledError.message
      }), {
        status: handledError.status || 500,
        statusText: 'Internal Server Error'
      });
    }
  };

  // Apply retry logic if enabled
  if (enableRetry) {
    const retryHandler = createRetryHandler(performFetch, maxRetries, retryDelay);
    return await retryHandler();
  }

  return await performFetch();
};

// Helper function for common API calls with enhanced error handling
export const apiRequest = async <T = any>(
  endpoint: string,
  options: CustomFetchOptions & {
    parseJson?: boolean;
  } = {}
): Promise<T> => {
  const { parseJson = true, ...fetchOptions } = options;
  
  const response = await fetchClient(endpoint, {
    showNetworkErrorToast: true, // Show user-friendly errors by default
    enableRetry: true, // Enable retry for server errors by default
    ...fetchOptions,
  });
  
  if (!parseJson) {
    return response as unknown as T;
  }
  
  return response.json() as Promise<T>;
};

// Export the enhanced error handling functions for direct use
export {
  handleEnhancedApiError,
  isAuthError,
  isServerError,
  isClientError,
  createRetryHandler,
  type EnhancedErrorOptions
} from './error-handler';