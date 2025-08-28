'use client';

import { usePermissionGuard } from '@/src/features/rbac/hooks/usePermissionGuard';
import { useAuth } from '@/lib/auth-context';
import { useMyPermissions } from '@/src/features/rbac/api/useMyPermissions';

export function DebugAOPPermission() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  
  // Check the actual permission
  const createPermission = usePermissionGuard('aop_management', 'create');
  
  // Get all user permissions
  const { data: myPermissions = [], isLoading: permissionsLoading } = useMyPermissions();
  
  // Also check with UI_PERMISSIONS to see if that's the issue
  const { UI_PERMISSIONS } = require('@/src/features/rbac/config/permissions');
  const permissionConfig = UI_PERMISSIONS.AOP.CREATE;
  
  // Check if user has aop.create in their permissions list
  const hasAopCreate = myPermissions.some(p => p.permission_key === 'aop.create');
  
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
        <div className="border-t pt-1 mt-1 text-yellow-600">
          <div>Permission Config:</div>
          <div>Module: {permissionConfig?.module}</div>
          <div>Action: {permissionConfig?.action}</div>
        </div>
        <div className="border-t pt-1 mt-1 text-blue-600">
          <div>My Permissions ({myPermissions.length} total):</div>
          <div>Has aop.create: {hasAopCreate ? '✅ Yes' : '❌ No'}</div>
          {permissionsLoading && <div>Loading permissions...</div>}
          <details className="mt-1">
            <summary className="cursor-pointer text-xs">Show AOP permissions</summary>
            <div className="text-xs mt-1 max-h-20 overflow-y-auto">
              {myPermissions
                .filter(p => p.permission_key?.includes('aop') || p.permission_key?.includes('AOP'))
                .map(p => (
                  <div key={p.permission_key}>• {p.permission_key}</div>
                ))}
              {myPermissions.filter(p => p.permission_key?.includes('aop') || p.permission_key?.includes('AOP')).length === 0 && (
                <div className="text-gray-500">No AOP permissions found</div>
              )}
            </div>
          </details>
        </div>
      </div>
      <button 
        onClick={() => {
          console.log('Permission Debug:', {
            auth: { user, isAuthenticated, authLoading },
            permission: createPermission,
            config: permissionConfig,
            rawResult: createPermission,
            myPermissions: myPermissions,
            aopPermissions: myPermissions.filter(p => 
              p.permission_key?.toLowerCase().includes('aop') || 
              p.permission_key?.toLowerCase().includes('capex')
            )
          });
          // Force a refetch
          window.location.reload();
        }}
        className="mt-2 text-xs bg-blue-500 text-white px-2 py-1 rounded"
      >
        Log & Refresh
      </button>
    </div>
  );
}