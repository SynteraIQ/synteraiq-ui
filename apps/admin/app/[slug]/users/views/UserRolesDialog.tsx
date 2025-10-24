'use client';

/**
 * User Roles Dialog - Linear Style
 * 
 * Manages user role assignments following Linear-style design rules.
 * Consistent with DepartmentMembersDialog and WorkspaceMembersDialog patterns.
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
    Badge,
    LinearTable,
    LinearTableColumn,
    Card,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@synteraiq/design-system';
import { ShieldCheck, UserMinus, Shield } from 'lucide-react';
import { useFetchUserRoles } from '@/src/features/auth/api/useFetchUserRoles';
import { useFetchRoles } from '@/src/features/auth/api/useFetchRoles';
import { useMutateAssignUserRole } from '@/src/features/auth/api/useMutateAssignUserRole';
import { useMutateRemoveUserRole } from '@/src/features/auth/api/useMutateRemoveUserRole';
import { useAuth } from '@/src/providers/AuthContext';

interface User {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    full_name: string;
}

interface UserRolesDialogProps {
    user: User | null;
    isOpen: boolean;
    onClose: () => void;
}

interface Role {
    id: string;
    name: string;
    description?: string;
}

interface UserRole {
    id: string;
    user_id: string;
    role_id: string;
    scope: string;
    assigned_at: string;
}

export const UserRolesDialog = ({ user, isOpen, onClose }: UserRolesDialogProps) => {
    const { user: currentUser } = useAuth();
    const [selectedRole, setSelectedRole] = useState<string>('');

    // Fetch user's current roles
    const { data: userRolesData, isLoading: isLoadingRoles } = useFetchUserRoles(
        user?.id || '',
        !!user && isOpen
    );

    // Fetch all available roles
    const { data: rolesResponse } = useFetchRoles();
    const allRoles = Array.isArray(rolesResponse?.data) ? rolesResponse.data : [];

    // Mutations
    const assignMutation = useMutateAssignUserRole();
    const removeMutation = useMutateRemoveUserRole();

    // Get assigned role IDs
    const assignedRoleIds = new Set(userRolesData?.items?.map((ur) => ur.role_id) || []);

    // Filter available roles (not yet assigned)
    const availableRoles = allRoles.filter((role: Role) => !assignedRoleIds.has(role.id));

    // Handlers
    const handleAssignRole = async () => {
        if (!selectedRole || !user || !currentUser?.account_id) return;

        await assignMutation.mutateAsync({
            userId: user.id,
            roleId: selectedRole,
            accountId: currentUser.account_id,
        });

        setSelectedRole('');
    };

    const handleRemoveRole = (roleId: string) => {
        if (!user) return;
        removeMutation.mutate({ userId: user.id, roleId });
    };

    const handleClose = () => {
        if (!assignMutation.isPending && !removeMutation.isPending) {
            setSelectedRole('');
            onClose();
        }
    };

    // Get role details
    const getRoleDetails = (roleId: string) => {
        return allRoles.find((r: Role) => r.id === roleId);
    };

    // Table columns
    const roleColumns: LinearTableColumn<UserRole>[] = [
        {
            key: 'role',
            label: 'Role',
            render: (userRole: UserRole) => {
                const role = getRoleDetails(userRole.role_id);
                return (
                    <div className="flex items-center gap-2.5">
                        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-muted/50 flex items-center justify-center">
                            <Shield className="h-3 w-3 text-muted-foreground" />
                        </div>
                        <div className="min-w-0">
                            <p className="font-medium text-sm truncate">{role?.name || 'Unknown Role'}</p>
                            {role?.description && (
                                <p className="text-xs text-muted-foreground/70 truncate">{role.description}</p>
                            )}
                        </div>
                    </div>
                );
            },
        },
        {
            key: 'scope',
            label: 'Scope',
            render: (userRole: UserRole) => (
                <Badge variant="outline" className="capitalize">
                    {userRole.scope}
                </Badge>
            ),
        },
        {
            key: 'assigned_at',
            label: 'Assigned',
            render: (userRole: UserRole) => (
                <span className="text-xs text-muted-foreground">
                    {new Date(userRole.assigned_at).toLocaleDateString()}
                </span>
            ),
        },
    ];

    if (!user) return null;

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[800px] max-h-[80vh] flex flex-col">
                <DialogHeader className="pb-4 border-b">
                    <DialogTitle className="text-base font-semibold flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4" />
                        Manage Roles - {user.full_name}
                    </DialogTitle>
                    <DialogDescription>Assign system roles to this user</DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-hidden flex flex-col gap-4 pt-4">
                    {/* Add Role Section */}
                    <Card className="p-3">
                        <div className="space-y-2">
                            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                Assign Role to User
                            </h4>
                            <div className="flex gap-2">
                                <Select value={selectedRole} onValueChange={setSelectedRole}>
                                    <SelectTrigger className="h-9 flex-1 text-sm">
                                        <SelectValue placeholder="Select role..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {availableRoles.map((role: Role) => (
                                            <SelectItem key={role.id} value={role.id}>
                                                <div className="flex flex-col">
                                                    <span className="font-medium">{role.name}</span>
                                                    {role.description && (
                                                        <span className="text-xs text-muted-foreground">
                                                            {role.description}
                                                        </span>
                                                    )}
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Button
                                    onClick={handleAssignRole}
                                    disabled={!selectedRole || assignMutation.isPending}
                                    size="sm"
                                    className="h-9 text-sm"
                                >
                                    {assignMutation.isPending ? 'Assigning...' : 'Assign'}
                                </Button>
                            </div>
                        </div>
                    </Card>

                    {/* Roles List */}
                    <div className="flex-1 overflow-hidden">
                        {isLoadingRoles ? (
                            <div className="flex items-center justify-center h-32">
                                <div className="text-sm text-muted-foreground">Loading roles...</div>
                            </div>
                        ) : (
                            <LinearTable
                                data={userRolesData?.items || []}
                                columns={roleColumns}
                                searchFields={['role_id']}
                                searchPlaceholder="Search roles..."
                                itemName="roles"
                                renderRowActions={(userRole) => (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleRemoveRole(userRole.role_id)}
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

                <DialogFooter className="pt-4 border-t">
                    <Button variant="outline" onClick={handleClose} className="h-9 text-sm">
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

