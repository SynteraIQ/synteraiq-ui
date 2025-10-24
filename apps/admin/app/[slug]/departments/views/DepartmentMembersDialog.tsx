'use client';

/**
 * Department Members Dialog - Linear Style (Simplified)
 * 
 * Simple, clean interface for managing department members.
 * Following Linear's minimal design principles.
 * Matches UserRolesDialog pattern exactly.
 */

import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    Button,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@synteraiq/design-system';
import { Users, X, Building2 } from 'lucide-react';
import { Department } from '@synteraiq/compliance-iq';
import { useFetchDepartmentMembers } from '@/src/features/auth/api/useFetchDepartmentMembers';
import { useFetchUsers } from '@/src/features/users/api/use-fetch-users';
import { useMutateAssignDepartmentMember } from '@/src/features/auth/api/useMutateAssignDepartmentMember';
import { useMutateRemoveDepartmentMember } from '@/src/features/auth/api/useMutateRemoveDepartmentMember';

interface DepartmentMembersDialogProps {
    department: Department | null;
    isOpen: boolean;
    onClose: () => void;
}

interface User {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    full_name: string;
}

interface DepartmentMembership {
    department_id: string;
    user_id: string;
    role: string;
    user?: {
        id: string;
        full_name: string;
        email: string;
    };
}

export const DepartmentMembersDialog = ({ department, isOpen, onClose }: DepartmentMembersDialogProps) => {
    const [selectedUser, setSelectedUser] = useState<string>('');
    const [selectedRole, setSelectedRole] = useState('member');

    // Fetch department members
    const { data: membersData, isLoading: isLoadingMembers } = useFetchDepartmentMembers(
        department?.id || '',
        !!department && isOpen
    );

    // Fetch all users (large page size to get all)
    const { data: usersResponse } = useFetchUsers({ page_size: 1000 });
    const allUsers = Array.isArray(usersResponse?.data) ? usersResponse.data : [];

    // Mutations
    const assignMutation = useMutateAssignDepartmentMember();
    const removeMutation = useMutateRemoveDepartmentMember();

    // Get assigned user IDs
    const members = membersData?.items || [];
    const assignedUserIds = new Set(members.map((m: DepartmentMembership) => m.user_id));

    // Filter available users (not yet assigned)
    const availableUsers = allUsers.filter((user: User) => !assignedUserIds.has(user.id));

    // Handlers
    const handleAssignMember = async () => {
        if (!selectedUser || !department) return;

        await assignMutation.mutateAsync({
            departmentId: department.id,
            userId: selectedUser,
            role: selectedRole,
        });

        setSelectedUser('');
        setSelectedRole('member');
    };

    const handleRemoveMember = (userId: string) => {
        if (!department) return;
        removeMutation.mutate({ departmentId: department.id, userId });
    };

    const handleClose = () => {
        if (!assignMutation.isPending && !removeMutation.isPending) {
            setSelectedUser('');
            setSelectedRole('member');
            onClose();
        }
    };

    // Get user details
    const getUserDetails = (userId: string): User | undefined => {
        return allUsers.find((u: User) => u.id === userId);
    };

    // Role display helper
    const getRoleLabel = (role: string) => {
        const labels: Record<string, string> = {
            lead: 'Lead',
            coordinator: 'Coordinator',
            member: 'Member',
            viewer: 'Viewer',
        };
        return labels[role] || 'Member';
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
                                    const user = membership.user || getUserDetails(membership.user_id);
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
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <p className="text-xs text-muted-foreground/70 truncate leading-none">
                                                            {user?.email || 'No email'}
                                                        </p>
                                                        <span className="text-xs text-muted-foreground/50">•</span>
                                                        <span className="text-xs text-muted-foreground/70">
                                                            {getRoleLabel(membership.role)}
                                                        </span>
                                                    </div>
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
                        {availableUsers.length === 0 ? (
                            <div className="text-xs text-muted-foreground/70 py-3 text-center border border-dashed rounded-lg bg-muted/20">
                                All users are already members
                            </div>
                        ) : (
                            <div className="flex gap-2">
                                <Select value={selectedUser} onValueChange={setSelectedUser}>
                                    <SelectTrigger className="h-8 flex-1 text-sm">
                                        <SelectValue placeholder="Select user..." />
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
                                <Select value={selectedRole} onValueChange={setSelectedRole}>
                                    <SelectTrigger className="h-8 w-28 text-sm">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="member" className="text-sm">Member</SelectItem>
                                        <SelectItem value="lead" className="text-sm">Lead</SelectItem>
                                        <SelectItem value="coordinator" className="text-sm">Coordinator</SelectItem>
                                        <SelectItem value="viewer" className="text-sm">Viewer</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Button
                                    onClick={handleAssignMember}
                                    disabled={!selectedUser || assignMutation.isPending}
                                    size="sm"
                                    className="h-8 px-3 text-sm"
                                >
                                    {assignMutation.isPending ? 'Adding...' : 'Add'}
                                </Button>
                            </div>
                        )}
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
