'use client';

import { Button } from '@synteraiq/design-system';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { GoogleOAuthService, MicrosoftOAuthService } from '@synteraiq/platform-api';
import Cookies from 'js-cookie';
import { toast } from 'sonner';
import { env, getPublicEnv } from "@/src/config/env";

// OAuth configuration
const getOAuthConfig = () => {
  const apiUrl = (env.API_URL || 'http://localhost:8000').replace(/\/$/, '');
  // Construct API base URL - handle both cases where API_URL includes /api/v1 or not
  const apiBaseUrl = apiUrl.includes('/api/v1') ? apiUrl : `${apiUrl}/api/v1`;
  const baseUrl = typeof window !== 'undefined' 
    ? window.location.origin 
    : 'http://localhost:3002';
  
  return {
    backendUrl: `${apiBaseUrl}/auth/callback`,
    redirectUri: `${baseUrl}/auth/login`,
    // Microsoft-specific config (for MSAL - not used in redirect mode)
    clientId: getPublicEnv("NEXT_PUBLIC_MICROSOFT_CLIENT_ID") || '',
    authority: getPublicEnv("NEXT_PUBLIC_MICROSOFT_TENANT_ID")
      ? `https://login.microsoftonline.com/${getPublicEnv("NEXT_PUBLIC_MICROSOFT_TENANT_ID")}`
      : '',
  };
};

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const config = getOAuthConfig();

  // Initialize OAuth services (using redirect mode, not MSAL)
  const googleService = new GoogleOAuthService({
    ...config,
    clientId: '', // Not needed for redirect mode
  });

  const microsoftService = new MicrosoftOAuthService({
    ...config,
  }, false); // Use redirect mode, not MSAL

  // Handle OAuth callback (tokens in URL)
  useEffect(() => {
    const handleCallback = async () => {
      // Check for Google callback
      const googleCallback = googleService.handleCallback();
      if (googleCallback.accessToken || googleCallback.error) {
        if (googleCallback.error) {
          toast.error('Google login failed', {
            description: googleCallback.error,
          });
          googleService.clearCallbackParams();
          return;
        }

        if (googleCallback.accessToken && googleCallback.refreshToken) {
          // Store tokens in cookies
          Cookies.set('access_token', googleCallback.accessToken, { 
            expires: 7, // 7 days
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
          });
          Cookies.set('refresh_token', googleCallback.refreshToken, { 
            expires: 30, // 30 days
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
          });

          toast.success('Login successful!');
          googleService.clearCallbackParams();
          
          // Redirect to home (chat) page
          const redirectTo = googleCallback.redirectTo || '/';
          router.replace(redirectTo);
        }
        return;
      }

      // Check for Microsoft callback
      const microsoftCallback = microsoftService.handleCallback();
      if (microsoftCallback.accessToken || microsoftCallback.error) {
        if (microsoftCallback.error) {
          toast.error('Microsoft login failed', {
            description: microsoftCallback.error,
          });
          microsoftService.clearCallbackParams();
          return;
        }

        if (microsoftCallback.accessToken && microsoftCallback.refreshToken) {
          // Store tokens in cookies
          Cookies.set('access_token', microsoftCallback.accessToken, { 
            expires: 7,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
          });
          Cookies.set('refresh_token', microsoftCallback.refreshToken, { 
            expires: 30,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
          });

          toast.success('Login successful!');
          microsoftService.clearCallbackParams();
          
          // Redirect to home (chat) page
          const redirectTo = microsoftCallback.redirectTo || '/';
          router.replace(redirectTo);
        }
        return;
      }
    };

    handleCallback();
  }, [router, googleService, microsoftService]);

  const handleGoogleLogin = () => {
    setIsLoading(true);
    try {
      googleService.login('/');
      // Note: login() redirects, so we won't reach here
    } catch (error: any) {
      setIsLoading(false);
      console.error('Google login error:', error);
      toast.error('Google login failed', {
        description: error.message || 'Please try again.',
      });
    }
  };

  const handleMicrosoftLogin = () => {
    setIsLoading(true);
    try {
      microsoftService.login('/');
      // Note: login() redirects, so we won't reach here
    } catch (error: any) {
      setIsLoading(false);
      console.error('Microsoft login error:', error);
      toast.error('Microsoft login failed', {
        description: error.message || 'Please try again.',
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">
              <span className="text-gray-900">syntera</span>
              <span className="text-blue-600">iq</span>
            </h1>
          </div>

          {/* OAuth Buttons */}
          <div className="space-y-4">
            {/* Google Button */}
            <Button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="w-full h-11 bg-white border border-gray-300 hover:bg-gray-50 text-gray-900 font-medium flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </Button>

            {/* Microsoft Button */}
            <Button
              type="button"
              onClick={handleMicrosoftLogin}
              disabled={isLoading}
              className="w-full h-11 bg-white border border-gray-300 hover:bg-gray-50 text-gray-900 font-medium flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 23 23">
                <path fill="#f3f3f3" d="M0 0h23v23H0z"/>
                <path fill="#f35325" d="M1 1h10v10H1z"/>
                <path fill="#81bc06" d="M12 1h10v10H12z"/>
                <path fill="#05a6f0" d="M1 12h10v10H1z"/>
                <path fill="#ffba08" d="M12 12h10v10H12z"/>
              </svg>
              Continue with Microsoft
            </Button>
          </div>

          {/* Footer */}
          <div className="text-center mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-600">
              Powered by{' '}
              <span className="font-semibold text-blue-600">SynteraIQ</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
