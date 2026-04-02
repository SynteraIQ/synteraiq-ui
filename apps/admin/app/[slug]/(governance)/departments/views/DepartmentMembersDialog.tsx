'use client';

/**
 * Department Members Dialog - Linear Style (Simplified)
 * 
 * Simple, clean interface for managing department members.
 * Following Linear's minimal design principles.
 * Matches UserRolesDialog pattern exactly.
 */

import { useState, useCallback } from 'react';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    Button,
    AsyncSelect,
    type SelectOption,
} from '@synteraiq/design-system';
import { Users, X, Building2 } from 'lucide-react';
import { Department } from '@synteraiq/compliance-iq';
import { useFetchDepartmentMembers } from '@/src/features/platform/departments/api/useFetchDepartmentMembers';
import { useSearchUsers } from '@/src/features/platform/users/api/useSearchUsers';
import { useMutateAssignDepartmentMember } from '@/src/features/platform/departments/api/useMutateAssignDepartmentMember';
import { useMutateRemoveDepartmentMember } from '@/src/features/platform/departments/api/useMutateRemoveDepartmentMember';

interface DepartmentMembersDialogProps {
    department: Department | null;
    isOpen: boolean;
    onClose: () => void;
}

interface DepartmentMembership {
    department_id: string;
    user_id: string;
    role: string;
    user?: {
        id: string;
        full_name?: string;
        email?: string;
    };
}

export const DepartmentMembersDialog = ({ department, isOpen, onClose }: DepartmentMembersDialogProps) => {
    const [selectedUser, setSelectedUser] = useState<string>('');
    const [selectedUserOption, setSelectedUserOption] = useState<SelectOption | null>(null);

    // Fetch department members
    const { data: membersData, isLoading: isLoadingMembers } = useFetchDepartmentMembers(
        department?.id || '',
        !!department && isOpen
    );

    // Search function for AsyncSelect user picker
    const { searchUsers } = useSearchUsers();

    // Mutations
    const assignMutation = useMutateAssignDepartmentMember();
    const removeMutation = useMutateRemoveDepartmentMember();

    // Get current members list and filter search results to exclude already-assigned
    const members = membersData?.items || [];
    const assignedUserIds = new Set(members.map((m: DepartmentMembership) => m.user_id));

    const filteredSearchUsers = useCallback(
        async (term: string): Promise<SelectOption[]> => {
            const results = await searchUsers(term);
            return results.filter((opt) => !assignedUserIds.has(opt.value));
        },
        [searchUsers, assignedUserIds]
    );

    // Handlers
    const handleAssignMember = async () => {
        if (!selectedUser || !department) return;

        await assignMutation.mutateAsync({
            departmentId: department.id,
            userId: selectedUser,
            role: 'member',
        });

        setSelectedUser('');
        setSelectedUserOption(null);
    };

    const handleRemoveMember = (userId: string) => {
        if (!department) return;
        removeMutation.mutate({ departmentId: department.id, userId });
    };

    const handleClose = () => {
        if (!assignMutation.isPending && !removeMutation.isPending) {
            setSelectedUser('');
            setSelectedUserOption(null);
            onClose();
        }
    };

    if (!department) return null;

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[480px]">
                <DialogHeader className="pb-3 border-b">
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-green-100 dark:bg-green-950">
                            <Building2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                        </div>
                        <div className="flex-1">
                            <DialogTitle className="text-sm font-semibold">Manage Members</DialogTitle>
                            <p className="text-xs text-muted-foreground mt-0.5">{department.name}</p>
                        </div>
                    </div>
                </DialogHeader>

                <div className="space-y-3 py-3">
                    {/* Current Members */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between px-0.5">
                            <h4 className="text-xs font-medium text-muted-foreground">
                                Current Members
                            </h4>
                            <span className="text-xs text-muted-foreground/60">
                                {members.length}
                            </span>
                        </div>
                        
                        {isLoadingMembers ? (
                            <div className="text-xs text-muted-foreground py-6 text-center">
                                Loading members...
                            </div>
                        ) : members.length === 0 ? (
                            <div className="text-xs text-muted-foreground/70 py-6 text-center border border-dashed rounded-lg bg-muted/20">
                                No members assigned yet
                            </div>
                        ) : (
                            <div className="space-y-1">
                                {members.map((membership: DepartmentMembership) => {
                                    const user = membership.user;
                                    return (
                                        <div
                                            key={membership.user_id}
                                            className="group flex items-center justify-between px-2.5 py-2 rounded-lg border bg-card hover:bg-accent/50 transition-all"
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                                <div className="flex h-6 w-6 items-center justify-center rounded bg-green-100 dark:bg-green-950 flex-shrink-0">
                                                    <Users className="h-3 w-3 text-green-600 dark:text-green-400" />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-sm font-medium leading-none truncate">
                                                        {user?.full_name || 'Unknown User'}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground/70 mt-0.5 truncate leading-none">
                                                        {user?.email || 'No email'}
                                                    </p>
                                                </div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleRemoveMember(membership.user_id)}
                                                disabled={removeMutation.isPending}
                                                className="h-7 w-7 p-0 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/10 hover:text-destructive"
                                                title="Remove member"
                                            >
                                                <X className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Add Member */}
                    <div className="space-y-2 pt-1 border-t">
                        <h4 className="text-xs font-medium text-muted-foreground px-0.5">
                            Add New Member
                        </h4>
                        <div className="flex gap-2">
                            <div className="flex-1">
                                <AsyncSelect
                                    value={selectedUser}
                                    selectedOption={selectedUserOption}
                                    onValueChange={(value, option) => {
                                        setSelectedUser(value);
                                        setSelectedUserOption(option ?? null);
                                    }}
                                    searchFn={filteredSearchUsers}
                                    placeholder="Search users..."
                                    searchPlaceholder="Type to search users"
                                    minQueryLength={0}
                                    isClearable={false}
                                />
                            </div>
                            <Button
                                onClick={handleAssignMember}
                                disabled={!selectedUser || assignMutation.isPending}
                                size="sm"
                                className="h-8 px-3 text-sm"
                            >
                                {assignMutation.isPending ? 'Adding...' : 'Add'}
                            </Button>
                        </div>
                    </div>
                </div>

                <DialogFooter className="pt-3 border-t">
                    <Button variant="outline" onClick={handleClose} className="h-8 text-sm px-3">
                        Done
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
