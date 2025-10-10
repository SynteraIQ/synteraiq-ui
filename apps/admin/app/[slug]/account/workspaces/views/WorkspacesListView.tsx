'use client';

import { useWorkspaceIQ } from '@/src/providers/WorkspaceIQContext';
import { Button, Header, IQPanelView, useIqPanel, Alert, AlertDescription, Breadcrumb } from '@synteraiq/design-system';
import { Building2, PlusIcon, Info, Plus } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useEffect, useState, useMemo } from 'react';
import { WorkspacesList } from '@/src/features/workspace/ui/WorkspacesList';
import { PERMISSIONS, type Workspace, type WorkspaceFormData } from '@synteraiq/compliance-iq';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { EmptyWorkspaceState } from '@/src/features/workspace/ui/EmptyWorkspaceState';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import CreateWorkspaceDialog from '../components/CreateWorkspaceDialog';
import EditWorkspaceDialog from '../components/EditWorkspaceDialog';
import { useMutateCreateWorkspace } from '@/src/features/compliance/api/use-mutate-create-workspace';
import { useMutateUpdateWorkspace } from '@/src/features/compliance/api/use-mutate-update-workspace';
import { useAuth } from '@/src/providers/AuthContext';
import { toast } from 'sonner';
// removed WorkspaceCreatedModal usage
import { getErrorMessage } from '@/src/utils/error-handler';

