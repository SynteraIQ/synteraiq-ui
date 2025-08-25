import { env } from '@/config/env';
import { getToken } from '../../lib/api';
import { toast } from 'sonner';

interface CustomFetchOptions extends RequestInit {
  authRequired?: boolean; // Optional flag to skip authentication
  logoutOnAuthError?: boolean; // Optional flag to handle logout on auth error
}

export const fetchClient = async (endpoint: string, { authRequired = true, logoutOnAuthError = true, ...options }: CustomFetchOptions = {}) => {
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

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (logoutOnAuthError && [401].includes(response.status)) {
    // Handle unauthorized access, e.g., redirect to login
    toast.error('Session expired. Please log in again.');
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }

  return response;
};