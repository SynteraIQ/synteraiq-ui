import { env } from '@/config/env';
import { getToken } from '../lib/api';
import { toast } from 'sonner';

export const fetchClient = async (endpoint: string, options: RequestInit = {}, logoutOnAuthError = true) => {
  const token = await getToken();
  
  if (!token) {
    throw new Error('Authentication required');
  }

  const url = `${env.API_URL}${endpoint}`;
  
  const headers: Record<string, string> = {
    'Authorization': `Bearer ${token}`,
    ...options.headers as Record<string, string>,
  };

  // Only add Content-Type if not FormData
  if (!options.body || !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (logoutOnAuthError && response.status === 401 ) {
    // Handle unauthorized access, e.g., redirect to login
    toast.error('Session expired. Please log in again.');
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }
  return response;
};