import { useMemo } from 'react';
import { useFetchPermissionCatalog } from '../api/use-fetch-permission-catalog';
import type { Permission, PermissionGroup } from '../model/permission-catalog-types';

/**
 * Hook that provides utilities for working with the permissions catalog
 */
export const usePermissionCatalog = () => {
  const { data, isLoading, error, refetch } = useFetchPermissionCatalog();

  // Get all permissions as a flat array
  const allPermissions = useMemo(() => {
    if (!data?.data?.permissions) return [];

    const permissions: Permission[] = [];
    Object.values(data.data.permissions).forEach((group) => {
      permissions.push(...group.permissions);
    });

    return permissions;
  }, [data]);

  // Get permissions by category
  const getPermissionsByCategory = (category: string): Permission[] => {
    if (!data?.data?.permissions?.[category]) return [];
    return data.data.permissions[category].permissions;
  };

  // Get permission by key (id)
  const getPermissionByKey = (key: string): Permission | undefined => {
    return allPermissions.find(p => p.id === key || p.key === key);
  };


  // Get all categories sorted by order
  const sortedCategories = useMemo(() => {
    if (!data?.data?.permissions) return [];

    return Object.entries(data.data.permissions)
      .sort((a, b) => a[1].order - b[1].order)
      .map(([key, group]) => ({
        key,
        ...group
      }));
  }, [data]);

  // Check if a permission has dependencies
  const hasPermissionDependencies = (permissionKey: string): boolean => {
    const permission = getPermissionByKey(permissionKey);
    return permission ? (permission.dependencies?.length || 0) > 0 : false;
  };

  // Get all permissions that depend on a given permission
  const getDependentPermissions = (permissionKey: string): Permission[] => {
    return allPermissions.filter(p => p.dependencies?.includes(permissionKey) || false);
  };

  // Get all permissions implied by a given permission
  const getImpliedPermissions = (permissionKey: string): Permission[] => {
    const permission = getPermissionByKey(permissionKey);
    if (!permission || !permission.implies || permission.implies.length === 0) return [];

    return permission.implies
      .map(key => getPermissionByKey(key))
      .filter((p): p is Permission => p !== undefined);
  };

  // Search permissions by name or description
  const searchPermissions = (query: string): Permission[] => {
    const lowercaseQuery = query.toLowerCase();
    return allPermissions.filter(p =>
      p.name.toLowerCase().includes(lowercaseQuery) ||
      p.description.toLowerCase().includes(lowercaseQuery) ||
      p.id.toLowerCase().includes(lowercaseQuery) ||
      (p.key?.toLowerCase().includes(lowercaseQuery) || false)
    );
  };

  return {
    // Data
    data: data?.data,
    summary: data?.data?.summary,
    isLoading,
    error,
    refetch,

    // Utilities
    allPermissions,
    sortedCategories,

    // Functions
    getPermissionsByCategory,
    getPermissionByKey,
    hasPermissionDependencies,
    getDependentPermissions,
    getImpliedPermissions,
    searchPermissions,
  };
};