import { env } from '../config/env';

let tokenFetchPromise: Promise<string | null> | null = null;

/**
 * Get a test authentication token for development
 * This gets a real token from the backend for testing
 */
export async function getTestAuthToken(): Promise<string | null> {
  try {
    console.log('🔐 Getting test auth token...');
    
    // Try to get existing token from localStorage
    if (typeof window !== 'undefined') {
      const existingToken = localStorage.getItem('auth_token');
      if (existingToken) {
        console.log('✅ Using existing token from localStorage');
        return existingToken;
      }
    }

    // Prevent multiple simultaneous token fetches
    if (tokenFetchPromise) {
      console.log('⏳ Token fetch already in progress, waiting...');
      return await tokenFetchPromise;
    }

    console.log('🔄 Fetching new token from backend...');
    
    // Create a new token fetch promise
    tokenFetchPromise = fetchNewToken();
    const token = await tokenFetchPromise;
    tokenFetchPromise = null; // Clear the promise
    
    return token;
  } catch (error) {
    console.error('❌ Error getting test auth token:', error);
    tokenFetchPromise = null; // Clear the promise on error
    return null;
  }
}

/**
 * Fetch a new token from the backend
 */
async function fetchNewToken(): Promise<string | null> {
  try {
    const response = await fetch(`${env.API_URL}/auth/test-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      const token = data.token;
      
      console.log('✅ Successfully obtained new token');
      
      if (typeof window !== 'undefined') {
        localStorage.setItem('auth_token', token);
      }
      
      return token;
    } else {
      console.error('❌ Failed to get test token:', response.status, response.statusText);
      return null;
    }
  } catch (error) {
    console.error('❌ Error fetching new token:', error);
    return null;
  }
}

/**
 * Clear the authentication token
 */
export function clearAuthToken(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('auth_token');
    console.log('🗑️ Cleared auth token');
  }
  // Also clear any pending token fetch
  tokenFetchPromise = null;
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  if (typeof window !== 'undefined') {
    const hasToken = !!localStorage.getItem('auth_token');
    console.log('🔍 Auth check:', hasToken ? '✅ Authenticated' : '❌ Not authenticated');
    return hasToken;
  }
  return false;
} 