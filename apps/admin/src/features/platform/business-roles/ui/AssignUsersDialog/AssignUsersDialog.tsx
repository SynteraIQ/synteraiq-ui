/**
 * AssignUsersDialog Component for Business Roles
 *
 * Wrapper around GenericAssignUsersDialog configured for business roles.
 */

'use client';

import {
  GenericAssignUsersDialog,
  type AssignedItem,
  type AssignedItemUser,
  type FetchAssignedResult,
} from '@/src/features/platform/common/ui/AssignUsersDialog';
import { useFetchRoleMaps } from '../../api/useFetchRoleMaps';
import { useMutateAssignRole } from '../../api/useMutateAssignRole';
import { useMutateRemoveRole } from '../../api/useMutateRemoveRole';
import { useFetchUsers } from '@/src/features/platform/users/api/use-fetch-users';
import { useSearchUsers } from '@/src/features/platform/users/api/useSearchUsers';
import type { BusinessRole } from '../../model/types';
import type { RoleMap } from '../../model/role-map-types';
import type { User } from '@synteraiq/compliance-iq';

interface AssignUsersDialogProps {
  role: BusinessRole | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const AssignUsersDialog = ({ role, open, onOpenChange }: AssignUsersDialogProps) => {
  // Fetch all users (for assigned-list lookup) and provide search function for AsyncSelect
  const { data: usersResponse, isLoading: isLoadingUsers } = useFetchUsers({ page_size: 100 });
  const allUsers = Array.isArray(usersResponse?.items) ? usersResponse.items : [];
  const { searchUsers } = useSearchUsers();

  // Mutations
  const assignMutation = useMutateAssignRole();
  const removeMutation = useMutateRemoveRole();

  // Hook wrapper for fetching role maps
  const useFetchAssigned = (roleId: string, enabled: boolean): FetchAssignedResult => {
    const result = useFetchRoleMaps(roleId, enabled);
    return {
      data: result.data ? { items: result.data.items } : undefined,
      isLoading: result.isLoading,
    };
  };

  // For business roles, the assigned data is { items: RoleMap[] }
  // We cast items to RoleMap[] since FetchAssignedResult uses AssignedItem[] for the generic interface
  const getAssignedItems = (data: FetchAssignedResult['data']): AssignedItem[] => {
    const items = (data?.items || []) as unknown as RoleMap[];
    return items.map((roleMap) => ({
      id: roleMap.id,
      user: roleMap.user,
      user_id: roleMap.user_id,
      is_primary: roleMap.is_primary,
    }));
  };

  const getAssignedUserIds = (items: AssignedItem[]): Set<string> => {
    return new Set(items.map((item) => item.user_id || ''));
  };

  const getUserFromItem = (item: AssignedItem, allUsers: User[]): User | AssignedItemUser | undefined => {
    // Try to get user from item first, then look up in allUsers
    if (item.user) return item.user;
    return allUsers.find((u: User) => u.id === item.user_id);
  };

  const buildAssignPayload = (userId: string, role: BusinessRole) => ({
    business_role_id: role.id,
    user_id: userId,
    is_primary: false,
  });

  const buildRemovePayload = (item: AssignedItem, role: BusinessRole) => ({
    roleMapId: item.id,
    businessRoleId: role.id,
  });

  // Generate subtitle from business role
  const getHeaderSubtitle = (role: BusinessRole) => {
    const parts = [role.code, role.scope].filter(Boolean);
    return parts.join(' • ');
  };

  return (
    <GenericAssignUsersDialog
      role={role}
      open={open}
      onOpenChange={onOpenChange}
      config={{
        headerSubtitle: role ? getHeaderSubtitle(role) : '',
        colorScheme: 'teal',
        showPrimaryBadge: true,
      }}
      useFetchAssigned={useFetchAssigned}
      allUsers={allUsers}
      isLoadingUsers={isLoadingUsers}
      searchUsers={searchUsers}
      assignMutation={assignMutation}
      removeMutation={removeMutation}
      buildAssignPayload={buildAssignPayload}
      buildRemovePayload={buildRemovePayload}
      getAssignedItems={getAssignedItems}
      getAssignedUserIds={getAssignedUserIds}
      getUserFromItem={getUserFromItem}
    />
  );
};
