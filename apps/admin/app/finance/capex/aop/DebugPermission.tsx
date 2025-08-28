'use client';

import { usePermissionGuard } from '@/src/features/rbac/hooks/usePermissionGuard';
import { useAuth } from '@/lib/auth-context';

export function DebugAOPPermission() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  
  // Check the actual permission
  const createPermission = usePermissionGuard('aop_management', 'create');
  
  return (
    <div className="fixed bottom-4 left-4 bg-white dark:bg-gray-800 border rounded-lg p-4 shadow-lg max-w-md z-50">
      <h3 className="font-bold text-sm mb-2">🔍 AOP Permission Debug</h3>
      <div className="text-xs space-y-1 font-mono">
        <div>Auth Loading: {authLoading ? '⏳ Yes' : '✅ No'}</div>
        <div>Authenticated: {isAuthenticated ? '✅ Yes' : '❌ No'}</div>
        <div>User ID: {user?.user_id || 'null'} → Fallback: user-spg-001</div>
        <div>User Email: {user?.email || 'null'}</div>
        <div className="border-t pt-1 mt-1">
          <div>Module: aop_management</div>
          <div>Action: create</div>
          <div>Permission Loading: {createPermission.loading ? '⏳ Yes' : '✅ No'}</div>
          <div className={createPermission.allowed ? 'text-green-600' : 'text-red-600'}>
            Permission Allowed: {createPermission.allowed ? '✅ Yes' : '❌ No'}
          </div>
          {createPermission.reason && (
            <div className="text-orange-600">Reason: {createPermission.reason}</div>
          )}
          {createPermission.error && (
            <div className="text-red-600">Error: {createPermission.error.message}</div>
          )}
        </div>
      </div>
      <button 
        onClick={() => {
          console.log('Permission Debug:', {
            auth: { user, isAuthenticated, authLoading },
            permission: createPermission
          });
        }}
        className="mt-2 text-xs bg-blue-500 text-white px-2 py-1 rounded"
      >
        Log to Console
      </button>
    </div>
  );
}