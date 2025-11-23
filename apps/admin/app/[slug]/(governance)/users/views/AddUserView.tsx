'use client';

import { useState } from 'react';
import React from 'react';
import { toast } from 'sonner';
import { useFetchRoles } from '@/src/features/platform/auth/api/useFetchRoles';
import { useFetchDepartments } from '@/src/features/platform/departments/api/useFetchDepartments';
import { useWorkspaces } from '@/src/features/platform/workspace/hooks/useWorkspaces';
import { useMutateCreateUser } from '@/src/features/platform/users/api/use-mutate-create-user';
import { useMutateCreateWorkspace } from '@/src/features/platform/compliance/api/use-mutate-create-workspace';
import { useMutateCreateRole } from '@/src/features/platform/auth/api/useMutateCreateRole';
import { useMutateCreateDepartment } from '@/src/features/platform/departments/api/useMutateCreateDepartment';
import { ComplianceIQClient, InviteUserForm, PERMISSIONS, WorkspaceFormData } from '@synteraiq/compliance-iq';
import type { Workspace as SdkWorkspace } from '@synteraiq/compliance-iq/src/client/types';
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
} from 'lucide-react';
import { exportWithPermissions } from '@/src/features/platform/compliance/hoc/export-with-permissions';

interface AddUserViewProps {
    accountSlug: string;
}

export const AddUserViewComponent = ({ accountSlug }: AddUserViewProps) => {
    const { updateActiveView } = useIqPanel();
    const [isLoading, setIsLoading] = useState(false);

    // API hooks
    const { data: roles } = useFetchRoles();
    const { data: departments } = useFetchDepartments();
    const { data: workspaces } = useWorkspaces();
    const mutateCreateUser = useMutateCreateUser();
    const mutateCreateWorkspace = useMutateCreateWorkspace();
    const mutateCreateRole = useMutateCreateRole();
    const mutateCreateDepartment = useMutateCreateDepartment();

    const handleGoBack = () => {
        updateActiveView('users-list');
    };

    const handleSubmit = async (formData: InviteUserFormData) => {
        setIsLoading(true);
        try {
            // Convert multi-select format to API format (which expects UUIDs)
            const workspaceIds = formData.workspace_ids ?? [];
            const roleName = formData.roles?.[0];
            const departmentId = formData.department_ids?.[0];

            if (!roleName) {
                toast.error("Please select a role");
                return;
            }

            // Convert role name to role ID
            const selectedRole = roles?.items?.find((r: any) => r.name === roleName);
            const roleId = selectedRole?.id;

            if (!roleId) {
                toast.error("Invalid role selected");
                return;
            }

            const createData: any = {
                email: formData.email,
                first_name: formData.first_name,
                last_name: formData.last_name,
                password: formData.password, // Include password for Add User mode
                role_ids: [roleId], // API expects role_ids as UUID array
                workspace_ids: workspaceIds || [], // Ensure it's an array
                department_ids: departmentId ? [departmentId] : [] // API expects department_ids as UUID array
            };
            
            await mutateCreateUser.mutateAsync(createData);
            // Reset form or show success message
            toast.success("User created successfully", {
                description: "The new user has been created and can now log in."
            });
            updateActiveView('users-list');
        } catch (error: any) {
            console.error('Failed to create user:', error);
            toast.error("Failed to create user", {
                description: error?.message || "An unexpected error occurred"
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateWorkspace = async (data: WorkspaceFormData): Promise<SdkWorkspace | void> => {
        try {
            const result = await mutateCreateWorkspace.mutateAsync({ data: { ...data, is_default: false } });
            toast.success("Workspace created successfully");
            return result.data;
        } catch (error: any) {
            console.error('Failed to create workspace:', error);
            toast.error("Failed to create workspace", {
                description: error?.message || "An unexpected error occurred"
            });
        }
    };

    const handleCreateRole = async (data: any): Promise<void> => {
        try {
            await mutateCreateRole.mutateAsync(data);
            toast.success("Role created successfully");
        } catch (error: any) {
            console.error('Failed to create role:', error);
            toast.error("Failed to create role", {
                description: error?.message || "An unexpected error occurred"
            });
        }
    };

    const handleCreateDepartment = async (data: any): Promise<void> => {
        try {
            await mutateCreateDepartment.mutateAsync(data);
            toast.success("Department created successfully");
        } catch (error: any) {
            console.error('Failed to create department:', error);
            toast.error("Failed to create department", {
                description: error?.message || "An unexpected error occurred"
            });
        }
    };

    return (
        <IQPanelView>
            <Header
                onBack={handleGoBack}
                title="Add New User"
                description={`Create a new user account for ${accountSlug}`}
                icon={<UserPlus className="h-4 w-4 text-blue-600" />}
            />

            <div className="px-4 py-1 max-w-2xl mx-auto">
                {/* Add User Form */}
                <InviteUserForm
                    workspaces={(workspaces?.items || []) as SdkWorkspace[]}
                    roles={roles?.items?.map((r: any) => r.name) || []}
                    departments={departments?.items || []}
                    onSubmit={handleSubmit}
                    onCreateWorkspace={handleCreateWorkspace}
                    onCreateRole={handleCreateRole}
                    onCreateDepartment={handleCreateDepartment}
                    isLoading={isLoading}
                    isCreatingWorkspace={mutateCreateWorkspace.isPending}
                    isCreatingRole={mutateCreateRole.isPending}
                    isCreatingDepartment={mutateCreateDepartment.isPending}
                    isEditMode={false}
                    isAddMode={true}
                    backButton={
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="text-xs"
                            onClick={handleGoBack}
                        >
                            <ArrowLeft className="h-3 w-3 mr-1" />
                            Back to Users
                        </Button>
                    }
                />
            </div>
        </IQPanelView>
    );
};

export const AddUserView = exportWithPermissions(
    AddUserViewComponent,
    [
        PERMISSIONS.USER.CREATE
    ]
);