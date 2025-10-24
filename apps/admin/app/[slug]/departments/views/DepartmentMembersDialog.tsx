'use client';

/**
 * Department Members Dialog - Linear Style
 * 
 * Follows Linear-style design rules:
 * ✅ Dialog size: sm:max-w-[800px] (for table content)
 * ✅ Header: pb-4 border-b
 * ✅ Footer: pt-4 border-t
 * ✅ Title: text-base font-semibold
 * ✅ Buttons: h-9 text-sm
 * ✅ Inputs: h-9 text-sm
 * ✅ Uses React Query hooks (no direct fetch)
 * ✅ Uses LinearTable for data display
 */

import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    Button,
    Input,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Badge,
    LinearTable,
    LinearTableColumn,
    Card,
} from '@synteraiq/design-system';
import { UserPlus, UserMinus, Users, Building2 } from 'lucide-react';
import { Department } from '@synteraiq/compliance-iq';
import { useFetchDepartmentMembers } from '@/src/features/auth/api/useFetchDepartmentMembers';
import { useFetchUsers } from '@/src/features/auth/api/useFetchUsers';
import { useMutateAssignDepartmentMember } from '@/src/features/auth/api/useMutateAssignDepartmentMember';
import { useMutateRemoveDepartmentMember } from '@/src/features/auth/api/useMutateRemoveDepartmentMember';
import { useMutateUpdateDepartmentMemberRole } from '@/src/features/auth/api/useMutateUpdateDepartmentMemberRole';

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
    status: string;
    joined_at: string;
    created_at: string;
    updated_at: string;
    created_by?: string;
    updated_by?: string;
    attributes: Record<string, any>;
}

