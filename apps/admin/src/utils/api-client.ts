import { env } from '@/config/env';
import { getToken } from '../../lib/api';
import { toast } from 'sonner';

interface CustomFetchOptions extends RequestInit {
  authRequired?: boolean; // Optional flag to skip authentication
  logoutOnAuthError?: boolean; // Optional flag to handle logout on auth error
  timeout?: number; // Optional timeout in milliseconds (default: 30000ms)
}

export const fetchClient = async (
  endpoint: string, 
  { 
    authRequired = true, 
    logoutOnAuthError = true, 
    timeout = 30000, // Default 30 second timeout
    ...options 
  }: CustomFetchOptions = {}
) => {
  const token = await getToken();

  if (!token && authRequired) {
    throw new Error('Authentication required');
  }

  const url = `${env.API_URL}${endpoint}`;

  // Log API calls (but not too verbose)
  console.log(`API ${options.method || 'GET'}: ${url}`);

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

    if (logoutOnAuthError && [401].includes(response.status)) {
      // Handle unauthorized access, e.g., redirect to login
      toast.error('Session expired. Please log in again.');
      window.location.href = '/login';
      throw new Error('Unauthorized');
    }

    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    
    // Handle timeout error specifically
    if (error instanceof Error && error.name === 'AbortError') {
      console.error(`Request to ${url} timed out after ${timeout}ms`);
      throw new Error(`Request timeout: The server took too long to respond (${timeout / 1000}s)`);
    }
    
    // Re-throw other errors
    throw error;
  }
};