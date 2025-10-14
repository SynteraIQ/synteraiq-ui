'use client';

import React from 'react';
import { useAuth } from '@/src/providers/AuthContext';
import { Button } from '@synteraiq/design-system';
import { LogOut } from 'lucide-react';

export function SimpleLogoutTest() {
  const { 
    user, 
    logout, 
    isAzureAuthenticated, 
    isBackendAuthenticated 
  } = useAuth();

  const handleLogout = async () => {
    console.log('[SimpleLogoutTest] Testing logout functionality...');
    try {
      await logout();
      console.log('[SimpleLogoutTest] Logout completed - should redirect to sign-in page');
    } catch (error) {
      console.error('[SimpleLogoutTest] Logout failed:', error);
    }
  };

  return (
    <div className="p-4 border rounded-lg bg-blue-50 m-4">
      <h3 className="text-lg font-semibold mb-4">Simple Logout Test</h3>
      
      {/* Current Status */}
      <div className="mb-4 p-3 bg-white rounded border">
        <h4 className="font-semibold mb-2">Current Status:</h4>
        <div className="space-y-1 text-sm">
          <p><strong>User:</strong> {user ? `${user.first_name} ${user.last_name} (${user.email})` : 'Not logged in'}</p>
          <p><strong>Azure Auth:</strong> {isAzureAuthenticated ? '✅ Yes' : '❌ No'}</p>
          <p><strong>Backend Auth:</strong> {isBackendAuthenticated ? '✅ Yes' : '❌ No'}</p>
        </div>
      </div>

      {/* Test Button */}
      <div className="mb-4">
        <Button
          onClick={handleLogout}
          variant="destructive"
          className="flex items-center gap-2"
        >
          <LogOut className="h-4 w-4" />
          Log out (Test)
        </Button>
      </div>

      {/* Instructions */}
      <div className="p-3 bg-yellow-50 border border-yellow-200 rounded">
        <h4 className="font-semibold text-yellow-800 mb-2">Test Instructions:</h4>
        <div className="text-sm text-yellow-700 space-y-1">
          <p>1. Click the "Log out (Test)" button above</p>
          <p>2. Check the browser console for logout logs</p>
          <p>3. You should be redirected to the sign-in page</p>
          <p>4. For Azure users: You'll be signed out of Microsoft too</p>
          <p>5. For regular users: You'll go directly to sign-in page</p>
        </div>
      </div>
    </div>
  );
}

