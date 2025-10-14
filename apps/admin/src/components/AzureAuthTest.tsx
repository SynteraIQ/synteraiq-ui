/**
 * Step 5: Azure Auth Test Component
 * 
 * Simple component to test Azure authentication
 */

'use client';

import React from 'react';
import { useAzureAuth } from '@/src/hooks/useAzureAuth';

export function AzureAuthTest() {
  const { 
    user, 
    isAuthenticated, 
    isBackendAuthenticated,
    backendTokens,
    isLoading, 
    error, 
    login, 
    logout, 
    clearError,
    getBackendAccessToken,
    msalInProgress 
  } = useAzureAuth();

  return (
    <div className="p-4 border rounded-lg bg-gray-50 m-4">
      <h3 className="text-lg font-semibold mb-4">Azure Auth Test</h3>
      
      {/* Status */}
      <div className="mb-4">
        <p><strong>Azure Status:</strong> {isAuthenticated ? '✅ Authenticated' : '❌ Not Authenticated'}</p>
        <p><strong>Backend Status:</strong> {isBackendAuthenticated ? '✅ Registered & Authenticated' : (isAuthenticated ? '⚠️ Azure OK, Not Registered' : '❌ Not Authenticated')}</p>
        <p><strong>Loading:</strong> {isLoading ? 'Yes' : 'No'}</p>
        <p><strong>MSAL In Progress:</strong> {msalInProgress}</p>
        <p><strong>Current Path:</strong> {window.location.pathname}</p>
        <p><strong>Should Redirect:</strong> {
          isBackendAuthenticated && window.location.pathname.startsWith('/auth') ? 'Yes (to dashboard)' : 
          (isAuthenticated && !isBackendAuthenticated && window.location.pathname.startsWith('/auth/signin') ? 'Yes (to signup)' : 'No')
        }</p>
        {backendTokens && (
          <p><strong>Backend Token:</strong> {backendTokens.access_token.substring(0, 20)}...</p>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 p-2 bg-red-100 border border-red-400 rounded text-red-700">
          <p><strong>Error:</strong> {error}</p>
          <button 
            onClick={clearError}
            className="mt-2 px-3 py-1 bg-red-200 hover:bg-red-300 rounded text-sm"
          >
            Clear Error
          </button>
        </div>
      )}

      {/* User Info */}
      {user && (
        <div className="mb-4 p-3 bg-green-100 border border-green-400 rounded">
          <h4 className="font-semibold text-green-800 mb-2">User Info:</h4>
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>ID:</strong> {user.id}</p>
          <p><strong>Tenant:</strong> {user.tenantId}</p>
          {user.first_name && <p><strong>First Name:</strong> {user.first_name}</p>}
          {user.last_name && <p><strong>Last Name:</strong> {user.last_name}</p>}
          {user.account_slug && <p><strong>Account Slug:</strong> {user.account_slug}</p>}
          {user.account_name && <p><strong>Account Name:</strong> {user.account_name}</p>}
          {user.account_status && <p><strong>Account Status:</strong> {user.account_status}</p>}
          {user.roles && user.roles.length > 0 && (
            <p><strong>Roles:</strong> {user.roles.join(', ')}</p>
          )}
          {user.permissions && user.permissions.length > 0 && (
            <p><strong>Permissions:</strong> {user.permissions.join(', ')}</p>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="space-x-2">
        {!isAuthenticated ? (
          <button 
            onClick={login}
            disabled={isLoading}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white rounded"
          >
            {isLoading ? 'Logging in...' : 'Login with Azure'}
          </button>
        ) : (
          <button 
            onClick={logout}
            disabled={isLoading}
            className="px-4 py-2 bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white rounded"
          >
            {isLoading ? 'Logging out...' : 'Logout'}
          </button>
        )}
      </div>
    </div>
  );
}

