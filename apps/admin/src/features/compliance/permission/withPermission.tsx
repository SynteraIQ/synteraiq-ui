'use client';

import React, { ComponentType, useEffect } from 'react';
import { useAuth } from '@/src/providers/AuthContext';
import { hasRequiredPermissions, type PermissionRequirement } from '@synteraiq/compliance-iq';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

/**
 * Check if user has required permissions
 * @param user - User object from auth context
 * @param requiredPermissions - Permission requirement (string, array, or AND/OR object)
 * @returns Boolean indicating if user has permissions
 */
export function hasPermission(
  user: any,
  requiredPermissions: PermissionRequirement
): boolean {
  // Get user permissions from auth context
  const userPermissions = user?.permissions || [];

  // Check if user has required permissions
  return hasRequiredPermissions(
    userPermissions,
    requiredPermissions
  );
}


/**
 * Higher Order Component that checks if user has required permissions
 * @param Component - The component to wrap
 * @param requiredPermissions - Permission requirement (string, array, or AND/OR object)
 * @returns Wrapped component that only renders if user has permissions
 */
export function withPermission<P extends object>(
  Component: ComponentType<P>,
  requiredPermissions: PermissionRequirement
) {
  const WrappedComponent = (props: P) => {
    const { user, isLoadingInitialAuth } = useAuth();
    const router = useRouter();

    // Check if user has required permissions using the extracted function
    const hasUserPermission = hasPermission(user, requiredPermissions);



    useEffect(() => {
      // Don't redirect while auth is still loading
      if (isLoadingInitialAuth) {
        return;
      }

      if (!hasUserPermission) {
        toast.error('You do not have permission to access this page');
        // Try to go back, if no history, go to home

        router.push('/');
      }
    }, [hasUserPermission, isLoadingInitialAuth, router]);

    // Don't render if no permission
    if (!hasUserPermission) {
      return null;
    }

    return <Component {...props} />;
  };

  WrappedComponent.displayName = `withPermission(${Component.displayName || Component.name})`;

  return WrappedComponent;
}

/**
 * Component that conditionally renders children based on permissions
 * @param children - The children to render if permissions are met
 * @param requiredPermissions - Permission requirement (string, array, or AND/OR object)
 * @param fallback - Optional component to render when permissions are not met
 * @returns Children if permissions are met, fallback otherwise
 */
export function WithPermission({
  children,
  requiredPermissions,
  fallback = null,
}: {
  children: React.ReactNode;
  requiredPermissions: PermissionRequirement;
  fallback?: React.ReactNode;
}) {
  const { user, isLoadingInitialAuth } = useAuth();

  // Check if user has required permissions using the extracted function
  const hasUserPermission = hasPermission(user, requiredPermissions);

  // While loading, don't render anything
  if (isLoadingInitialAuth) {
    return null;
  }

  // If has permission, render children
  if (hasUserPermission) {
    return <>{children}</>;
  }

  // Otherwise, render fallback
  return <>{fallback}</>;
}