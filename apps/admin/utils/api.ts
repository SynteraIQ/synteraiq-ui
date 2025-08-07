import { env } from '@/config/env';
import { getToken } from '../lib/api';

export const fetchClient = async (endpoint: string, options: RequestInit = {}) => {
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

  return fetch(url, {
    ...options,
    headers,
  });
};