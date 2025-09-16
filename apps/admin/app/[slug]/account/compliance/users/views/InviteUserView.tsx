'use client';

import { useFetchDepartments } from '@/src/features/auth/api/useFetchDepartments';
import { useFetchRoles } from '@/src/features/auth/api/useFetchRoles';
import { useMutateInviteUser } from '@/src/features/users/api/useMutateInviteUser';
import { useFetchUser } from '@/src/features/users/api/use-fetch-user';
import { useMutateUpdateUser } from '@/src/features/users/api/use-mutate-update-user';
import { useMutateCreateWorkspace } from '@/src/features/compliance/api/use-mutate-create-workspace';
import { useAuth } from '@/src/providers/AuthContext';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { ComplianceIQClient, InviteUserForm, WorkspaceFormData } from '@synteraiq/compliance-iq';
import type { Workspace, UpdateUserRequest } from '@synteraiq/compliance-iq/src/client/types';
import { InviteUserFormData } from '@synteraiq/compliance-iq/src/ui/user/InviteUserForm';
import {
    Button,
    Card,
    Header,
    IQPanelView,
    useIqPanel
} from '@synteraiq/design-system';
import {
    ArrowLeft,
    UserPlus,
    Edit2
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useFetchWorkspaces } from '@/src/features/compliance/api/use-fetch-workspaces';

interface InviteUserViewProps {
    accountSlug: string;
}


