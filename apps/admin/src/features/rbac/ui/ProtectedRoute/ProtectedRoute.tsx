'use client';

import React, { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, AlertTriangle, ArrowLeft, Home, Loader2 } from 'lucide-react';
import { Button } from '@synteraiq/design-system';
import { usePermissionGuard, useMultiplePermissions, PermissionContext } from '../../hooks/usePermissionGuard';
import { ModuleType, ActionType } from '../../model/types';

interface ProtectedRouteProps {
  /** The content to render if access is granted */
  children: ReactNode;
  
  /** Required module permission */
  requiredModule: ModuleType;
  
  /** Required action permission */
  requiredAction: ActionType;
  
  /** Additional context for permission check */
  context?: PermissionContext;
  
  /** Custom unauthorized component */
  unauthorizedComponent?: ReactNode;
  
  /** Custom loading component */
  loadingComponent?: ReactNode;
  
  /** Redirect URL when access is denied (optional) */
  redirectTo?: string;
  
  /** Current user ID override */
  currentUserId?: string;
  
  /** Page title for unauthorized page */
  pageTitle?: string;
  
  /** Page description for unauthorized page */
  pageDescription?: string;
}

/**
 * Protected Route component for page-level access control
 * 
 * Usage:
 * <ProtectedRoute 
 *   requiredModule="user_management" 
 *   requiredAction="read"
 * >
 *   <UserManagementPage />
 * </ProtectedRoute>
 */
export function ProtectedRoute({
  children,
  requiredModule,
  requiredAction,
  context,
  unauthorizedComponent,
  loadingComponent,
  redirectTo,
  currentUserId,
  pageTitle = 'Access Restricted',
  pageDescription = 'You do not have permission to access this page.'
}: ProtectedRouteProps) {
  const router = useRouter();
  const { allowed, loading, reason, error } = usePermissionGuard(
    requiredModule,
    requiredAction,
    context,
    { currentUserId }
  );

  // Handle loading state
  if (loading) {
    if (loadingComponent) {
      return <>{loadingComponent}</>;
    }
    
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <div className="text-center">
          <h2 className="text-lg font-semibold mb-2">Verifying Access</h2>
          <p className="text-muted-foreground">Checking your permissions...</p>
        </div>
      </div>
    );
  }

  // Handle error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <AlertTriangle className="h-12 w-12 text-destructive" />
        <div className="text-center max-w-md">
          <h2 className="text-lg font-semibold mb-2">Permission Check Failed</h2>
          <p className="text-muted-foreground mb-4">
            We couldn't verify your access permissions. Please try refreshing the page.
          </p>
          <div className="flex gap-2 justify-center">
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Button>
            <Button onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Access granted
  if (allowed) {
    return <>{children}</>;
  }

  // Access denied - handle redirect
  if (redirectTo) {
    router.push(redirectTo);
    return null;
  }

  // Access denied - show unauthorized component
  if (unauthorizedComponent) {
    return <>{unauthorizedComponent}</>;
  }

  // Default unauthorized page
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
      <div className="flex items-center justify-center w-16 h-16 bg-muted rounded-full">
        <Shield className="h-8 w-8 text-muted-foreground" />
      </div>
      
      <div className="text-center max-w-md">
        <h1 className="text-2xl font-bold mb-2">{pageTitle}</h1>
        <p className="text-muted-foreground mb-4">{pageDescription}</p>
        
        {reason && (
          <div className="mb-4 p-3 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              <strong>Reason:</strong> {reason}
            </p>
          </div>
        )}
        
        <div className="flex gap-2 justify-center">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go Back
          </Button>
          <Button onClick={() => router.push('/')}>
            <Home className="h-4 w-4 mr-2" />
            Go Home
          </Button>
        </div>
      </div>
    </div>
  );
}

/**
 * Multi-permission protected route
 * Requires ALL specified permissions to grant access
 */
interface MultiPermissionRouteProps {
  children: ReactNode;
  requiredPermissions: Array<{
    module: ModuleType;
    action: ActionType;
    context?: PermissionContext;
  }>;
  currentUserId?: string;
  unauthorizedComponent?: ReactNode;
  loadingComponent?: ReactNode;
  pageTitle?: string;
  pageDescription?: string;
}

