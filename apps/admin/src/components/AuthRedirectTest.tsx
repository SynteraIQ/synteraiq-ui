'use client';

import React from 'react';
import { useAuth } from '@/src/providers/AuthContext';
import { Button } from '@synteraiq/design-system';
import { useRouter } from 'next/navigation';

export function AuthRedirectTest() {
  const { 
    user, 
    isBackendAuthenticated, 
    isAzureAuthenticated,
    isLoadingInitialAuth 
  } = useAuth();
  const router = useRouter();

  const testRoutes = [
    '/',
    '/finance',
    '/finance/capex/proposals',
    '/rbac',
    '/auth/signin',
    '/auth/signup'
  ];

  const handleRouteTest = (route: string) => {
    console.log(`[AuthRedirectTest] Testing route: ${route}`);
    router.push(route);
  };

  return (
    <div className="p-4 border rounded-lg bg-green-50 m-4">
      <h3 className="text-lg font-semibold mb-4">Authentication Redirect Test</h3>
      
      {/* Current Status */}
      <div className="mb-4 p-3 bg-white rounded border">
        <h4 className="font-semibold mb-2">Current Authentication Status:</h4>
        <div className="space-y-1 text-sm">
          <p><strong>Loading:</strong> {isLoadingInitialAuth ? '⏳ Yes' : '✅ No'}</p>
          <p><strong>User:</strong> {user ? `${user.first_name} ${user.last_name} (${user.email})` : '❌ Not logged in'}</p>
          <p><strong>Backend Auth:</strong> {isBackendAuthenticated ? '✅ Yes' : '❌ No'}</p>
          <p><strong>Azure Auth:</strong> {isAzureAuthenticated ? '✅ Yes' : '❌ No'}</p>
          <p><strong>Account Slug:</strong> {user?.account_slug || '❌ None'}</p>
        </div>
      </div>

      {/* Route Test Buttons */}
      <div className="mb-4">
        <h4 className="font-semibold mb-3">Test Route Redirects:</h4>
        <div className="grid grid-cols-2 gap-2">
          {testRoutes.map((route) => (
            <Button
              key={route}
              onClick={() => handleRouteTest(route)}
              variant="outline"
              size="sm"
              className="text-xs"
            >
              {route === '/' ? 'Root (/)' : route}
            </Button>
          ))}
        </div>
      </div>

      {/* Expected Behavior */}
      <div className="p-3 bg-yellow-50 border border-yellow-200 rounded">
        <h4 className="font-semibold text-yellow-800 mb-2">Expected Behavior:</h4>
        <div className="text-sm text-yellow-700 space-y-1">
          <p><strong>If NOT authenticated:</strong></p>
          <ul className="list-disc list-inside ml-4 space-y-1">
            <li>All protected routes → Redirect to `/auth/signin`</li>
            <li>Auth pages → Stay on auth pages</li>
          </ul>
          
          <p className="mt-2"><strong>If authenticated:</strong></p>
          <ul className="list-disc list-inside ml-4 space-y-1">
            <li>Auth pages → Redirect to `/{'{account_slug}'}` or `/`</li>
            <li>Protected routes → Stay on routes (or redirect to slug version)</li>
          </ul>
        </div>
      </div>

      {/* Middleware Info */}
      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
        <h4 className="font-semibold text-blue-800 mb-2">Middleware Protection:</h4>
        <div className="text-sm text-blue-700 space-y-1">
          <p>• Checks `access_token` cookie for authentication</p>
          <p>• Redirects happen at server level (before page loads)</p>
          <p>• Check browser console for middleware logs</p>
          <p>• Check Network tab for redirect responses (302)</p>
        </div>
      </div>
    </div>
  );
}

