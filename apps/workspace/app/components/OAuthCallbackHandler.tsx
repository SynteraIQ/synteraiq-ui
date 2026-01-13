'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { toast } from 'sonner';
import { GoogleOAuthService, MicrosoftOAuthService } from '@synteraiq/platform-api';

/**
 * OAuth Callback Handler Component
 * 
 * Handles OAuth callback tokens from URL on any page.
 * Extracts tokens, stores in cookies, and redirects to clean URL.
 */
export function OAuthCallbackHandler() {
  const router = useRouter();

  useEffect(() => {
    // Only run on client side
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    const accessToken = params.get('access_token');
    const refreshToken = params.get('refresh_token');
    const redirectTo = params.get('redirect_to');
    const error = params.get('error');

    // Check if we have OAuth callback parameters
    if (!accessToken && !error) {
      return; // No OAuth callback, exit early
    }

    // Handle error case
    if (error) {
      toast.error('Authentication failed', {
        description: error,
      });
      
      // Clean URL and redirect to login
      const url = new URL(window.location.href);
      url.searchParams.delete('access_token');
      url.searchParams.delete('refresh_token');
      url.searchParams.delete('redirect_to');
      url.searchParams.delete('error');
      url.searchParams.delete('code');
      url.searchParams.delete('state');
      window.history.replaceState({}, '', url.toString());
      
      router.replace('/auth/login');
      return;
    }

    // Handle success case - store tokens
    if (accessToken && refreshToken) {
      Cookies.set('access_token', accessToken, { 
        expires: 7, // 7 days
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
      });
      Cookies.set('refresh_token', refreshToken, { 
        expires: 30, // 30 days
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
      });

      toast.success('Login successful!');
      
      // Determine target path
      let targetPath = '/';
      
      if (redirectTo) {
        try {
          // If redirect_to is a full URL, extract pathname
          const redirectUrl = new URL(redirectTo);
          if (redirectUrl.origin === window.location.origin) {
            targetPath = redirectUrl.pathname;
          }
        } catch {
          // redirect_to is a relative path
          targetPath = redirectTo.startsWith('/') ? redirectTo : `/${redirectTo}`;
        }
      }
      
      // Clean URL parameters first
      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete('access_token');
      cleanUrl.searchParams.delete('refresh_token');
      cleanUrl.searchParams.delete('redirect_to');
      cleanUrl.searchParams.delete('error');
      cleanUrl.searchParams.delete('code');
      cleanUrl.searchParams.delete('state');
      
      // Update URL to clean version, then navigate
      window.history.replaceState({}, '', cleanUrl.pathname);
      router.replace(targetPath);
    }
  }, [router]);

  // This component doesn't render anything
  return null;
}