export const WorkspacesListViewComponent = () => {
    const { hasPermissions } = usePermissions();
    const { iqModules, refreshIQModules } = useAuth();
    // removed accountSlug (no longer needed for success modal)
    
    const {
        workspaces,
        paginatedWorkspaces,
        hasWorkspaces,
        isLoading,
        workspaceCount,
        selectedWorkspace,
        setSelectedWorkspace,
        currentPage,
        totalPages,
        pageSize,
        totalCount,
        handlePageChange,
        handlePageSizeChange,
        searchQuery,
        setSearchQuery
    } = useWorkspaceIQ();

    const { updateActiveView, SidebarButton, handleActionExecution } = useIqPanel();
    
    // State for create dialog and success modal
    const [showCreateDialog, setShowCreateDialog] = useState(false);
    // removed success modal state
    const [preSelectedModuleId, setPreSelectedModuleId] = useState<string | undefined>();
    const [createError, setCreateError] = useState<string | undefined>(undefined);
    const [showEditDialog, setShowEditDialog] = useState(false);
    const [editError, setEditError] = useState<string | undefined>(undefined);
    const [workspaceToEdit, setWorkspaceToEdit] = useState<Workspace | null>(null);
    
    const { mutateAsync: createWorkspace, isPending: isCreating } = useMutateCreateWorkspace();
    const { mutateAsync: updateWorkspace, isPending: isUpdating } = useMutateUpdateWorkspace();
    
    // Get available modules from auth context
    const availableModules = useMemo(() => {
        if (!iqModules?.modules) return [];
        return iqModules.modules
            .filter(m => m.category === 'product' && m.status === 'active')
            .map(m => ({
                id: m.id,
                name: m.name,
                description: m.description || '',
                enabled: m.enabled,
                status: 'available' as const,
                category: m.category,
                is_foundation: false,
                dependencies: [],
                features: [],
                icon: m.icon || 'grid',
                color: '#059669'
            }));
    }, [iqModules]);
    
    const enabledModules = availableModules.filter(m => m.enabled).map(m => m.id);

    // Custom edit handler to navigate to edit view
    const handleEditWorkspace = (workspace: Workspace) => {
        setWorkspaceToEdit(workspace);
        setEditError(undefined);
        setShowEditDialog(true);
    };
    const router = useRouter();
    const searchParams = useSearchParams();
    const { slug } = useRequiredSlug();

    // Check for action=create query parameter and module parameter
    useEffect(() => {
        const action = searchParams.get('action');
        const moduleId = searchParams.get('module');

        if (action === 'create') {
            // Open create dialog with module pre-selected if provided
            setPreSelectedModuleId(moduleId || undefined);
            setShowCreateDialog(true);

            // Remove the query parameter after triggering the dialog
            router.replace(`/${slug}/account/workspaces`);
        }
    }, [searchParams, router, slug]);
    
    // Handle workspace creation
    const handleCreateWorkspace = async (formData: WorkspaceFormData) => {
        try {
            setCreateError(undefined);
            const createData = {
                ...formData,
                is_default: false,
                settings: {
                    iq_modules: formData.iq_modules || []
                }
            } as any;
            delete (createData as any).iq_modules;
            
            const result = await createWorkspace({ data: createData });
            
            // Refresh data
            await refreshIQModules();
            // Workspace list will auto-refresh via context
            
            // Close create dialog
            setShowCreateDialog(false);
            
            // Success toast
            toast.success("Workspace created successfully");
        } catch (error: any) {
            console.error('Workspace creation error:', error);
            // Prefer server message/code if provided (e.g., DUPLICATE_WORKSPACE → 409)
            const serverMessage = error?.detail?.message || error?.response?.detail?.message || error?.message;
            const friendly = serverMessage || getErrorMessage(error) || 'Failed to create workspace';
            setCreateError(friendly);
        }
    };

    // Handle workspace update
    const handleUpdateWorkspace = async (formData: WorkspaceFormData) => {
        if (!workspaceToEdit) return;
        try {
            setEditError(undefined);
            const updateData = {
                name: formData.name,
                slug: formData.slug,
                description: formData.description,
                type: (formData as any).type,
                settings: { iq_modules: formData.iq_modules || [] }
            } as any;
            await updateWorkspace({ id: workspaceToEdit.id as any, data: updateData });
            toast.success('Workspace updated');
            setShowEditDialog(false);
        } catch (error: any) {
            console.error('Workspace update error:', error);
            const serverMessage = error?.detail?.message || error?.response?.detail?.message || error?.message;
            const friendly = serverMessage || getErrorMessage(error) || 'Failed to update workspace';
            setEditError(friendly);
        }
    };

    const handleGoBack = () => {
        router.push(`/${slug}/account`);
    };

    // Navigate to workspace landing when a workspace is selected from list
    const handleWorkspaceNavigate = (workspace: Workspace) => {
        if (!workspace?.slug) return;
        router.push(`/${slug}/account/workspaces/${workspace.slug}`);
    };

    // Check if user can create workspaces
    const canCreateWorkspace = hasPermissions(PERMISSIONS.WORKSPACE.CREATE);

    // Only show "Create Workspace" action if user has permission
    const quickActions = canCreateWorkspace ? [
        {
            id: 'create-workspace',
            label: 'Create Workspace',
            description: 'Set up a new workspace',
            onClick: () => {
                setPreSelectedModuleId(undefined);
                setShowCreateDialog(true);
            }
        }
    ] : [];

    // Show loading state
    if (isLoading) {
    return (
        <IQPanelView quickActions={quickActions} inputPlaceholder="Ask about workspaces..." showChat={true}>
            <div className="container mx-auto px-4 py-4 max-w-7xl">
                {/* Header with Create button */}
                <Header
                    backButton
                    onBack={handleGoBack}
                    title="Workspaces"
                    icon={<Building2 className="h-4 w-4 text-blue-600" />}
                    rightElements={
                        canCreateWorkspace ? (
                            <Button
                                onClick={() => {
                                    setPreSelectedModuleId(undefined);
                                    setShowCreateDialog(true);
                                }}
                                size="sm"
                                className="gap-2"
                            >
                                <Plus className="h-4 w-4" />
                                Create Workspace
                            </Button>
                        ) : null
                    }
                />
                
                <div className="py-8 flex justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
            </div>
        </IQPanelView>
    );
    }

    // Show empty state if no workspaces
    if (!hasWorkspaces) {
        return (
            <IQPanelView quickActions={quickActions} inputPlaceholder="Ask about workspaces..." showChat={true}>
                <div className="container mx-auto px-4 py-4 max-w-7xl">
                    {/* Header with Create button */}
                    <Header
                        backButton
                        onBack={handleGoBack}
                        title="Workspaces"
                        icon={<Building2 className="h-4 w-4 text-blue-600" />}
                        rightElements={
                            canCreateWorkspace ? (
                                <Button
                                    onClick={() => updateActiveView('create-workspace')}
                                    size="sm"
                                    className="gap-2"
                                >
                                    <Plus className="h-4 w-4" />
                                    Create Workspace
                                </Button>
                            ) : null
                    }
                />
                    
                    <EmptyWorkspaceState
                        onCreateWorkspace={() => {
                            setPreSelectedModuleId(undefined);
                            setShowCreateDialog(true);
                        }}
                    />
                </div>
            </IQPanelView>
        );
    }

    return (
        <IQPanelView quickActions={quickActions} inputPlaceholder="Ask about workspaces..." showChat={true}>
            <div className="container mx-auto px-4 py-4 max-w-7xl space-y-4">
                {/* Header with Create Workspace button */}
                <Header
                    backButton
                    onBack={handleGoBack}
                    title="Workspaces"
                    icon={<Building2 className="h-4 w-4 text-blue-600" />}
                    rightElements={
                        canCreateWorkspace ? (
                            <Button
                                onClick={() => {
                                    setPreSelectedModuleId(undefined);
                                    setShowCreateDialog(true);
                                }}
                                size="sm"
                                className="gap-2"
                            >
                                <Plus className="h-4 w-4" />
                                Create Workspace
                            </Button>
                        ) : null
                    }
                />

                {/* Section heading */}
                <div>
                    <p className="text-sm text-muted-foreground">Click on a workspace to access its modules and settings</p>
                </div>

                {/* Workspaces List */}
                <WorkspacesList
                    workspaces={workspaces}
                    paginatedWorkspaces={paginatedWorkspaces}
                    selectedWorkspace={selectedWorkspace}
                    onSelectWorkspace={handleWorkspaceNavigate}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    pageSize={pageSize}
                    totalCount={totalCount}
                    onPageChange={handlePageChange}
                    onPageSizeChange={handlePageSizeChange}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    isSearching={isLoading}
                    onEditWorkspace={handleEditWorkspace}
                />
            </div>

            {/* Create Workspace Dialog */}
            <CreateWorkspaceDialog
                open={showCreateDialog}
                onClose={() => {
                    setShowCreateDialog(false);
                    setPreSelectedModuleId(undefined);
                    setCreateError(undefined);
                }}
                onSubmit={handleCreateWorkspace}
                availableModules={availableModules}
                enabledModules={enabledModules}
                isLoading={isCreating}
                preSelectedModuleId={preSelectedModuleId}
                errorMessage={createError}
            />

            {/* Success modal removed */}

            {/* Edit Workspace Dialog */}
            <EditWorkspaceDialog
                open={showEditDialog}
                onClose={() => {
                    setShowEditDialog(false);
                    setWorkspaceToEdit(null);
                    setEditError(undefined);
                }}
                onSubmit={handleUpdateWorkspace}
                availableModules={availableModules}
                enabledModules={enabledModules}
                isLoading={isUpdating}
                errorMessage={editError}
                initialData={workspaceToEdit ? {
                    name: workspaceToEdit.name,
                    slug: workspaceToEdit.slug,
                    description: (workspaceToEdit as any).description || '',
                    iq_modules: (() => {
                        const modules = (workspaceToEdit as any).settings?.iq_modules;
                        if (Array.isArray(modules)) return modules;
                        if (modules && typeof modules === 'object') {
                            return Object.entries(modules)
                                .filter(([_, enabled]) => enabled === true)
                                .map(([moduleName]) => moduleName);
                        }
                        return [];
                    })(),
                    type: (workspaceToEdit as any).type
                } : undefined}
            />
        </IQPanelView>
    );
};

// workspace.read is a default permission for all authenticated users
// No need to wrap with exportWithPermissions
export const WorkspacesListView = WorkspacesListViewComponent;
