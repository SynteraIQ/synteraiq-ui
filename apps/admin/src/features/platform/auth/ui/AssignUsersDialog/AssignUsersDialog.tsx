/**
 * AssignUsersDialog Component for Platform Roles
 *
 * Assign users to a platform role following Linear-style dialog design
 */

'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@synteraiq/design-system';
import { X, UserCheck } from 'lucide-react';
import { useFetchRoleUsers } from '../../api/useFetchRoleUsers';
import { useMutateAssignUserRole } from '../../api/useMutateAssignUserRole';
import { useMutateRemoveUserRole } from '../../api/useMutateRemoveUserRole';
import { useFetchUsers } from '../../api/useFetchUsers';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import type { Role, User } from '@synteraiq/compliance-iq';

interface AssignUsersDialogProps {
  role: Role | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const AssignUsersDialog = ({ role, open, onOpenChange }: AssignUsersDialogProps) => {
  const [selectedUser, setSelectedUser] = useState<string>('');
  const { user } = useAuth();
  const accountId = user?.account_id;

  // Cleanup state when dialog closes
  useEffect(() => {
    if (!open) {
      setSelectedUser('');
    }
  }, [open]);

  // Fetch users assigned to this role
  const { data: roleUsersData, isLoading: isLoadingRoleUsers } = useFetchRoleUsers(
    role?.id || '',
    !!role && open
  );

  // Fetch all users (max page size is 100)
  const { data: usersResponse, isLoading: isLoadingUsers } = useFetchUsers({ page_size: 100 });
  const allUsers = Array.isArray(usersResponse?.items) ? usersResponse.items : [];

  // Mutations
  const assignMutation = useMutateAssignUserRole();
  const removeMutation = useMutateRemoveUserRole();

  // Get assigned users
  const assignedUsers = roleUsersData?.users || [];
  const assignedUserIds = new Set(assignedUsers.map((u: User) => u.id));

  // Filter available users (not yet assigned)
  const availableUsers = allUsers.filter((user: User) => !assignedUserIds.has(user.id));

  // Debug logging
  console.log('AssignUsersDialog Debug:', {
    roleId: role?.id,
    accountId,
    assignedUsers: assignedUsers.length,
    allUsers: allUsers.length,
    availableUsers: availableUsers.length,
    isLoadingRoleUsers,
    isLoadingUsers
  });

  // Handlers
  const handleAssignRole = async () => {
    if (!selectedUser || !role || !accountId) {
      console.error('Missing required data:', { selectedUser, role: role?.id, accountId });
      return;
    }

    console.log('Assigning role:', { userId: selectedUser, roleId: role.id, accountId });

    try {
      await assignMutation.mutateAsync({
        userId: selectedUser,
        roleId: role.id,
        accountId: accountId,
      });

      setSelectedUser('');
    } catch (error) {
      console.error('Error assigning role:', error);
    }
  };

  const handleRemoveRole = (userId: string) => {
    if (!role) return;
    removeMutation.mutate({
      userId,
      roleId: role.id
    });
  };

  const handleClose = () => {
    if (!assignMutation.isPending && !removeMutation.isPending) {
      onOpenChange(false);
    }
  };

  if (!role) return null;

  return (
    <Dialog open={open} onOpenChange={(open) => {
      // Only allow closing if no mutations are pending
      if (!open && !assignMutation.isPending && !removeMutation.isPending) {
        onOpenChange(false);
      } else if (open) {
        onOpenChange(true);
      }
    }}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold flex items-center gap-2">
            <div className="flex-shrink-0 w-5 h-5 rounded flex items-center justify-center bg-green-50">
              <UserCheck className="h-3 w-3 text-green-600" />
            </div>
            Assign Users to {role.name}
          </DialogTitle>
          <p className="text-xs text-muted-foreground mt-1.5">
            Platform Role
          </p>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          {/* Assigned Users */}
          <div className="space-y-2">
            <h4 className="text-xs font-medium text-muted-foreground px-0.5">
              Assigned Users ({assignedUsers.length})
            </h4>
            {isLoadingRoleUsers ? (
              <div className="text-xs text-muted-foreground py-4 text-center">
                Loading assignments...
              </div>
            ) : assignedUsers.length === 0 ? (
              <div className="text-xs text-muted-foreground py-4 text-center border border-dashed rounded-md">
                No users assigned yet
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[240px] overflow-y-auto pr-1">
                {assignedUsers.map((user: User) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-2.5 rounded-md border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-green-100 flex items-center justify-center">
                        <span className="text-xs font-semibold text-green-700">
                          {user.full_name?.charAt(0).toUpperCase() || user.email.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">{user.full_name}</p>
                        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveRole(user.id)}
                      disabled={removeMutation.isPending}
                      className="h-6 w-6 p-0 hover:bg-destructive/10 hover:text-destructive"
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add User */}
          <div className="space-y-2 pt-1 border-t">
            <h4 className="text-xs font-medium text-muted-foreground px-0.5">
              Add New User
            </h4>
            <div className="flex gap-2">
              <Select value={selectedUser} onValueChange={setSelectedUser} disabled={isLoadingUsers}>
                <SelectTrigger className="h-8 flex-1 text-sm">
                  <SelectValue placeholder={isLoadingUsers ? "Loading users..." : availableUsers.length === 0 ? "All users are assigned" : "Select user..."} />
                </SelectTrigger>
                <SelectContent>
                  {availableUsers.map((user: User) => (
                    <SelectItem key={user.id} value={user.id} className="text-sm">
                      <div className="flex flex-col">
                        <span className="font-medium">{user.full_name}</span>
                        <span className="text-xs text-muted-foreground">{user.email}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                onClick={handleAssignRole}
                disabled={!selectedUser || assignMutation.isPending || isLoadingUsers || availableUsers.length === 0}
                size="sm"
                className="h-8 px-3 text-sm"
              >
                {assignMutation.isPending ? 'Adding...' : 'Add'}
              </Button>
            </div>
          </div>
        </div>

        <DialogFooter className="pt-4 border-t">
          <Button
            variant="outline"
            onClick={handleClose}
            className="h-9 text-sm"
            disabled={assignMutation.isPending || removeMutation.isPending}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
