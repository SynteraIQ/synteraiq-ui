'use client';

import { useAuth } from '@/src/providers/AuthContext';
import { hasRequiredPermissions, type PermissionRequirement } from '@synteraiq/compliance-iq';
import React, { useMemo } from 'react';


export const usePermissions = () => {
  const { user } = useAuth();
  
  // User permissions should be string[] based on the auth model
  const userPermissions = useMemo(() => {
    if (!user?.permissions) {
      return [];
    }
    
    // Permissions should already be strings from the JWT token
    return user.permissions;
  }, [user]);

  const hasPermissions = (requiredPermissions: PermissionRequirement) => {




    const hasUserPermission = hasRequiredPermissions(userPermissions, requiredPermissions);

    if (!hasUserPermission) {
      console.log("User Permissions:", userPermissions);
      console.log("Required Permissions:", requiredPermissions);
    }

    return hasUserPermission;
  };


  /**
   * Component that conditionally renders children based on permissions
   * @param children - The children to render if permissions are met
   * @param requiredPermissions - Permission requirement (string, array, or AND/OR object)
   * @param fallback - Optional component to render when permissions are not met
   * @returns Children if permissions are met, fallback otherwise
   */
  const WithPermissions = ({
    children,
    requiredPermissions,
    fallback = null,
  }: {
    children: React.ReactNode;
    requiredPermissions: PermissionRequirement;
    fallback?: React.ReactNode;
  }) => {
    const { user, isLoadingInitialAuth } = useAuth();

    // Check if user has required permissions using the extracted function
    const hasUserPermission = hasPermissions(requiredPermissions);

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




  return { userPermissions, hasPermissions, WithPermissions };
}


