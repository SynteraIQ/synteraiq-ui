import { env } from '@/config/env';

const API_BASE_URL = env.API_URL;

/**
 * Helper function to get auth token from localStorage
 * This is used by fetchClient and other utilities that need authentication
 */
export const getToken = async (): Promise<string> => {
  if (typeof window !== 'undefined') {
    const storedToken = localStorage.getItem('auth_token');
    if (storedToken) {
      return storedToken;
    }

    // If no token exists, fetch a fresh one (for development/testing)
    try {
      const response = await fetch(`${API_BASE_URL}/auth/test-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: 'test@example.com' }),
      });

      if (response.ok) {
        const data = await response.json();
        const token = data.access_token;
        localStorage.setItem('auth_token', token);
        return token;
      }
    } catch (error) {
      console.error('Failed to get auth token:', error);
    }
  }
  return '';
};

/**
 * Clear the stored authentication token
 */
export const clearToken = (): void => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('auth_token');
  }
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = async (): Promise<boolean> => {
  const token = await getToken();
  return !!token;
};