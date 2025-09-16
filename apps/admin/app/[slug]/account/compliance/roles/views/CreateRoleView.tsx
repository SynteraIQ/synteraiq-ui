'use client';

import { useState, useMemo } from 'react';
import {
    IQPanelView,
    Header,
    Button,
    Card,
    useIqPanel
} from '@synteraiq/design-system';
import {
    Shield,
    ArrowLeft,
    Edit2,
    Copy
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useFetchRoles } from '@/src/features/auth/api/useFetchRoles';
import { useMutateCreateRole } from '@/src/features/auth/api/useMutateCreateRole';
import { useMutateUpdateRole } from '@/src/features/auth/api/useMutateUpdateRole';
import { toast } from 'sonner';
import { RoleForm, type RoleFormData, PERMISSIONS, requireAny } from '@synteraiq/compliance-iq';
import { withPermission } from '@/src/features/compliance/hoc/withPermission';

interface CreateRoleViewProps {
    accountSlug: string;
}

const CreateRoleViewComponent = ({ accountSlug }: CreateRoleViewProps) => {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const { updateActiveView, viewProps } = useIqPanel();

    // Get roleId from viewProps for edit mode
    const editRoleId = viewProps?.roleId;
    const isEditMode = !!editRoleId;

    // Get duplicateFrom from viewProps for duplicate mode
    const duplicateFromRole = viewProps?.duplicateFrom;
    const isDuplicateMode = !!duplicateFromRole;

    // Fetch role data if in edit mode
    const { data: rolesResponse } = useFetchRoles();
    const editRole = useMemo(() => {
        if (!isEditMode || !editRoleId) return null;
        const roles = rolesResponse?.data || [];
        return roles.find(r => r.id === editRoleId) || null;
    }, [isEditMode, editRoleId, rolesResponse]);

    // Form state
    const [isLoading, setIsLoading] = useState(false);

    const mutateCreateRole = useMutateCreateRole();
    const mutateUpdateRole = useMutateUpdateRole();

    const handleGoBack = () => {
        updateActiveView('roles-list');
    };

    const handleSubmit = async (formData: RoleFormData) => {
        setIsLoading(true);
        try {
            if (isEditMode && editRoleId) {
                // Update existing role
                const roleData = {
                    ...formData,
                    description: formData.description || ''
                };
                const result = await mutateUpdateRole.mutateAsync({ roleId: editRoleId, data: roleData });
                console.log('Update result', result);

                toast.success('Role updated successfully');
                updateActiveView('roles-list');
            } else {
                // Ensure description is always a string for the API
                const roleData = {
                    ...formData,
                    description: formData.description || ''
                };
                const result = await mutateCreateRole.mutateAsync(roleData);
                console.log('result', result);

                toast.success(isDuplicateMode ? 'Role duplicated successfully' : 'Role created successfully');
                updateActiveView('roles-list');
            }
        } catch (error: any) {
            let message = isEditMode ? 'Failed to update role' : isDuplicateMode ? 'Failed to duplicate role' : 'Failed to create role';
            console.error('Failed to submit:', error);

            // The error from React Query mutation typically has the actual error data directly
            let errorDescription = 'An unexpected error occurred';

            // Check if error has detail property directly (from the API response)
            if (error?.detail) {
                errorDescription = error.detail;
            } else if (error?.message) {
                errorDescription = error.message;
            }

            console.log('Error details:', { error, errorDescription });

            toast.error(message, {
                description: errorDescription
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <IQPanelView
            inputPlaceholder="Ask about role permissions, access levels..."
            className="flex flex-col"
        >
            <Header
                backButton
                onBack={handleGoBack}
                title={isEditMode ? "Edit Role" : isDuplicateMode ? "Duplicate Role" : "Create Role"}
                description={isEditMode
                    ? `Update role information for ${editRole?.name || 'role'}`
                    : isDuplicateMode
                        ? `Create a new role based on ${duplicateFromRole?.name || 'existing role'}`
                        : `Create a new role for ${accountSlug}`}
                icon={isEditMode
                    ? <Edit2 className="h-4 w-4 text-blue-600" />
                    : isDuplicateMode
                        ? <Copy className="h-4 w-4 text-blue-600" />
                        : <Shield className="h-4 w-4 text-blue-600" />}
            />

            <div className="px-4 py-1 max-w-3xl mx-auto w-full">
                <div className="space-y-4">
                    <RoleForm
                        onSubmit={handleSubmit}
                        isLoading={isLoading}
                        initialData={editRole ? {
                            name: editRole.name,
                            description: editRole.description || '',
                            permissions: editRole.permissions || [],
                            is_active: editRole.is_active ?? true,
                            is_system_role: editRole.is_system_role ?? false
                        } : duplicateFromRole ? {
                            name: `${duplicateFromRole.name} (Copy)`,
                            description: duplicateFromRole.description || '',
                            permissions: duplicateFromRole.permissions || [],
                            is_active: duplicateFromRole.is_active ?? true,
                            is_system_role: false // Always false for duplicated roles
                        } : undefined}
                        isEditMode={isEditMode}
                        isSystemRole={editRole?.is_system_role}
                        backButton={
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={handleGoBack}
                                disabled={isLoading}
                            >
                                <ArrowLeft className="h-3 w-3 mr-1" />
                                Cancel
                            </Button>
                        }
                    />

                    {/* Info Card */}
                    <Card className="p-4 bg-muted/30">
                        <h3 className="text-xs font-semibold mb-2 text-muted-foreground">
                            {isEditMode ? "Update Information" : isDuplicateMode ? "Duplicate Information" : "What happens next?"}
                        </h3>
                        <ul className="space-y-1 text-xs text-muted-foreground">
                            {isEditMode ? (
                                <>
                                    <li>• Role permissions will be updated immediately</li>
                                    <li>• Users with this role will get the new permissions on next login</li>
                                    <li>• System roles cannot be modified</li>
                                </>
                            ) : isDuplicateMode ? (
                                <>
                                    <li>• A new role will be created with the same permissions</li>
                                    <li>• The original role will remain unchanged</li>
                                    <li>• You can customize the duplicated role as needed</li>
                                </>
                            ) : (
                                <>
                                    <li>• The role will be created with the selected permissions</li>
                                    <li>• You can assign this role to users immediately</li>
                                    <li>• Permissions can be modified later as needed</li>
                                </>
                            )}
                        </ul>
                    </Card>
                </div>
            </div>
        </IQPanelView>
    );
};

// Export the component wrapped with permission check
// User needs ANY of these permissions: CREATE, MANAGE, or SYSTEM.ADMIN
export const CreateRoleView = withPermission(
    CreateRoleViewComponent,
    requireAny(
        PERMISSIONS.ROLES.CREATE,
        PERMISSIONS.ROLES.MANAGE,
        PERMISSIONS.SYSTEM.ADMIN
    ),

);