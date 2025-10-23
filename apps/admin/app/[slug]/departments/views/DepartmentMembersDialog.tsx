'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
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
    Button as ShadcnButton,
} from '@synteraiq/design-system';
import { Search, UserPlus, UserMinus, Users, Building2, X } from 'lucide-react';
import { Department } from '@synteraiq/compliance-iq';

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

interface DepartmentMembersResponse {
    items: DepartmentMembership[];
    total: number;
    count: number;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// API functions
const fetchDepartmentMembers = async (departmentId: string): Promise<DepartmentMembersResponse> => {
    const response = await fetch(`${API_BASE}/api/v1/core/department-memberships/departments/${departmentId}/members`, {
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
            'Content-Type': 'application/json',
        },
    });
    
    if (!response.ok) {
        throw new Error('Failed to fetch department members');
    }
    
    return response.json();
};

const fetchUsers = async (): Promise<User[]> => {
    const response = await fetch(`${API_BASE}/api/v1/core/users?page_size=100`, {
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
            'Content-Type': 'application/json',
        },
    });
    
    if (!response.ok) {
        throw new Error('Failed to fetch users');
    }
    
    const data = await response.json();
    return data.data?.items || [];
};

const assignUserToDepartment = async (departmentId: string, userId: string, role: string = 'member') => {
    const response = await fetch(`${API_BASE}/api/v1/core/department-memberships/departments/${departmentId}/members`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            user_id: userId,
            department_id: departmentId,
            role,
            status: 'active'
        }),
    });
    
    if (!response.ok) {
        throw new Error('Failed to assign user to department');
    }
    
    return response.json();
};

