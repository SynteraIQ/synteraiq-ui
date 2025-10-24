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
    slug: string;
    description?: string;
}

interface UserRole {
    id: string;
    user_id: string;
    role_id: string;
    role?: Role;
    created_at: string;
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

    // Get assigned role IDs - handle both wrapped and direct response
    const userRoles = userRolesData?.items || userRolesData?.roles || [];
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

    // Get role details
    const getRoleDetails = (roleId: string): Role | undefined => {
        return allRoles.find((r: Role) => r.id === roleId);
    };

    if (!user) return null;

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader className="pb-4 border-b">
                    <DialogTitle className="text-base font-semibold flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-purple-600" />
                        Manage Roles
                    </DialogTitle>
                    <p className="text-xs text-muted-foreground mt-1">{user.full_name}</p>
                </DialogHeader>

                <div className="space-y-4 pt-4">
                    {/* Assigned Roles */}
                    <div className="space-y-2">
                        <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                            Assigned Roles ({userRoles.length})
                        </h4>
                        
                        {isLoadingRoles ? (
                            <div className="text-xs text-muted-foreground py-4 text-center">
                                Loading roles...
                            </div>
                        ) : userRoles.length === 0 ? (
                            <div className="text-xs text-muted-foreground py-4 text-center border border-dashed rounded-md">
                                No roles assigned yet
                            </div>
                        ) : (
                            <div className="space-y-1.5">
                                {userRoles.map((userRole: UserRole) => {
                                    const role = userRole.role || getRoleDetails(userRole.role_id);
                                    return (
                                        <div
                                            key={userRole.id}
                                            className="flex items-center justify-between p-2.5 rounded-md border hover:bg-muted/30 transition-colors"
                                        >
                                            <div className="flex items-center gap-2 min-w-0">
                                                <ShieldCheck className="h-3.5 w-3.5 text-purple-600 flex-shrink-0" />
                                                <div className="min-w-0">
                                                    <p className="text-sm font-medium truncate">
                                                        {role?.name || 'Unknown Role'}
                                                    </p>
                                                    {role?.description && (
                                                        <p className="text-xs text-muted-foreground truncate">
                                                            {role.description}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleRemoveRole(userRole.role_id)}
                                                disabled={removeMutation.isPending}
                                                className="h-6 w-6 p-0 flex-shrink-0 hover:bg-destructive/10 hover:text-destructive"
                                                title="Remove role"
                                            >
                                                <X className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Add Role */}
                    {availableRoles.length > 0 && (
                        <div className="space-y-2 pt-2 border-t">
                            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                Assign New Role
                            </h4>
                            <div className="flex gap-2">
                                <Select value={selectedRole} onValueChange={setSelectedRole}>
                                    <SelectTrigger className="h-9 flex-1 text-sm">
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
                                    className="h-9 text-sm"
                                >
                                    {assignMutation.isPending ? 'Assigning...' : 'Assign'}
                                </Button>
                            </div>
                        </div>
                    )}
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