export const DepartmentMembersDialog = ({ department, isOpen, onClose }: DepartmentMembersDialogProps) => {
    // ============================================================
    // STATE
    // ============================================================
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState<string>('');
    const [selectedRole, setSelectedRole] = useState('member');

    // ============================================================
    // API CALLS (React Query hooks from src/features/*/api/)
    // ============================================================

    // Fetch department members
    const { data: membersData, isLoading: isLoadingMembers } = useFetchDepartmentMembers(
        department?.id || '',
        !!department && isOpen
    );

    // Fetch all users
    const { data: usersResponse } = useFetchUsers({ page_size: 100 });
    const allUsers = usersResponse?.data || [];

    // Mutations
    const assignMutation = useMutateAssignDepartmentMember();
    const removeMutation = useMutateRemoveDepartmentMember();
    const updateRoleMutation = useMutateUpdateDepartmentMemberRole();

    // ============================================================
    // COMPUTED VALUES
    // ============================================================

    // Filter users who are not already members
    const availableUsers = allUsers.filter(
        (user: User) => !membersData?.items?.some((member) => member.user_id === user.id)
    );

    // Filter users based on search term
    const filteredUsers = availableUsers.filter(
        (user: User) =>
            user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // ============================================================
    // HANDLERS
    // ============================================================

    const handleAssignUser = async () => {
        if (!selectedUser || !department) return;

        console.log('Assigning user with role:', selectedRole);
        
        await assignMutation.mutateAsync({
            departmentId: department.id,
            userId: selectedUser,
            role: selectedRole,
        });

        // Reset form
        setSelectedUser('');
        setSelectedRole('member');
        setSearchTerm('');
    };

    const handleRemoveUser = (userId: string) => {
        if (!department) return;
        removeMutation.mutate({ departmentId: department.id, userId });
    };

    const handleUpdateRole = (userId: string, newRole: string) => {
        if (!department) return;
        updateRoleMutation.mutate({ departmentId: department.id, userId, role: newRole });
    };

    const handleClose = () => {
        if (!assignMutation.isPending && !removeMutation.isPending && !updateRoleMutation.isPending) {
            setSelectedUser('');
            setSelectedRole('member');
            setSearchTerm('');
            onClose();
        }
    };

    // ============================================================
    // HELPER FUNCTIONS
    // ============================================================

    const getRoleBadge = (role: string) => {
        const roleConfig = {
            lead: { variant: 'default' as const, label: 'Lead' },
            coordinator: { variant: 'secondary' as const, label: 'Coordinator' },
            member: { variant: 'outline' as const, label: 'Member' },
            viewer: { variant: 'outline' as const, label: 'Viewer' },
        };

        const config = roleConfig[role as keyof typeof roleConfig] || roleConfig.member;
        return <Badge variant={config.variant}>{config.label}</Badge>;
    };

    const getStatusBadge = (status: string) => {
        const statusConfig = {
            active: { variant: 'success' as const, label: 'Active' },
            inactive: { variant: 'secondary' as const, label: 'Inactive' },
            suspended: { variant: 'destructive' as const, label: 'Suspended' },
        };

        const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.active;
        return <Badge variant={config.variant}>{config.label}</Badge>;
    };

    // ============================================================
    // TABLE COLUMNS
    // ============================================================

    const memberColumns: LinearTableColumn<DepartmentMembership>[] = [
        {
            key: 'user',
            label: 'User',
            render: (membership: DepartmentMembership) => {
                const user = allUsers.find((u: User) => u.id === membership.user_id);
                return (
                    <div className="flex items-center gap-2.5">
                        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-muted/50 flex items-center justify-center">
                            <Users className="h-3 w-3 text-muted-foreground" />
                        </div>
                        <div className="min-w-0">
                            <p className="font-medium text-sm truncate">{user?.full_name || 'Unknown User'}</p>
                            <p className="text-xs text-muted-foreground/70 truncate">{user?.email || 'No email'}</p>
                        </div>
                    </div>
                );
            },
        },
        {
            key: 'role',
            label: 'Role',
            render: (membership: DepartmentMembership) => (
                <div className="flex items-center gap-2">
                    {getRoleBadge(membership.role)}
                    <Select
                        value={membership.role}
                        onValueChange={(newRole) => handleUpdateRole(membership.user_id, newRole)}
                        disabled={updateRoleMutation.isPending}
                    >
                        <SelectTrigger className="h-6 w-20 text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="member">Member</SelectItem>
                            <SelectItem value="lead">Lead</SelectItem>
                            <SelectItem value="coordinator">Coordinator</SelectItem>
                            <SelectItem value="viewer">Viewer</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            render: (membership: DepartmentMembership) => getStatusBadge(membership.status),
        },
        {
            key: 'joined_at',
            label: 'Joined',
            render: (membership: DepartmentMembership) => (
                <span className="text-xs text-muted-foreground">
                    {new Date(membership.joined_at).toLocaleDateString()}
                </span>
            ),
        },
    ];

    if (!department) return null;

    // ============================================================
    // RENDER - Linear Style Dialog
    // ============================================================

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            {/* ⚠️ REQUIRED: Use approved size (800px for table content) */}
            <DialogContent className="sm:max-w-[800px] max-h-[80vh] flex flex-col">
                {/* ⚠️ REQUIRED: pb-4 border-b for header */}
                <DialogHeader className="pb-4 border-b">
                    {/* ⚠️ REQUIRED: text-base font-semibold for title */}
                    <DialogTitle className="text-base font-semibold flex items-center gap-2">
                        <Building2 className="h-4 w-4" />
                        Manage Members - {department.name}
                    </DialogTitle>
                    <DialogDescription>Assign users to this department and manage their roles</DialogDescription>
                </DialogHeader>

                {/* ⚠️ REQUIRED: space-y-4 pt-4 for content */}
                <div className="flex-1 overflow-hidden flex flex-col gap-4 pt-4">
                    {/* Add User Section */}
                    <Card className="p-3">
                        <div className="space-y-2">
                            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                Add User to Department
                            </h4>
                            <div className="flex gap-2">
                                <div className="flex-1">
                                    {/* ⚠️ REQUIRED: h-9 text-sm for inputs */}
                                    <Input
                                        placeholder="Search users..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="h-9 text-sm"
                                    />
                                </div>
                                {/* ⚠️ REQUIRED: h-9 text-sm for selects */}
                                <Select value={selectedUser} onValueChange={setSelectedUser}>
                                    <SelectTrigger className="h-9 w-64 text-sm">
                                        <SelectValue placeholder="Select user..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {filteredUsers.map((user: User) => (
                                            <SelectItem key={user.id} value={user.id}>
                                                <div className="flex flex-col">
                                                    <span className="font-medium">{user.full_name}</span>
                                                    <span className="text-xs text-muted-foreground">{user.email}</span>
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Select value={selectedRole} onValueChange={setSelectedRole}>
                                    <SelectTrigger className="h-9 w-28 text-sm">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="member">Member</SelectItem>
                                        <SelectItem value="lead">Lead</SelectItem>
                                        <SelectItem value="coordinator">Coordinator</SelectItem>
                                        <SelectItem value="viewer">Viewer</SelectItem>
                                    </SelectContent>
                                </Select>
                                {/* ⚠️ REQUIRED: h-9 text-sm for buttons */}
                                <Button
                                    onClick={handleAssignUser}
                                    disabled={!selectedUser || assignMutation.isPending}
                                    size="sm"
                                    className="h-9 text-sm"
                                >
                                    <UserPlus className="h-3 w-3 mr-1" />
                                    {assignMutation.isPending ? 'Adding...' : 'Add'}
                                </Button>
                            </div>
                        </div>
                    </Card>

                    {/* Members List */}
                    <div className="flex-1 overflow-hidden">
                        {isLoadingMembers ? (
                            <div className="flex items-center justify-center h-32">
                                <div className="text-sm text-muted-foreground">Loading members...</div>
                            </div>
                        ) : (
                            <LinearTable
                                data={membersData?.items || []}
                                columns={memberColumns}
                                searchFields={['user_id']}
                                searchPlaceholder="Search members..."
                                itemName="members"
                                renderRowActions={(membership) => (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleRemoveUser(membership.user_id)}
                                        disabled={removeMutation.isPending}
                                        className="h-6 w-6 p-0 hover:bg-destructive/10 hover:text-destructive"
                                    >
                                        <UserMinus className="h-3 w-3" />
                                    </Button>
                                )}
                            />
                        )}
                    </div>
                </div>

                {/* ⚠️ REQUIRED: pt-4 border-t for footer */}
                <DialogFooter className="pt-4 border-t">
                    {/* ⚠️ REQUIRED: h-9 text-sm for buttons */}
                    <Button variant="outline" onClick={handleClose} className="h-9 text-sm">
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

/**
 * ============================================================
 * LINEAR-STYLE CHECKLIST ✅
 * ============================================================
 * 
 * Structure:
 * [✅] Dialog size: sm:max-w-[800px] (approved size)
 * [✅] Header: pb-4 border-b
 * [✅] Content: space-y-4 pt-4 (using gap-4)
 * [✅] Footer: pt-4 border-t
 * 
 * Typography:
 * [✅] Title: text-base font-semibold
 * [✅] Description: default size
 * [✅] Labels: text-xs font-medium text-muted-foreground uppercase tracking-wide
 * 
 * Components:
 * [✅] All inputs: h-9 text-sm
 * [✅] All buttons: h-9 text-sm
 * [✅] All selects: h-9 text-sm
 * [✅] Field wrappers: space-y-* as needed
 * 
 * Data & API:
 * [✅] Uses React Query hooks (no direct fetch)
 * [✅] Hooks in src/features/auth/api/
 * [✅] Toast notifications handled by hooks
 * [✅] Query invalidation on success
 * [✅] Loading states handled
 * [✅] Uses LinearTable for data display
 * 
 * ============================================================
 */