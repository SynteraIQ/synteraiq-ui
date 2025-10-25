/**
 * AssignRoleDialog Component
 * 
 * Unified dialog for assigning either platform or business roles to users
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
import { useFetchUsers } from '@/src/features/auth/api/useFetchUsers';
import { useMutateAssignUserRole } from '@/src/features/auth/api/useMutateAssignUserRole';
import { useMutateAssignRole } from '@/src/features/business-roles/api/useMutateAssignRole';
import type { User, Role } from '@synteraiq/compliance-iq';
import type { BusinessRole } from '@/src/features/business-roles/model/types';

interface AssignRoleDialogProps {
  role: Role | BusinessRole | null;
  roleType: 'platform' | 'business';
  isOpen: boolean;
  onClose: () => void;
}

export const AssignRoleDialog = ({ role, roleType, isOpen, onClose }: AssignRoleDialogProps) => {
  const [selectedUser, setSelectedUser] = useState<string>('');

  // Fetch all users
  const { data: usersResponse, isLoading: isLoadingUsers } = useFetchUsers({ page_size: 100 });
  const allUsers = Array.isArray(usersResponse?.data) ? usersResponse.data : [];

  // Mutations
  const assignPlatformMutation = useMutateAssignUserRole();
  const assignBusinessMutation = useMutateAssignRole();

  // Handlers
  const handleAssign = async () => {
    if (!selectedUser || !role) return;

    if (roleType === 'platform') {
      // Assign platform role to user
      await assignPlatformMutation.mutateAsync({
        userId: selectedUser,
        roleId: role.id,
      });
    } else {
      // Assign business role to user
      await assignBusinessMutation.mutateAsync({
        business_role_id: role.id,
        user_id: selectedUser,
        is_primary: false,
      });
    }

    setSelectedUser('');
    onClose();
  };

  const handleClose = () => {
    if (!assignPlatformMutation.isPending && !assignBusinessMutation.isPending) {
      setSelectedUser('');
      onClose();
    }
  };

  if (!role) return null;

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
            Assign {role.name}
          </DialogTitle>
          <p className="text-xs text-muted-foreground mt-1.5">
            <Badge variant="outline" className="text-xs">
              {roleType === 'platform' ? 'Platform Role' : 'Business Role'}
            </Badge>
          </p>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Select User</label>
            <Select value={selectedUser} onValueChange={setSelectedUser} disabled={isLoadingUsers}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder={isLoadingUsers ? "Loading users..." : "Select user to assign..."} />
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
            disabled={!selectedUser || isPending}
            className="h-9 text-sm"
          >
            {isPending ? 'Assigning...' : 'Assign Role'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

