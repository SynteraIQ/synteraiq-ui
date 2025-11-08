'use client';

/**
 * Assign HOD Dialog - Linear Style
 *
 * Simple dialog for assigning a Head of Department (HOD) to a department.
 * Following Linear's minimal design principles.
 */

import { useState, useEffect } from 'react';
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
import { UserCog, Building2, AlertCircle } from 'lucide-react';
import { Department } from '@synteraiq/compliance-iq';
import { useDepartmentHOD, useAssignHOD, useRemoveHOD } from '../hooks/use-department-hod';
import { useFetchUsers } from '@/src/features/shared/users/api/use-fetch-users';

interface AssignHODDialogProps {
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

export const AssignHODDialog = ({ department, isOpen, onClose }: AssignHODDialogProps) => {
    const [selectedUserId, setSelectedUserId] = useState<string>('');

    // Fetch current HOD
    const { data: currentHOD, isLoading: isLoadingHOD } = useDepartmentHOD(department?.id);

    // Fetch all users
    const { data: usersResponse, isLoading: isLoadingUsers } = useFetchUsers({ page_size: 100 });
    const allUsers = Array.isArray(usersResponse?.items) ? usersResponse.items : [];

    // Mutations
    const assignMutation = useAssignHOD();
    const removeMutation = useRemoveHOD();

    // Reset selected user when dialog opens/closes
    useEffect(() => {
        if (isOpen) {
            setSelectedUserId(currentHOD?.user_id || '');
        } else {
            setSelectedUserId('');
        }
    }, [isOpen, currentHOD]);

    // Handlers
    const handleAssignHOD = async () => {
        if (!selectedUserId || !department) return;

        try {
            await assignMutation.mutateAsync({
                departmentId: department.id,
                request: { user_id: selectedUserId },
            });

            onClose();
        } catch (error) {
            // Error is handled by the mutation
            console.error('Failed to assign HOD:', error);
        }
    };

    const handleRemoveHOD = async () => {
        if (!department) return;

        try {
            await removeMutation.mutateAsync({
                departmentId: department.id,
            });

            setSelectedUserId('');
        } catch (error) {
            // Error is handled by the mutation
            console.error('Failed to remove HOD:', error);
        }
    };

    const handleClose = () => {
        if (!assignMutation.isPending && !removeMutation.isPending) {
            setSelectedUserId('');
            onClose();
        }
    };

    if (!department) return null;

    const isLoading = isLoadingHOD || isLoadingUsers;
    const hasChanges = selectedUserId !== (currentHOD?.user_id || '');
    const isProcessing = assignMutation.isPending || removeMutation.isPending;

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[420px]">
                <DialogHeader className="pb-3 border-b">
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-100 dark:bg-blue-950">
                            <UserCog className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="flex-1">
                            <DialogTitle className="text-sm font-semibold">Assign Head of Department</DialogTitle>
                            <p className="text-xs text-muted-foreground mt-0.5">{department.name}</p>
                        </div>
                    </div>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {/* Current HOD Display */}
                    {currentHOD && (
                        <div className="rounded-lg border bg-muted/30 p-3">
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <p className="text-xs font-medium text-muted-foreground mb-1">Current HOD</p>
                                    <p className="text-sm font-medium">{currentHOD.user_name}</p>
                                    <p className="text-xs text-muted-foreground">{currentHOD.user_email}</p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleRemoveHOD}
                                    disabled={isProcessing}
                                    className="h-7 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                                >
                                    Remove
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* User Selection */}
                    <div className="space-y-2">
                        <label htmlFor="hod-select" className="text-xs font-medium text-muted-foreground">
                            {currentHOD ? 'Change HOD to' : 'Select HOD'}
                        </label>
                        <Select
                            value={selectedUserId}
                            onValueChange={setSelectedUserId}
                            disabled={isLoading || isProcessing}
                        >
                            <SelectTrigger id="hod-select" className="h-9 text-sm">
                                <SelectValue placeholder="Select a user..." />
                            </SelectTrigger>
                            <SelectContent>
                                {isLoadingUsers ? (
                                    <div className="px-2 py-1.5 text-xs text-muted-foreground">
                                        Loading users...
                                    </div>
                                ) : allUsers.length === 0 ? (
                                    <div className="px-2 py-1.5 text-xs text-muted-foreground">
                                        No users available
                                    </div>
                                ) : (
                                    allUsers.map((user: User) => (
                                        <SelectItem key={user.id} value={user.id} className="text-sm">
                                            <div className="flex flex-col">
                                                <span className="font-medium">{user.full_name || user.email}</span>
                                                <span className="text-xs text-muted-foreground">{user.email}</span>
                                            </div>
                                        </SelectItem>
                                    ))
                                )}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Info message */}
                    <div className="flex items-start gap-2 rounded-lg bg-blue-50 dark:bg-blue-950/30 p-3">
                        <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                        <p className="text-xs text-blue-800 dark:text-blue-300">
                            The HOD (Head of Department) will be used for cross-utilization approvals and other department-level decisions.
                        </p>
                    </div>

                    {/* Error messages */}
                    {assignMutation.isError && (
                        <div className="rounded-lg bg-destructive/10 p-3">
                            <p className="text-xs text-destructive">
                                {assignMutation.error?.message || 'Failed to assign HOD. Please try again.'}
                            </p>
                        </div>
                    )}

                    {removeMutation.isError && (
                        <div className="rounded-lg bg-destructive/10 p-3">
                            <p className="text-xs text-destructive">
                                {removeMutation.error?.message || 'Failed to remove HOD. Please try again.'}
                            </p>
                        </div>
                    )}
                </div>

                <DialogFooter className="pt-3 border-t">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleClose}
                        disabled={isProcessing}
                        className="h-8 text-xs"
                    >
                        Cancel
                    </Button>
                    <Button
                        size="sm"
                        onClick={handleAssignHOD}
                        disabled={!selectedUserId || !hasChanges || isProcessing}
                        className="h-8 text-xs"
                    >
                        {isProcessing ? 'Assigning...' : 'Assign HOD'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