const removeUserFromDepartment = async (departmentId: string, userId: string) => {
    const response = await fetch(`${API_BASE}/api/v1/core/department-memberships/departments/${departmentId}/members/${userId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
            'Content-Type': 'application/json',
        },
    });
    
    if (!response.ok) {
        throw new Error('Failed to remove user from department');
    }
};

const updateUserDepartmentRole = async (departmentId: string, userId: string, role: string) => {
    const response = await fetch(`${API_BASE}/api/v1/core/department-memberships/departments/${departmentId}/members/${userId}`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            role,
        }),
    });
    
    if (!response.ok) {
        throw new Error('Failed to update user role');
    }
    
    return response.json();
};

export const DepartmentMembersDialog = ({ department, isOpen, onClose }: DepartmentMembersDialogProps) => {
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState<string>('');
    const [selectedRole, setSelectedRole] = useState('member');
    const [isAssigning, setIsAssigning] = useState(false);

    // Fetch department members
    const { data: membersData, isLoading: isLoadingMembers, refetch: refetchMembers } = useQuery({
        queryKey: ['department-members', department?.id],
        queryFn: () => fetchDepartmentMembers(department!.id),
        enabled: !!department && isOpen,
    });

    // Fetch all users for assignment
    const { data: allUsers, isLoading: isLoadingUsers } = useQuery({
        queryKey: ['users'],
        queryFn: fetchUsers,
        enabled: isOpen,
    });

    // Filter users who are not already members
    const availableUsers = allUsers?.filter(user => 
        !membersData?.items?.some(member => member.user_id === user.id)
    ) || [];

    // Filter users based on search term
    const filteredUsers = availableUsers.filter(user =>
        user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Assignment mutation
    const assignMutation = useMutation({
        mutationFn: ({ departmentId, userId, role }: { departmentId: string; userId: string; role: string }) =>
            assignUserToDepartment(departmentId, userId, role),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['department-members', department?.id] });
            toast.success('User assigned to department successfully');
            setSelectedUser('');
            setSelectedRole('member');
        },
        onError: (error) => {
            toast.error(`Failed to assign user: ${error.message}`);
        },
    });

    // Removal mutation
    const removeMutation = useMutation({
        mutationFn: ({ departmentId, userId }: { departmentId: string; userId: string }) =>
            removeUserFromDepartment(departmentId, userId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['department-members', department?.id] });
            toast.success('User removed from department successfully');
        },
        onError: (error) => {
            toast.error(`Failed to remove user: ${error.message}`);
        },
    });

    // Role update mutation
    const updateRoleMutation = useMutation({
        mutationFn: ({ departmentId, userId, role }: { departmentId: string; userId: string; role: string }) =>
            updateUserDepartmentRole(departmentId, userId, role),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['department-members', department?.id] });
            toast.success('User role updated successfully');
        },
        onError: (error) => {
            toast.error(`Failed to update user role: ${error.message}`);
        },
    });

    const handleAssignUser = async () => {
        if (!selectedUser || !department) return;
        
        setIsAssigning(true);
        try {
            await assignMutation.mutateAsync({
                departmentId: department.id,
                userId: selectedUser,
                role: selectedRole,
            });
        } finally {
            setIsAssigning(false);
        }
    };

    const handleRemoveUser = (userId: string) => {
        if (!department) return;
        removeMutation.mutate({ departmentId: department.id, userId });
    };

    const handleUpdateRole = (userId: string, newRole: string) => {
        if (!department) return;
        updateRoleMutation.mutate({ departmentId: department.id, userId, role: newRole });
    };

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

    // Table columns for members
    const memberColumns: LinearTableColumn<DepartmentMembership>[] = [
        {
            key: 'user',
            label: 'User',
            render: (membership: DepartmentMembership) => {
                const user = allUsers?.find(u => u.id === membership.user_id);
                return (
                    <div className="flex items-center gap-2.5">
                        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-muted/50 flex items-center justify-center">
                            <Users className="h-3 w-3 text-muted-foreground" />
                        </div>
                        <div className="min-w-0">
                            <p className="font-medium text-sm truncate">
                                {user?.full_name || 'Unknown User'}
                            </p>
                            <p className="text-xs text-muted-foreground/70 truncate">
                                {user?.email || 'No email'}
                            </p>
                        </div>
                    </div>
                );
            }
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
            )
        },
        {
            key: 'status',
            label: 'Status',
            render: (membership: DepartmentMembership) => getStatusBadge(membership.status)
        },
        {
            key: 'joined_at',
            label: 'Joined',
            render: (membership: DepartmentMembership) => (
                <span className="text-xs text-muted-foreground">
                    {new Date(membership.joined_at).toLocaleDateString()}
                </span>
            )
        }
    ];

    if (!department) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-4xl max-h-[80vh] flex flex-col">
                <DialogHeader className="pb-4 border-b">
                    <DialogTitle className="text-base font-semibold flex items-center gap-2">
                        <Building2 className="h-4 w-4" />
                        Manage Members - {department.name}
                    </DialogTitle>
                    <DialogDescription>
                        Assign users to this department and manage their roles
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-hidden flex flex-col gap-4 pt-4">
                    {/* Add User Section */}
                    <Card className="p-4">
                        <div className="space-y-3">
                            <h4 className="text-sm font-medium">Add User to Department</h4>
                            <div className="flex gap-2">
                                <div className="flex-1">
                                    <Input
                                        placeholder="Search users..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="h-8 text-sm"
                                    />
                                </div>
                                <Select value={selectedUser} onValueChange={setSelectedUser}>
                                    <SelectTrigger className="h-8 w-64 text-sm">
                                        <SelectValue placeholder="Select user..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {filteredUsers.map((user) => (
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
                                    <SelectTrigger className="h-8 w-24 text-sm">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="member">Member</SelectItem>
                                        <SelectItem value="lead">Lead</SelectItem>
                                        <SelectItem value="coordinator">Coordinator</SelectItem>
                                        <SelectItem value="viewer">Viewer</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Button
                                    onClick={handleAssignUser}
                                    disabled={!selectedUser || isAssigning}
                                    size="sm"
                                    className="h-8"
                                >
                                    <UserPlus className="h-3 w-3 mr-1" />
                                    {isAssigning ? 'Adding...' : 'Add'}
                                </Button>
                            </div>
                        </div>
                    </Card>

                    {/* Members List */}
                    <div className="flex-1 overflow-hidden">
                        <div className="h-full">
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
                </div>

                <DialogFooter className="pt-4 border-t">
                    <Button variant="outline" onClick={onClose}>
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