export const InviteUserView = ({ accountSlug }: InviteUserViewProps) => {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const { SidebarButton } = useIqPanel();
    const { user, getAccessToken } = useAuth();

    const { updateActiveView, viewProps } = useIqPanel();

    // Get userId from viewProps for edit mode
    const editUserId = viewProps?.userId;
    const isEditMode = !!editUserId;

    // Fetch user data if in edit mode
    const { data: userResponse, isLoading: isLoadingUser } = useFetchUser(editUserId);
    const { data: workspacesResponse } = useFetchWorkspaces();
    const workspaces = workspacesResponse?.data;
    const editUser = userResponse?.data;

    // Fetch roles from API
    const { data: rolesResponse, isLoading: isLoadingRoles, error: rolesError } = useFetchRoles();

    useEffect(() => {
        console.log('=== ROLES DEBUG ===');
        console.log('InviteUserView mounted');
        console.log('Roles response:', rolesResponse);
        console.log('Roles loading:', isLoadingRoles);
        console.log('Roles error:', rolesError);
        if (rolesError) {
            console.error('Roles fetch error details:', rolesError);
        }
    }, [rolesResponse, isLoadingRoles, rolesError]);

    const roles = useMemo(() => {
        // Extract role names from the API response
        const apiRoles = rolesResponse?.data?.items || [];
        console.log('API Roles:', apiRoles);

        if (apiRoles.length > 0) {
            const roleNames = apiRoles.map(role => role.name);
            console.log('Role names from API:', roleNames);
            return roleNames;
        }

        // Fallback roles if API fails or returns empty
        const fallbackRoles = ['admin', 'manager', 'user', 'viewer'];
        console.log('Using fallback roles:', fallbackRoles);
        return fallbackRoles;
    }, [rolesResponse]);

    const [isLoading, setIsLoading] = useState(false);

    const { data: departments } = useFetchDepartments();
    const mutateInviteUser = useMutateInviteUser();
    const mutateUpdateUser = useMutateUpdateUser();
    const mutateCreateWorkspace = useMutateCreateWorkspace();


    const handleGoBack = () => {
        updateActiveView('users-list');
    };

    const handleSubmit = async (formData: InviteUserFormData) => {
        setIsLoading(true);
        try {
            if (isEditMode && editUserId) {
                // Prepare update data
                const updateData: UpdateUserRequest = {
                    first_name: formData.first_name,
                    last_name: formData.last_name,
                    roles: [formData.role],
                    workspace_id: formData.workspace_ids[0],
                    metadata: {
                        ...editUser?.metadata,
                        department_id: formData.department_id
                    }
                };
                await mutateUpdateUser.mutateAsync({ userId: editUserId, data: updateData });
                updateActiveView('users-list');
            } else {
                await mutateInviteUser.mutateAsync(formData);
                // Reset form or show success message
                toast.success("User invited successfully", {
                    description: "Please enter more credentials to add more users."
                });
            }
        } catch (error) {
            console.error('Failed to submit:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateWorkspace = async (data: WorkspaceFormData): Promise<Workspace | void> => {
        try {
            const response = await mutateCreateWorkspace.mutateAsync({ data });

            // Refetch workspaces after successful creation
            const client = new ComplianceIQClient({ accessToken: getAccessToken() });
            await client.workspaces.getWorkspaces();

            // Show success message
            toast.success("Workspace created successfully");

            return response.data;
        } catch (error: any) {
            console.error('Failed to create workspace:', error);

            // Show error message

            // commented this because backend is not returning proper error
            // const errorMessage = error?.response?.data?.message || error?.message || 'Failed to create workspace';
            toast.error("Failed to create workspace", {
                description: 'Try a different workspace slug'
            });
        }
    };

    return (
        <IQPanelView

            inputPlaceholder="Ask about user roles, permissions, workspaces..."
        >
            <Header
                backButton
                onBack={handleGoBack}
                title={isEditMode ? "Edit User" : "Invite User"}
                description={isEditMode
                    ? `Update user information for ${editUser?.full_name || 'user'}`
                    : `Send invitation to join ${accountSlug}`}
                icon={isEditMode
                    ? <Edit2 className="h-4 w-4 text-blue-600" />
                    : <UserPlus className="h-4 w-4 text-blue-600" />}
            />

            <div className="px-4 py-1 max-w-2xl mx-auto">
                {/* Loading state for edit mode */}
                {isEditMode && isLoadingUser ? (
                    <Card className="p-8 text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                        <p className="text-sm text-muted-foreground">Loading user information...</p>
                    </Card>
                ) : (
                    /* Invite/Edit Form */
                    <InviteUserForm
                        workspaces={workspaces || []}
                        roles={roles}
                        departments={departments?.data?.items || []}
                        onSubmit={handleSubmit}
                        onCreateWorkspace={handleCreateWorkspace}
                        isLoading={isLoading}
                        isCreatingWorkspace={mutateCreateWorkspace.isPending}
                        initialData={isEditMode && editUser ? {
                            email: editUser.email,
                            first_name: editUser.first_name,
                            last_name: editUser.last_name,
                            role: editUser.roles[0] || 'user',
                            workspace_ids: [editUser.workspace_id],
                            department_id: editUser.metadata?.department_id || ''
                        } : undefined}
                        isEditMode={isEditMode}
                        backButton={
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="text-xs"
                                disabled={isLoading}
                                onClick={handleGoBack}
                            >
                                <ArrowLeft className="h-3 w-3 mr-1" />
                                Cancel
                            </Button>
                        }
                    />
                )}

                {/* Info Card */}
                {!isLoadingUser && (
                    <Card className="p-4 mt-4 bg-muted/30">
                        <h3 className="text-xs font-semibold mb-2 text-muted-foreground">
                            {isEditMode ? "Update Information" : "What happens next?"}
                        </h3>
                        <ul className="space-y-1 text-xs text-muted-foreground">
                            {isEditMode ? (
                                <>
                                    <li>• User information will be updated immediately</li>
                                    <li>• Role and permission changes take effect on next login</li>
                                    <li>• The user will be notified of any role changes</li>
                                </>
                            ) : (
                                <>
                                    <li>• An invitation email will be sent to the provided address</li>
                                    <li>• The user will have 7 days to accept the invitation</li>
                                    <li>• Once accepted, they'll have access to the selected workspace with the assigned role</li>
                                </>
                            )}
                        </ul>
                    </Card>
                )}
            </div>
        </IQPanelView>
    );
};