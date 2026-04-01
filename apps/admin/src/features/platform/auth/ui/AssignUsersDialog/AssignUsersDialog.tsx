/**
 * AssignUsersDialog Component for Platform Roles
 *
 * Wrapper around GenericAssignUsersDialog configured for platform roles.
 */

'use client';

import {
  GenericAssignUsersDialog,
  type AssignedItem,
  type AssignedItemUser,
  type FetchAssignedResult,
} from '@/src/features/platform/common/ui/AssignUsersDialog';
import { useFetchRoleUsers } from '../../api/useFetchRoleUsers';
import { useMutateAssignUserRole } from '@/src/features/platform/users/api/useMutateAssignUserRole';
import { useMutateRemoveUserRole } from '@/src/features/platform/users/api/useMutateRemoveUserRole';
import { useFetchUsers } from '@/src/features/platform/users/api/use-fetch-users';
import { useSearchUsers } from '@/src/features/platform/users/api/useSearchUsers';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import type { Role, User } from '@synteraiq/compliance-iq';

interface AssignUsersDialogProps {
  role: Role | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const AssignUsersDialog = ({ role, open, onOpenChange }: AssignUsersDialogProps) => {
  const { user } = useAuth();
  const accountId = user?.account_id;

  // Fetch all users (for assigned-list lookup) and provide search function for AsyncSelect
  const { data: usersResponse, isLoading: isLoadingUsers } = useFetchUsers({ page_size: 100 });
  const allUsers = Array.isArray(usersResponse?.items) ? usersResponse.items : [];
  const { searchUsers } = useSearchUsers();

  // Mutations
  const assignMutation = useMutateAssignUserRole();
  const removeMutation = useMutateRemoveUserRole();

  // Hook wrapper for fetching assigned users
  const useFetchAssigned = (roleId: string, enabled: boolean): FetchAssignedResult => {
    const result = useFetchRoleUsers(roleId, enabled);
    return {
      data: result.data ? { users: result.data.users } : undefined,
      isLoading: result.isLoading,
    };
  };

  // For platform roles, the assigned data is { users: User[] }
  // We transform users to AssignedItem format
  const getAssignedItems = (data: FetchAssignedResult['data']): AssignedItem[] => {
    const users = data?.users || [];
    return users.map((user: User) => ({
      id: user.id,
      user: user,
      user_id: user.id,
    }));
  };

  const getAssignedUserIds = (items: AssignedItem[]): Set<string> => {
    return new Set(items.map((item) => item.user_id || item.id));
  };

  const getUserFromItem = (item: AssignedItem, _allUsers: User[]): User | AssignedItemUser | undefined => {
    // For platform roles, user is directly on the item
    return item.user;
  };

  const buildAssignPayload = (userId: string, role: Role) => ({
    userId,
    roleId: role.id,
    accountId: accountId || '',
  });

  const buildRemovePayload = (item: AssignedItem, role: Role) => ({
    userId: item.id,
    roleId: role.id,
  });

  return (
    <GenericAssignUsersDialog
      role={role}
      open={open}
      onOpenChange={onOpenChange}
      config={{
        headerSubtitle: 'Platform Role',
        colorScheme: 'green',
        showPrimaryBadge: false,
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
