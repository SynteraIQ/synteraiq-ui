'use client';

import { useMutateCreateWorkspace } from "@/src/features/compliance/api/use-mutate-create-workspace";
import { useMutateUpdateWorkspace } from "@/src/features/compliance/api/use-mutate-update-workspace";
import { useFetchWorkspaces } from "@/src/features/compliance/api/use-fetch-workspaces";
import { exportWithPermissions } from "@/src/features/compliance/hoc/export-with-permissions";
import { PERMISSIONS, WorkspaceForm, type WorkspaceFormData, type UpdateWorkspaceRequest } from "@synteraiq/compliance-iq";
import { Header, IQPanelView, useIqPanel } from "@synteraiq/design-system";
import { Building2, Edit2, Loader2 } from "lucide-react";
import { useMemo } from "react";
import { toast } from "sonner";

export const CreateWorkspaceViewComponent = () => {
    const { updateActiveView, viewProps, SidebarButton } = useIqPanel();

    // Get workspaceId from viewProps for edit mode
    const editWorkspaceId = viewProps?.workspaceId;
    const isEditMode = !!editWorkspaceId;

    // Fetch workspaces data
    const { data: workspacesResponse, isLoading } = useFetchWorkspaces();

    // Find the workspace to edit
    const editWorkspace = useMemo(() => {
        if (!isEditMode || !editWorkspaceId) return null;
        const workspaces = workspacesResponse?.data || [];
        return workspaces.find(w => w.id === editWorkspaceId) || null;
    }, [isEditMode, editWorkspaceId, workspacesResponse]);

    const { mutateAsync: createWorkspace, isPending: isCreating } = useMutateCreateWorkspace();
    const { mutateAsync: updateWorkspace, isPending: isUpdating } = useMutateUpdateWorkspace();
    const isPending = isCreating || isUpdating;

    const handleBack = () => {
        // Navigate back to workspaces list
        updateActiveView("list-workspaces");
    };

    const handleSubmit = async (formData: WorkspaceFormData) => {
        try {
            if (isEditMode && editWorkspaceId) {
                const updateData: UpdateWorkspaceRequest = {
                    name: formData.name,
                    slug: formData.slug,
                    description: formData.description,
                    is_default: formData.is_default,
                    ...(formData.domain && { settings: { domain: formData.domain } })
                };
                await updateWorkspace({
                    id: editWorkspaceId,
                    data: updateData
                });
                toast.success("Workspace updated successfully");
            } else {
                await createWorkspace({ data: formData });
                toast.success("Workspace created successfully");
            }
            updateActiveView("list-workspaces");
        } catch (error: any) {
            console.log(`Workspace ${isEditMode ? 'update' : 'creation'} error:`, JSON.stringify(error));
            const errorMessage = error?.message || `Failed to ${isEditMode ? 'update' : 'create'} workspace`;
            toast.error(errorMessage);
        }
    };

    // Show loading state for edit mode
    if (isEditMode && isLoading) {
        return (
            <IQPanelView>
                <Header
                    backButton
                    onBack={handleBack}
                    title="Edit Workspace"
                    description="Loading workspace details..."
                    icon={<Building2 className="h-4 w-4 text-blue-600" />}
                    rightElements={<SidebarButton />}
                />
                <div className="flex justify-center items-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
            </IQPanelView>
        );
    }

    return <IQPanelView>
        <Header
            backButton
            onBack={handleBack}
            title={isEditMode ? "Edit Workspace" : "Create Workspace"}
            description={isEditMode
                ? `Update workspace settings for ${editWorkspace?.name || 'workspace'}`
                : "Set up a new workspace for your team or project"}
            icon={isEditMode ? <Edit2 className="h-4 w-4 text-blue-600" /> : <Building2 className="h-4 w-4 text-blue-600" />}
            rightElements={(
                <SidebarButton />
            )}
        />
        <WorkspaceForm
            initialData={editWorkspace ? {
                name: editWorkspace.name,
                slug: editWorkspace.slug,
                description: editWorkspace.description || '',
                is_default: editWorkspace.is_default ?? false,
                domain: (editWorkspace.settings?.domain as string) || '',
            } : undefined}
            onSubmit={handleSubmit}
            onCancel={handleBack}
            isLoading={isPending}
            submitText={isEditMode ? "Update Workspace" : "Create Workspace"}
        />
    </IQPanelView>
};

export const CreateWorkspaceView = exportWithPermissions(
    CreateWorkspaceViewComponent,
    [
        PERMISSIONS.WORKSPACES.CREATE,
        PERMISSIONS.WORKSPACES.EDIT
    ]
)
