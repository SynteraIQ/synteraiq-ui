'use client';

import { useMutateCreateWorkspace } from "@/src/features/compliance/api/use-mutate-create-workspace";
import { useMutateUpdateWorkspace } from "@/src/features/compliance/api/use-mutate-update-workspace";
import { useFetchWorkspaces } from "@/src/features/compliance/api/use-fetch-workspaces";
import { exportWithPermissions } from "@/src/features/compliance/hoc/export-with-permissions";
import { PERMISSIONS, WorkspaceForm, type WorkspaceFormData, type UpdateWorkspaceRequest, type IQModuleOption } from "@synteraiq/compliance-iq";
import { Header, IQPanelView, useIqPanel } from "@synteraiq/design-system";
import { Building2, Edit2, Loader2 } from "lucide-react";
import { useMemo } from "react";
import { toast } from "sonner";
import { useAuth } from "@/src/providers/AuthContext";

export const CreateWorkspaceViewComponent = () => {
    const { updateActiveView, viewProps, SidebarButton } = useIqPanel();
    const { iqModules, refreshIQModules } = useAuth();

    // Get workspaceId from viewProps for edit mode
    const editWorkspaceId = viewProps?.workspaceId;
    const isEditMode = !!editWorkspaceId;

    // Get moduleId from viewProps when coming from Enable Module button
    const preSelectedModuleId = viewProps?.moduleId;

    // Fetch workspaces data
    const { data: workspacesResponse, isLoading } = useFetchWorkspaces();

    // Get IQ modules from auth context instead of making API call
    const availableModules = useMemo(() => {
        if (!iqModules?.modules) {
            return [];
        }

        // If coming from Enable Module, only show that specific module
        if (preSelectedModuleId) {
            const selectedModule = iqModules.modules.find(m => m.id === preSelectedModuleId);
            if (selectedModule) {
                // Map specific module colors
                const moduleColors: Record<string, string> = {
                    'capexiq': '#059669', // Green for CapEx
                    'aopiq': '#3B82F6',   // Blue for AOP
                    'fieldiq': '#DC2626', // Red for Field
                    'knowledgeiq': '#8B5CF6' // Purple for Knowledge
                };

                return [{
                    id: selectedModule.id,
                    name: selectedModule.name,
                    description: selectedModule.description || '',
                    enabled: selectedModule.enabled,
                    status: 'available',
                    category: selectedModule.category || 'Finance',
                    is_foundation: false,
                    dependencies: [],
                    features: [],
                    icon: selectedModule.icon || 'currency-dollar',
                    color: moduleColors[selectedModule.id] || '#059669'
                }];
            }
        }

        // Otherwise show all available product modules
        const modules = iqModules.modules
            .filter(m => m.category === 'product' && (m.can_activate || m.enabled))
            .map(m => ({
                id: m.id,
                name: m.name,
                description: m.description || '',
                enabled: m.enabled,
                status: 'available',
                category: m.category,
                is_foundation: false,
                dependencies: [],
                features: [],
                icon: m.icon || 'default',
                color: '#059669'
            }));
        return modules;
    }, [iqModules, preSelectedModuleId]) as any[];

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
                    settings: {
                        iq_modules: formData.iq_modules || []
                    }
                };
                await updateWorkspace({
                    id: editWorkspaceId,
                    data: updateData
                });
                toast.success("Workspace updated successfully");
            } else {
                // For create, we need to pass settings with iq_modules
                const createData = {
                    ...formData,
                    is_default: false, // Always false since we removed this option
                    settings: {
                        iq_modules: formData.iq_modules || []
                    }
                };
                // Remove iq_modules from top level as it should be in settings
                delete (createData as any).iq_modules;
                await createWorkspace({ data: createData });
                toast.success("Workspace created successfully");
                // Refresh IQ modules to update the module status on landing page
                await refreshIQModules();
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
        <div className="max-w-3xl mx-auto">
        <WorkspaceForm
            initialData={editWorkspace ? {
                name: editWorkspace.name,
                slug: editWorkspace.slug,
                description: editWorkspace.description || '',
                iq_modules: (() => {
                    const modules = editWorkspace.settings?.iq_modules;
                    // Handle both array and object formats
                    if (Array.isArray(modules)) {
                        return modules;
                    } else if (modules && typeof modules === 'object') {
                        // Convert object format {ModuleName: true/false} to array of enabled modules
                        return Object.entries(modules)
                            .filter(([_, enabled]) => enabled === true)
                            .map(([moduleName]) => moduleName);
                    }
                    return [];
                })(),
            } : preSelectedModuleId ? {
                // Pre-select the module when coming from Enable Module button
                // Note: The module ID needs to match exactly what's available in the modules list
                iq_modules: [preSelectedModuleId],
                name: '',  // User can fill this
                slug: '',  // Will be auto-generated
                description: ''  // Optional
            } : undefined}
            onSubmit={handleSubmit}
            onCancel={handleBack}
            isLoading={isPending}
            submitText={isEditMode ? "Update Workspace" : "Create Workspace"}
            iqModules={availableModules}
            isLoadingModules={false}
            modulesError={undefined}
            enabledModules={availableModules.filter((m: any) => m.enabled).map((m: any) => m.id)}
        />
        </div>
    </IQPanelView>
};

export const CreateWorkspaceView = exportWithPermissions(
    CreateWorkspaceViewComponent,
    [
        PERMISSIONS.WORKSPACE.CREATE,
        PERMISSIONS.WORKSPACE.UPDATE
    ]
)
