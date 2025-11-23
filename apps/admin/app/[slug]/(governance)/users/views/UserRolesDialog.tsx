'use client';

/**
 * User Roles Dialog - Linear Style (Simplified)
 * 
 * Simple, clean interface for managing user system roles.
 * Following Linear's minimal design principles.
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
import { ShieldCheck, X } from 'lucide-react';
import { useFetchUserRoles } from '@/src/features/platform/users/api/useFetchUserRoles';
import { useFetchRoles } from '@/src/features/platform/auth/api/useFetchRoles';
import { useMutateAssignUserRole } from '@/src/features/platform/users/api/useMutateAssignUserRole';
import { useMutateRemoveUserRole } from '@/src/features/platform/users/api/useMutateRemoveUserRole';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';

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
    slug?: string;
    description?: string;
}

interface UserRole {
    assignment_id: string;
    role_id: string;
    role_name: string;
    role_slug: string;
    description?: string;
    scope_type: string;
    assigned_at?: string;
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
    const allRoles = Array.isArray(rolesResponse?.items) ? rolesResponse.items : [];

    // Mutations
    const assignMutation = useMutateAssignUserRole();
    const removeMutation = useMutateRemoveUserRole();

    // Get assigned roles
    const userRoles = userRolesData?.items || [];
    const assignedRoleIds = new Set(userRoles.map((ur: UserRole) => ur.role_id));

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


    if (!user) return null;

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[480px]">
                <DialogHeader className="pb-3 border-b">
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-purple-100 dark:bg-purple-950">
                            <ShieldCheck className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                        </div>
                        <div className="flex-1">
                            <DialogTitle className="text-sm font-semibold">Manage Roles</DialogTitle>
                            <p className="text-xs text-muted-foreground mt-0.5">{user.full_name}</p>
                        </div>
                    </div>
                </DialogHeader>

                <div className="space-y-3 py-3">
                    {/* Assigned Roles */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between px-0.5">
                            <h4 className="text-xs font-medium text-muted-foreground">
                                Current Roles
                            </h4>
                            <span className="text-xs text-muted-foreground/60">
                                {userRoles.length}
                            </span>
                        </div>
                        
                        {isLoadingRoles ? (
                            <div className="text-xs text-muted-foreground py-6 text-center">
                                Loading roles...
                            </div>
                        ) : userRoles.length === 0 ? (
                            <div className="text-xs text-muted-foreground/70 py-6 text-center border border-dashed rounded-lg bg-muted/20">
                                No roles assigned yet
                            </div>
                        ) : (
                            <div className="space-y-1">
                                {userRoles.map((userRole: UserRole) => (
                                    <div
                                        key={userRole.assignment_id}
                                        className="group flex items-center justify-between px-2.5 py-2 rounded-lg border bg-card hover:bg-accent/50 transition-all"
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                            <div className="flex h-6 w-6 items-center justify-center rounded bg-purple-100 dark:bg-purple-950 flex-shrink-0">
                                                <ShieldCheck className="h-3 w-3 text-purple-600 dark:text-purple-400" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-medium leading-none truncate">
                                                    {userRole.role_name}
                                                </p>
                                                {userRole.description && (
                                                    <p className="text-xs text-muted-foreground/70 mt-0.5 truncate leading-none">
                                                        {userRole.description}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleRemoveRole(userRole.role_id)}
                                            disabled={removeMutation.isPending}
                                            className="h-7 w-7 p-0 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/10 hover:text-destructive"
                                            title="Remove role"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Add Role */}
                    {availableRoles.length > 0 && (
                        <div className="space-y-2 pt-1 border-t">
                            <h4 className="text-xs font-medium text-muted-foreground px-0.5">
                                Assign New Role
                            </h4>
                            <div className="flex gap-2">
                                <Select value={selectedRole} onValueChange={setSelectedRole}>
                                    <SelectTrigger className="h-8 flex-1 text-sm">
                                        <SelectValue placeholder="Select role..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {availableRoles.map((role: Role) => (
                                            <SelectItem key={role.id} value={role.id} className="text-sm">
                                                {role.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Button
                                    onClick={handleAssignRole}
                                    disabled={!selectedRole || assignMutation.isPending}
                                    size="sm"
                                    className="h-8 px-3 text-sm"
                                >
                                    {assignMutation.isPending ? 'Adding...' : 'Add'}
                                </Button>
                            </div>
                        </div>
                    )}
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
