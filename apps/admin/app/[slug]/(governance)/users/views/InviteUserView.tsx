'use client';

import { useFetchDepartments } from '@/src/features/platform/departments/api/useFetchDepartments';
import { useFetchRoles } from '@/src/features/platform/auth/api/useFetchRoles';
import { useMutateInviteUser } from '@/src/features/platform/users/api/useMutateInviteUser';
import { useFetchUser } from '@/src/features/platform/users/api/use-fetch-user';
import { useMutateUpdateUser } from '@/src/features/platform/users/api/use-mutate-update-user';
import { useMutateCreateWorkspace } from '@/src/features/platform/compliance/api/use-mutate-create-workspace';
import { useMutateCreateRole } from '@/src/features/platform/auth/api/useMutateCreateRole';
import { useMutateCreateDepartment } from '@/src/features/platform/departments/api/useMutateCreateDepartment';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';
import { ComplianceIQClient, InviteUserForm, PERMISSIONS, WorkspaceFormData } from '@synteraiq/compliance-iq';
import type { Workspace, UpdateUserRequest, Role } from '@synteraiq/compliance-iq/src/client/types';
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
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useWorkspaces } from '@/src/features/platform/workspace/hooks/useWorkspaces';
import { exportWithPermissions } from '@/src/features/platform/compliance/hoc/export-with-permissions';
import type { Workspace as SdkWorkspace } from '@synteraiq/compliance-iq';

interface InviteUserViewProps {
    accountSlug: string;
}


export const InviteUserViewComponent = ({ accountSlug }: InviteUserViewProps) => {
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
    const { data: workspacesResponse } = useWorkspaces();
    const workspaces = workspacesResponse?.items;
    const editUser = userResponse;


    // Fetch roles from API
    const { data: rolesResponse } = useFetchRoles();
    const roles = useMemo(() => {
        // Extract role names from the API response
        const apiRoles = rolesResponse?.items || [];
        return apiRoles.map(role => role.name);
    }, [rolesResponse]);

    const [isLoading, setIsLoading] = useState(false);

    const { data: departments } = useFetchDepartments();
    const mutateInviteUser = useMutateInviteUser();
    const mutateUpdateUser = useMutateUpdateUser();
    const mutateCreateWorkspace = useMutateCreateWorkspace();
    const mutateCreateRole = useMutateCreateRole();
    const mutateCreateDepartment = useMutateCreateDepartment();


    const handleGoBack = () => {
        updateActiveView('users-list');
    };

    const handleSubmit = async (formData: InviteUserFormData) => {
        setIsLoading(true);
        try {
                if (isEditMode && editUserId) {
                // Prepare update data using new contract (arrays of UUIDs)
                const desiredRoleNames = formData.roles || [];
                const roleIds = (rolesResponse?.items || [])
                    .filter((r: any) => desiredRoleNames.includes(r.name))
                    .map((r: any) => r.id);

                // Always use form selections; if user cleared, send empty array to sync removal
                const workspaceIds = formData.workspace_ids ?? [];

                // Always use form selections for departments as well
                const departmentIds = formData.department_ids ?? [];

                const updateData: any = {
                    first_name: formData.first_name,
                    last_name: formData.last_name,
                    role_ids: roleIds,
                    workspace_ids: workspaceIds,
                    department_ids: departmentIds,
                    ...(formData.default_workspace_id ? { default_workspace_id: formData.default_workspace_id } : {})
                };
                await mutateUpdateUser.mutateAsync({ userId: editUserId, data: updateData });
                updateActiveView('users-list');
            } else {
                // Convert multi-select format to API format (which expects single values)
                const workspaceIds = formData.workspace_ids ?? [];
                const roleId = formData.roles?.[0];
                const departmentId = formData.department_ids?.[0];

                if (!roleId) {
                    toast.error("Please select a role");
                    return;
                }
                // Workspace is optional - no validation needed
                // Department is optional - no validation needed

                const inviteData: any = {
                    email: formData.email,
                    first_name: formData.first_name,
                    last_name: formData.last_name,
                    role: formData.roles[0], // API expects single role
                    workspace_ids: workspaceIds
                };
                
                // Only include department_id if it's provided
                if (departmentId) {
                    inviteData.department_id = departmentId;
                }
                
                await mutateInviteUser.mutateAsync(inviteData);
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

    const handleCreateWorkspace = async (data: WorkspaceFormData): Promise<SdkWorkspace | void> => {
        try {
            const response = await mutateCreateWorkspace.mutateAsync({ data: { ...data, is_default: false } });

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

    const handleCreateRole = async (data: any) => {
        try {
            await mutateCreateRole.mutateAsync(data);
            // Refetch roles after successful creation
            // The mutation hook already handles invalidation
        } catch (error: any) {
            console.error('Failed to create role:', error);
            // Error toast is handled by the mutation hook
        }
    };

    const handleCreateDepartment = async (data: any) => {
        try {
            await mutateCreateDepartment.mutateAsync(data);
            // Refetch departments after successful creation
            // The mutation hook already handles invalidation
        } catch (error: any) {
            console.error('Failed to create department:', error);
            // Error toast is handled by the mutation hook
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
                        workspaces={(workspaces || []) as SdkWorkspace[]}
                        roles={roles}
                        departments={departments?.items || []}
                        onSubmit={handleSubmit}
                        onCreateWorkspace={handleCreateWorkspace}
                        onCreateRole={handleCreateRole}
                        onCreateDepartment={handleCreateDepartment}
                        isLoading={isLoading}
                        isCreatingWorkspace={mutateCreateWorkspace.isPending}
                        isCreatingRole={mutateCreateRole.isPending}
                        isCreatingDepartment={mutateCreateDepartment.isPending}
                        initialData={isEditMode && editUser ? (() => {
                            const roleNames = editUser.roles?.map((role: Role) => {
                                return typeof role === 'string' ? role : role.name;
                            }) || ['user'];
                            const eAny = editUser as any;
                            const data = {
                                email: editUser.email,
                                first_name: editUser.first_name,
                                last_name: editUser.last_name,
                                roles: roleNames,
                                workspace_ids: Array.isArray(eAny?.workspace_ids) ? eAny.workspace_ids : (editUser.workspace_id ? [editUser.workspace_id] : []),
                                department_ids: Array.isArray(eAny?.departments) ? eAny.departments.map((d: any) => d.id) : (editUser.metadata?.department_id ? [editUser.metadata.department_id] : []),
                                default_workspace_id: (eAny?.default_workspace_id) || (Array.isArray(eAny?.workspace_ids) && eAny.workspace_ids.includes(editUser.workspace_id) ? editUser.workspace_id : undefined)
                            };
                            return data;
                        })() : undefined}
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

export const InviteUserView = exportWithPermissions(
    InviteUserViewComponent,
    [
        PERMISSIONS.USER.CREATE,
        PERMISSIONS.USER.UPDATE
    ]
)