export function MultiPermissionRoute({
  children,
  requiredPermissions,
  currentUserId,
  unauthorizedComponent,
  loadingComponent,
  pageTitle = 'Insufficient Permissions',
  pageDescription = 'You need additional permissions to access this page.'
}: MultiPermissionRouteProps) {
  const permissionChecks = requiredPermissions.map((perm, index) => ({
    key: `perm-${index}`,
    module: perm.module,
    action: perm.action,
    context: perm.context
  }));

  const { permissions, loading, error } = useMultiplePermissions(permissionChecks, currentUserId);
  
  const allAllowed = Object.values(permissions).every(perm => perm.allowed);
  const hasError = Object.values(permissions).some(perm => perm.error);
  const deniedReasons = Object.values(permissions)
    .filter(perm => !perm.allowed && perm.reason)
    .map(perm => perm.reason);

  if (loading) {
    if (loadingComponent) {
      return <>{loadingComponent}</>;
    }
    
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <div className="text-center">
          <h2 className="text-lg font-semibold mb-2">Verifying Permissions</h2>
          <p className="text-muted-foreground">
            Checking {requiredPermissions.length} permission(s)...
          </p>
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <AlertTriangle className="h-12 w-12 text-destructive" />
        <div className="text-center max-w-md">
          <h2 className="text-lg font-semibold mb-2">Permission Check Failed</h2>
          <p className="text-muted-foreground">
            We couldn't verify all required permissions.
          </p>
        </div>
      </div>
    );
  }

  if (allAllowed) {
    return <>{children}</>;
  }

  if (unauthorizedComponent) {
    return <>{unauthorizedComponent}</>;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
      <div className="flex items-center justify-center w-16 h-16 bg-muted rounded-full">
        <Shield className="h-8 w-8 text-muted-foreground" />
      </div>
      
      <div className="text-center max-w-md">
        <h1 className="text-2xl font-bold mb-2">{pageTitle}</h1>
        <p className="text-muted-foreground mb-4">{pageDescription}</p>
        
        {deniedReasons.length > 0 && (
          <div className="mb-4 p-3 bg-muted rounded-lg text-left">
            <p className="text-sm font-medium mb-2">Missing permissions:</p>
            <ul className="text-sm text-muted-foreground space-y-1">
              {deniedReasons.map((reason, index) => (
                <li key={index}>• {reason}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Role-based route protection
 * Simpler interface for common role-based access patterns
 */
interface RoleProtectedRouteProps {
  children: ReactNode;
  allowedRoles: string[];
  currentUserRole?: string;
  unauthorizedComponent?: ReactNode;
  loadingComponent?: ReactNode;
}

export function RoleProtectedRoute({
  children,
  allowedRoles,
  currentUserRole,
  unauthorizedComponent,
  loadingComponent
}: RoleProtectedRouteProps) {
  // Mock role lookup - in real app, this would come from user context
  const mockUserRoles: Record<string, string> = {
    'user-ceo-001': 'CEO',
    'user-dy-ceo-001': 'Deputy CEO',
    'user-gm-fin-001': 'GM/VP/EVP',
    'user-spg-001': 'SPG Team/Assistant Admin',
    'user-init-fin-001': 'Initiator (Department)',
    'user-sysadmin-001': 'System Admin (IT)'
  };

  const userRole = currentUserRole || mockUserRoles['user-spg-001'] || 'Initiator (Department)';
  const hasAccess = allowedRoles.includes(userRole);

  if (!hasAccess) {
    if (unauthorizedComponent) {
      return <>{unauthorizedComponent}</>;
    }
    
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <div className="flex items-center justify-center w-16 h-16 bg-muted rounded-full">
          <Shield className="h-8 w-8 text-muted-foreground" />
        </div>
        
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold mb-2">Role Access Required</h1>
          <p className="text-muted-foreground mb-4">
            This page is restricted to specific roles.
          </p>
          
          <div className="mb-4 p-3 bg-muted rounded-lg">
            <p className="text-sm">
              <strong>Your role:</strong> {userRole}
            </p>
            <p className="text-sm">
              <strong>Required roles:</strong> {allowedRoles.join(', ')}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}