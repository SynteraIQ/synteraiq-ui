/**
 * GenericAssignUsersDialog Component
 *
 * A reusable dialog for assigning users to roles (platform or business).
 * Accepts configuration props to customize behavior for different role types.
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
  Badge,
} from '@synteraiq/design-system';
import { X, UserCheck } from 'lucide-react';
import type { User } from '@synteraiq/compliance-iq';

// Generic role interface - any role type must have at least id and name
export interface BaseRole {
  id: string;
  name: string;
}

// Minimal user info needed for display in the dialog
export interface AssignedItemUser {
  id: string;
  full_name?: string;
  email: string;
}

// Assigned item can be a User directly or an object with user data
export interface AssignedItem {
  id: string;
  user?: User | AssignedItemUser;
  user_id?: string;
  is_primary?: boolean;
}

// Configuration for the dialog appearance and behavior
export interface AssignUsersDialogConfig {
  /** Subtitle text or function to generate it from role */
  headerSubtitle?: string | ((role: BaseRole) => string);
  /** Color scheme for icons and avatars */
  colorScheme?: 'green' | 'teal';
  /** Whether to show the primary badge */
  showPrimaryBadge?: boolean;
}

// Hook result types
export interface FetchAssignedResult {
  data: { items?: AssignedItem[]; users?: User[] } | undefined;
  isLoading: boolean;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface MutationResult<TPayload = any> {
  mutateAsync: (payload: TPayload) => Promise<unknown>;
  mutate: (payload: TPayload) => void;
  isPending: boolean;
}

export interface GenericAssignUsersDialogProps<TRole extends BaseRole> {
  role: TRole | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;

  // Configuration
  config?: AssignUsersDialogConfig;

  // Data hooks
  useFetchAssigned: (roleId: string, enabled: boolean) => FetchAssignedResult;
  allUsers: User[];
  isLoadingUsers: boolean;

  // Mutations
  assignMutation: MutationResult;
  removeMutation: MutationResult;

  // Payload builders
  buildAssignPayload: (userId: string, role: TRole) => Record<string, unknown>;
  buildRemovePayload: (item: AssignedItem, role: TRole) => Record<string, unknown>;

  // Data extractors
  getAssignedItems: (data: FetchAssignedResult['data']) => AssignedItem[];
  getAssignedUserIds: (items: AssignedItem[]) => Set<string>;
  getUserFromItem: (item: AssignedItem, allUsers: User[]) => User | AssignedItemUser | undefined;
}

export function GenericAssignUsersDialog<TRole extends BaseRole>({
  role,
  open,
  onOpenChange,
  config = {},
  useFetchAssigned,
  allUsers,
  isLoadingUsers,
  assignMutation,
  removeMutation,
  buildAssignPayload,
  buildRemovePayload,
  getAssignedItems,
  getAssignedUserIds,
  getUserFromItem,
}: GenericAssignUsersDialogProps<TRole>) {
  const [selectedUser, setSelectedUser] = useState<string>('');

  const {
    headerSubtitle,
    colorScheme = 'green',
    showPrimaryBadge = false,
  } = config;

  // Color classes based on scheme
  const colors = {
    green: {
      iconBg: 'bg-green-50',
      iconText: 'text-green-600',
      avatarBg: 'bg-green-100',
      avatarText: 'text-green-700',
    },
    teal: {
      iconBg: 'bg-teal-50',
      iconText: 'text-teal-600',
      avatarBg: 'bg-teal-100',
      avatarText: 'text-teal-700',
    },
  }[colorScheme];

  // Cleanup state when dialog closes
  useEffect(() => {
    if (!open) {
      setSelectedUser('');
    }
  }, [open]);

  // Fetch assigned users/items
  const { data: assignedData, isLoading: isLoadingAssigned } = useFetchAssigned(
    role?.id || '',
    !!role && open
  );

  // Get assigned items and filter available users
  const assignedItems = getAssignedItems(assignedData);
  const assignedUserIds = getAssignedUserIds(assignedItems);
  const availableUsers = allUsers.filter((user: User) => !assignedUserIds.has(user.id));

  // Handlers
  const handleAssign = async () => {
    if (!selectedUser || !role) return;

    await assignMutation.mutateAsync(buildAssignPayload(selectedUser, role));
    setSelectedUser('');
  };

  const handleRemove = (item: AssignedItem) => {
    if (!role) return;
    removeMutation.mutate(buildRemovePayload(item, role));
  };

  const handleClose = () => {
    if (!assignMutation.isPending && !removeMutation.isPending) {
      onOpenChange(false);
    }
  };

  // Get subtitle text
  const getSubtitle = (): string => {
    if (!role) return '';
    if (typeof headerSubtitle === 'function') {
      return headerSubtitle(role);
    }
    return headerSubtitle || '';
  };

  if (!role) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen && !assignMutation.isPending && !removeMutation.isPending) {
          onOpenChange(false);
        } else if (isOpen) {
          onOpenChange(true);
        }
      }}
    >
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold flex items-center gap-2">
            <div className={`flex-shrink-0 w-5 h-5 rounded flex items-center justify-center ${colors.iconBg}`}>
              <UserCheck className={`h-3 w-3 ${colors.iconText}`} />
            </div>
            Assign Users to {role.name}
          </DialogTitle>
          {getSubtitle() && (
            <p className="text-xs text-muted-foreground mt-1.5">{getSubtitle()}</p>
          )}
        </DialogHeader>

        <div className="space-y-4 pt-4">
          {/* Assigned Users */}
          <div className="space-y-2">
            <h4 className="text-xs font-medium text-muted-foreground px-0.5">
              Assigned Users ({assignedItems.length})
            </h4>
            {isLoadingAssigned ? (
              <div className="text-xs text-muted-foreground py-4 text-center">
                Loading assignments...
              </div>
            ) : assignedItems.length === 0 ? (
              <div className="text-xs text-muted-foreground py-4 text-center border border-dashed rounded-md">
                No users assigned yet
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[240px] overflow-y-auto pr-1">
                {assignedItems.map((item: AssignedItem) => {
                  const user = getUserFromItem(item, allUsers);
                  if (!user) return null;

                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-2.5 rounded-md border bg-card hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div className={`flex-shrink-0 w-7 h-7 rounded-full ${colors.avatarBg} flex items-center justify-center`}>
                          <span className={`text-xs font-semibold ${colors.avatarText}`}>
                            {user.full_name?.charAt(0).toUpperCase() || user.email.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">{user.full_name}</p>
                          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                        </div>
                        {showPrimaryBadge && item.is_primary && (
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                            Primary
                          </Badge>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemove(item)}
                        disabled={removeMutation.isPending}
                        className="h-6 w-6 p-0 hover:bg-destructive/10 hover:text-destructive"
                      >
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Add User */}
          <div className="space-y-2 pt-1 border-t">
            <h4 className="text-xs font-medium text-muted-foreground px-0.5">Add New User</h4>
            <div className="flex gap-2">
              <Select value={selectedUser} onValueChange={setSelectedUser} disabled={isLoadingUsers}>
                <SelectTrigger className="h-8 flex-1 text-sm">
                  <SelectValue
                    placeholder={
                      isLoadingUsers
                        ? 'Loading users...'
                        : availableUsers.length === 0
                          ? 'All users are assigned'
                          : 'Select user...'
                    }
                  />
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
                onClick={handleAssign}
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
}
