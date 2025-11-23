/**
 * AssignRoleDialog Component
 * 
 * Unified dialog for assigning either platform or business roles to users
 * Lets user select both the role and the user to assign
 */

'use client';

import { useState } from 'react';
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
  Badge
} from '@synteraiq/design-system';
import { Shield, UserCheck } from 'lucide-react';
import { useFetchUsers } from '@/src/features/platform/users/api/use-fetch-users';
import { useFetchRoles } from '@/src/features/platform/auth/api/useFetchRoles';
import { useFetchBusinessRoles } from '@/src/features/platform/business-roles/api/useFetchBusinessRoles';
import { useMutateAssignUserRole } from '@/src/features/platform/users/api/useMutateAssignUserRole';
import { useMutateAssignRole } from '@/src/features/platform/business-roles/api/useMutateAssignRole';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import type { User, Role } from '@synteraiq/compliance-iq';
import type { BusinessRole } from '@/src/features/platform/business-roles/model/types';

interface AssignRoleDialogProps {
  roleType: 'platform' | 'business';
  isOpen: boolean;
  onClose: () => void;
}

export const AssignRoleDialog = ({ roleType, isOpen, onClose }: AssignRoleDialogProps) => {
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<string>('');
  const { user: currentUser } = useAuth();

  // Fetch all users
  const { data: usersResponse, isLoading: isLoadingUsers } = useFetchUsers({ page_size: 100 });
  const allUsers = Array.isArray(usersResponse?.items) ? usersResponse.items : [];

  // Fetch roles based on type
  const { data: rolesResponse, isLoading: isLoadingPlatformRoles } = useFetchRoles({ page_size: 100 });
  const platformRoles = rolesResponse?.items || [];
  
  const { data: businessRolesResponse, isLoading: isLoadingBusinessRoles } = useFetchBusinessRoles({ page_size: 100 });
  const businessRoles = businessRolesResponse?.items || [];

  const roles = roleType === 'platform' ? platformRoles : businessRoles;
  const isLoadingRoles = roleType === 'platform' ? isLoadingPlatformRoles : isLoadingBusinessRoles;

  // Mutations
  const assignPlatformMutation = useMutateAssignUserRole();
  const assignBusinessMutation = useMutateAssignRole();

  // Handlers
  const handleAssign = async () => {
    if (!selectedUser || !selectedRole) return;

    if (roleType === 'platform') {
      // Assign platform role to user
      await assignPlatformMutation.mutateAsync({
        userId: selectedUser,
        roleId: selectedRole,
        accountId: currentUser?.account_id || '',
      });
    } else {
      // Assign business role to user
      await assignBusinessMutation.mutateAsync({
        business_role_id: selectedRole,
        user_id: selectedUser,
        is_primary: false,
      });
    }

    setSelectedUser('');
    setSelectedRole('');
    onClose();
  };

  const handleClose = () => {
    if (!assignPlatformMutation.isPending && !assignBusinessMutation.isPending) {
      setSelectedUser('');
      setSelectedRole('');
      onClose();
    }
  };

  const isPending = assignPlatformMutation.isPending || assignBusinessMutation.isPending;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold flex items-center gap-2">
            <div className={`flex-shrink-0 w-5 h-5 rounded flex items-center justify-center ${
              roleType === 'platform' ? 'bg-cyan-50' : 'bg-teal-50'
            }`}>
              {roleType === 'platform' ? (
                <Shield className="h-3 w-3 text-cyan-600" />
              ) : (
                <UserCheck className="h-3 w-3 text-teal-600" />
              )}
            </div>
            Assign {roleType === 'platform' ? 'Platform' : 'Business'} Role
          </DialogTitle>
          <p className="text-xs text-muted-foreground mt-1.5">
            Select a role and a user to create the assignment
          </p>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          {/* Select Role */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              {roleType === 'platform' ? 'Platform Role' : 'Business Role'}
            </label>
            <Select value={selectedRole} onValueChange={setSelectedRole} disabled={isLoadingRoles}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder={isLoadingRoles ? "Loading roles..." : "Select role..."} />
              </SelectTrigger>
              <SelectContent>
                {roles.map((role: Role | BusinessRole) => (
                  <SelectItem key={role.id} value={role.id} className="text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{role.name}</span>
                      {roleType === 'business' && 'code' in role && (
                        <span className="text-xs text-muted-foreground font-mono">({role.code})</span>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Select User */}
          <div className="space-y-2">
            <label className="text-sm font-medium">User</label>
            <Select value={selectedUser} onValueChange={setSelectedUser} disabled={isLoadingUsers}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder={isLoadingUsers ? "Loading users..." : "Select user..."} />
              </SelectTrigger>
              <SelectContent>
                {allUsers.map((user: User) => (
                  <SelectItem key={user.id} value={user.id} className="text-sm">
                    <div className="flex flex-col">
                      <span className="font-medium">{user.full_name}</span>
                      <span className="text-xs text-muted-foreground">{user.email}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="pt-4 border-t">
          <Button
            variant="outline"
            onClick={handleClose}
            className="h-9 text-sm"
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleAssign}
            disabled={!selectedUser || !selectedRole || isPending}
            className="h-9 text-sm"
          >
            {isPending ? 'Assigning...' : 'Assign Role'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

