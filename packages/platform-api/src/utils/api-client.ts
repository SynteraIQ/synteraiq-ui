/**
 * Base API client utility for platform apps
 * 
 * This is a simplified version that works with cookie-based auth.
 * For token-based auth, use the admin app's api-client.ts
 */

export interface FetchOptions extends RequestInit {
  authRequired?: boolean;
}

export interface ApiClientConfig {
  apiUrl: string;
  getAuthToken?: () => string | null;
  onAuthError?: () => void;
}

/**
 * Create a fetch client function with configuration
 */
export function createFetchClient(config: ApiClientConfig) {
  return async function fetchClient(
    endpoint: string,
    options: FetchOptions = {}
  ): Promise<Response> {
    const { authRequired = true, ...fetchOptions } = options;
    const url = `${config.apiUrl}${endpoint}`;

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...fetchOptions.headers,
    };

    // Add auth token if provided
    if (authRequired) {
      if (config.getAuthToken) {
        const token = config.getAuthToken();
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
      }
      // If no getAuthToken provided, rely on cookies only (credentials: 'include' handles this)
    }

    const response = await fetch(url, {
      ...fetchOptions,
      headers,
      credentials: 'include', // Include cookies for cookie-based auth
    });

    if (!response.ok) {
      // Handle auth errors
      if (response.status === 401 || response.status === 403) {
        if (config.onAuthError) {
          config.onAuthError();
        }
      }
      throw new Error(`API request failed: ${response.statusText}`);
    }

    return response;
  };
}

