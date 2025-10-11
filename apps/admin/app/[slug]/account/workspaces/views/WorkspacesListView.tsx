'use client';

import { useWorkspaceIQ } from '@/src/providers/WorkspaceIQContext';
import { Button, IQPanelView, Alert, AlertDescription, Card, Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@synteraiq/design-system';
import { PlusIcon, Info } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useState } from 'react';
import { WorkspacesList } from '@/src/features/workspace/ui/WorkspacesList';
import { PERMISSIONS, type Workspace, WorkspaceForm, type WorkspaceFormData, type UpdateWorkspaceRequest } from '@synteraiq/compliance-iq';
import { useMutateCreateWorkspace } from '@/src/features/compliance/api/use-mutate-create-workspace';
import { useMutateUpdateWorkspace } from '@/src/features/compliance/api/use-mutate-update-workspace';
import { toast } from 'sonner';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { EmptyWorkspaceState } from '@/src/features/workspace/ui/EmptyWorkspaceState';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { tokens } from '@/src/ui/styles/tokens';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { useWorkspaceTerminology } from '@/src/hooks/useWorkspaceTerminology';

export const WorkspacesListViewComponent = () => {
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

    const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
    const { hasPermissions } = usePermissions();
    const { workspaceSingular, workspacePlural, workspaceSingularLower, workspacePluralLower, isIndividual } = useWorkspaceTerminology();
    
    const router = useRouter();
    const { slug } = useRequiredSlug();
    
    // Dialog state
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [workspaceToEdit, setWorkspaceToEdit] = useState<Workspace | null>(null);
    
    // Mutations
    const { mutateAsync: createWorkspace, isPending: isCreating } = useMutateCreateWorkspace();
    const { mutateAsync: updateWorkspace, isPending: isUpdating } = useMutateUpdateWorkspace();

    // Custom edit handler to open edit dialog
    const handleEditWorkspace = (workspace: Workspace) => {
        setWorkspaceToEdit(workspace);
        setIsEditDialogOpen(true);
    };
    
    const handleCreateWorkspace = () => {
        setIsCreateDialogOpen(true);
    };

    // Submit handlers
    const handleCreateSubmit = async (formData: WorkspaceFormData) => {
        try {
            await createWorkspace({ data: { ...formData, is_default: false } as any });
            toast.success(`${workspaceSingular} created successfully`);
            setIsCreateDialogOpen(false);
        } catch (error: any) {
            const errorMessage = error?.message || `Failed to create ${workspaceSingularLower}`;
            toast.error(errorMessage);
        }
    };
    
    const handleEditSubmit = async (formData: WorkspaceFormData) => {
        if (!workspaceToEdit) return;
        try {
            const updateData: UpdateWorkspaceRequest = {
                name: formData.name,
                slug: formData.slug,
                description: formData.description,
                type: (formData as any).type
            };
            await updateWorkspace({ id: workspaceToEdit.id, data: updateData });
            toast.success(`${workspaceSingular} updated successfully`);
            setIsEditDialogOpen(false);
            setWorkspaceToEdit(null);
        } catch (error: any) {
            const errorMessage = error?.message || `Failed to update ${workspaceSingularLower}`;
            toast.error(errorMessage);
        }
    };

    // Navigate to workspace landing when a workspace is selected from list
    const handleWorkspaceNavigate = (workspace: Workspace) => {
        if (!workspace?.slug) return;
        router.push(`/${slug}/account/workspaces/${workspace.slug}`);
    };

    const quickActions = [
        {
            id: 'create-workspace',
            label: `Create ${workspaceSingular}`,
            description: `Set up a new ${workspaceSingularLower}`,
            onClick: handleCreateWorkspace
        }
    ];

    // Show loading state
    if (isLoading) {
        return (
            <IQPanelView quickActions={quickActions} inputPlaceholder={`Ask about ${workspacePluralLower} or configuration...`}>
                <HeaderWithContext
                    navigationStyle="breadcrumb"
                    onBack={smartGoBack}
                    breadcrumbs={breadcrumbs}
                    onBreadcrumbNavigate={navigateToBreadcrumb}
                    showWorkspaceContext={false}
                />
                <div className={`${tokens.layout.pagePadding} py-1 ${tokens.layout.container}`}>
                    <Card className="p-8 text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                        <p className="text-sm text-muted-foreground">Loading workspaces...</p>
                    </Card>
                </div>
            </IQPanelView>
        );
    }

    // Show empty state if no workspaces
    if (!hasWorkspaces) {
        return (
            <IQPanelView quickActions={quickActions} inputPlaceholder={`Ask about ${workspaceSingularLower} creation and setup...`}>
                <HeaderWithContext
                    navigationStyle="breadcrumb"
                    onBack={smartGoBack}
                    breadcrumbs={breadcrumbs}
                    onBreadcrumbNavigate={navigateToBreadcrumb}
                    showWorkspaceContext={false}
                    rightElements={
                        hasPermissions(PERMISSIONS.WORKSPACE.CREATE) && (
                            <Button
                                size="sm"
                                variant="default"
                                onClick={handleCreateWorkspace}
                                className="h-8"
                            >
                                <PlusIcon className="h-3 w-3 mr-1" />
                                Create {workspaceSingular}
                            </Button>
                        )
                    }
                />
                <div className={`${tokens.layout.pagePadding} py-1 ${tokens.layout.container}`}>
                    <EmptyWorkspaceState
                        onCreateWorkspace={handleCreateWorkspace}
                    />
                </div>
            </IQPanelView>
        );
    }

    return (
        <IQPanelView quickActions={quickActions} inputPlaceholder={`Search ${workspacePluralLower} or ask questions...`}>
            <HeaderWithContext
                navigationStyle="breadcrumb"
                onBack={smartGoBack}
                breadcrumbs={breadcrumbs}
                onBreadcrumbNavigate={navigateToBreadcrumb}
                showWorkspaceContext={false}
                rightElements={
                    hasPermissions(PERMISSIONS.WORKSPACE.CREATE) && (
                        <Button
                            onClick={handleCreateWorkspace}
                            size="sm"
                            variant="default"
                            className="h-8"
                        >
                            <PlusIcon className="h-3 w-3 mr-1" />
                            Create {workspaceSingular}
                        </Button>
                    )
                }
            />

            <div className={`${tokens.layout.pagePadding} py-1 ${tokens.layout.pageGap} ${tokens.layout.container}`}>
                {/* Info Card - context-aware */}
                <Alert className="bg-accent/30 border-accent">
                    <Info className="h-4 w-4" />
                    <AlertDescription className="text-xs">
                        {isIndividual 
                            ? `Your ${workspaceSingularLower} for organizing work and accessing modules`
                            : `Organize your company into ${workspacePluralLower} - each with their own users, roles, and modules`
                        }
                    </AlertDescription>
                </Alert>

                {/* Workspaces List Component */}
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
            
            {/* Create Dialog */}
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Create {workspaceSingular}</DialogTitle>
                        <DialogDescription>
                            Set up a new {workspaceSingularLower} for your organization
                        </DialogDescription>
                    </DialogHeader>
                    <WorkspaceForm
                        onSubmit={handleCreateSubmit}
                        onCancel={() => setIsCreateDialogOpen(false)}
                        isLoading={isCreating}
                        submitText={`Create ${workspaceSingular}`}
                        compact
                    />
                </DialogContent>
            </Dialog>
            
            {/* Edit Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Edit {workspaceSingular}</DialogTitle>
                        <DialogDescription>
                            Update {workspaceSingularLower} settings
                        </DialogDescription>
                    </DialogHeader>
                    {workspaceToEdit && (
                        <WorkspaceForm
                            initialData={{
                                name: workspaceToEdit.name,
                                slug: workspaceToEdit.slug,
                                description: workspaceToEdit.description || ''
                            }}
                            onSubmit={handleEditSubmit}
                            onCancel={() => {
                                setIsEditDialogOpen(false);
                                setWorkspaceToEdit(null);
                            }}
                            isLoading={isUpdating}
                            submitText={`Update ${workspaceSingular}`}
                            compact
                        />
                    )}
                </DialogContent>
            </Dialog>
        </IQPanelView>
    );
};

export const WorkspacesListView = exportWithPermissions(
    WorkspacesListViewComponent,
    [
        PERMISSIONS.WORKSPACE.READ
    ]
)
