'use client';

import { useState, useEffect } from 'react';
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@synteraiq/design-system';
import { Settings, LogOut, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { createFetchClient, createAuthClient } from '@synteraiq/platform-api';
import { env } from "@/src/config/env";

interface UserMenuProps {
  collapsed?: boolean;
}

export function UserMenu({ collapsed = false }: UserMenuProps) {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string>('');

  useEffect(() => {
    // Get user email from auth token or API
    const fetchUserInfo = async () => {
      try {
        const accessToken = Cookies.get('access_token');
        const refreshToken = Cookies.get('refresh_token');
        // Only make the request if we have an access token or refresh token
        if (!accessToken && !refreshToken) {
          return;
        }
        
        const apiUrl = (env.API_URL || 'http://localhost:8000').replace(/\/$/, '');
        // Construct API base URL - handle both cases where API_URL includes /api/v1 or not
        const baseUrl = apiUrl.includes('/api/v1') ? apiUrl : `${apiUrl}/api/v1`;

        // Refresh token function
        const refreshAccessToken = async (): Promise<string | null> => {
          try {
            const refreshTokenValue = Cookies.get('refresh_token');
            if (!refreshTokenValue) {
              return null;
            }

            const response = await fetch(`${baseUrl}/auth/refresh`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ refresh_token: refreshTokenValue }),
              credentials: 'include',
            });

            if (!response.ok) {
              return null;
            }

            const data = await response.json();
            const newAccessToken = data?.access_token;

            if (newAccessToken) {
              Cookies.set('access_token', newAccessToken, {
                expires: 7,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
              });
              return newAccessToken;
            }

            return null;
          } catch (error) {
            console.error('Token refresh error:', error);
            return null;
          }
        };
        
        // Use platform-api's createFetchClient and createAuthClient
        const fetchClient = createFetchClient({
          apiUrl: baseUrl,
          enableRetry: true,
          maxRetries: 1,
          getAuthToken: () => Cookies.get('access_token') || null,
          refreshToken: refreshAccessToken,
          onAuthError: () => {
            // Redirect to login on auth error (after refresh fails)
            router.push('/auth/login');
          },
        });
        
        const authClient = createAuthClient(fetchClient);
        const userData = await authClient.getAuthMe();
        
        // Extract email from response
        setUserEmail(userData.email || '');
      } catch (error) {
        console.error('Failed to fetch user info:', error);
      }
    };
    fetchUserInfo();
  }, [router]);

  const handleLogout = () => {
    Cookies.remove('access_token');
    Cookies.remove('refresh_token');
    router.push('/auth/login');
  };

  const getInitials = (email: string) => {
    if (!email) return 'U';
    const parts = email.split('@')[0].split('.');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return email[0].toUpperCase();
  };

  if (collapsed) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-lg hover:bg-gray-800 text-gray-300"
            title={userEmail || 'User menu'}
          >
            <div className="h-7 w-7 rounded-full bg-gray-700 flex items-center justify-center text-xs font-medium text-gray-300">
              {getInitials(userEmail)}
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 bg-gray-800 border-gray-700">
          <DropdownMenuItem onClick={() => router.push('/apps')} className="text-gray-300 hover:bg-gray-700">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </DropdownMenuItem>
          <DropdownMenuSeparator className="bg-gray-700" />
          <DropdownMenuItem onClick={handleLogout} className="text-gray-300 hover:bg-gray-700">
            <LogOut className="h-4 w-4 mr-2" />
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="w-full justify-start h-10 px-3 hover:bg-gray-800 text-gray-300"
        >
          <div className="h-8 w-8 rounded-full bg-gray-700 flex items-center justify-center text-xs font-medium text-gray-300 mr-3">
            {getInitials(userEmail)}
          </div>
          <div className="flex-1 text-left">
            <div className="text-sm font-medium text-gray-200 truncate">
              {userEmail || 'User'}
            </div>
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 bg-gray-800 border-gray-700">
        <DropdownMenuItem onClick={() => router.push('/apps')} className="text-gray-300 hover:bg-gray-700">
          <Settings className="h-4 w-4 mr-2" />
          Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-gray-700" />
        <DropdownMenuItem onClick={handleLogout} className="text-gray-300 hover:bg-gray-700">
          <LogOut className="h-4 w-4 mr-2" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

