'use client';

import { useWorkspaceIQ } from '@/src/providers/WorkspaceIQContext';
import { Button, IQPanelView, Alert, AlertDescription, Card, Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@synteraiq/design-system';
import { PlusIcon, Info } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useState } from 'react';
import { WorkspacesList } from '@/src/features/workspace/ui/WorkspacesList';
import { PERMISSIONS, type Workspace, WorkspaceForm, type WorkspaceFormData, type UpdateWorkspaceRequest, type PlaybookOption } from '@synteraiq/compliance-iq';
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
import { usePlaybooks } from '@/src/hooks/usePlaybooks';
import { useAuth } from '@/src/providers/AuthContext';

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
    const { user, getAccessToken } = useAuth();
    
    const router = useRouter();
    const { slug } = useRequiredSlug();
    
    // Fetch available playbooks for selection
    const { playbooks: allPlaybooks } = usePlaybooks();
    
    // Convert playbooks to options for the form (Phase 2: use playbook IDs for atomic creation)
    const availablePlaybooks: PlaybookOption[] = allPlaybooks.map(pb => ({
        id: pb.id,
        name: pb.name,
        description: pb.description,
        icon: pb.icon,
        category: pb.category,
        domain: pb.domain
    }));
    
    // Dialog state
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [workspaceToEdit, setWorkspaceToEdit] = useState<Workspace | null>(null);
    const [editWorkspaceEnabledModules, setEditWorkspaceEnabledModules] = useState<string[]>([]);
    
    // Mutations
    const { mutateAsync: createWorkspace, isPending: isCreating } = useMutateCreateWorkspace();
    const { mutateAsync: updateWorkspace, isPending: isUpdating } = useMutateUpdateWorkspace();

    // Custom edit handler to open edit dialog with enabled playbooks
    const handleEditWorkspace = async (workspace: Workspace) => {
        setWorkspaceToEdit(workspace);
        
        // Use enabled_playbooks from workspace data (full objects in list response)
        const enabledIds = workspace.enabled_playbooks?.map(pb => pb.id) || [];
        setEditWorkspaceEnabledModules(enabledIds);
        
        setIsEditDialogOpen(true);
    };
    
    const handleCreateWorkspace = () => {
        setIsCreateDialogOpen(true);
    };

    // Submit handlers
    const handleCreateSubmit = async (formData: WorkspaceFormData) => {
        try {
            // Prepare workspace data with playbook_ids for atomic creation
            const workspaceData = {
                ...formData,
                is_default: false
                // playbook_ids already in formData from the form
            };
            
            const result = await createWorkspace({ data: workspaceData as any });
            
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
            // Update workspace metadata + enable playbooks atomically
            const updateData = {
                name: formData.name,
                slug: formData.slug,
                description: formData.description,
                type: (formData as any).type,
                playbook_ids: (formData as any).playbook_ids || []
            };
            
            await updateWorkspace({ id: workspaceToEdit.id, data: updateData as any });
            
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

    return (
        <>
            <IQPanelView quickActions={quickActions} inputPlaceholder={
                isLoading 
                    ? `Ask about ${workspacePluralLower} or configuration...`
                    : !hasWorkspaces
                        ? `Ask about ${workspaceSingularLower} creation and setup...`
                        : `Search ${workspacePluralLower} or ask questions...`
            } showChat={true}>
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

                {/* Loading State */}
                {isLoading && (
                    <div className={`${tokens.layout.pagePadding} py-1 ${tokens.layout.container}`}>
                        <Card className="p-8 text-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                            <p className="text-sm text-muted-foreground">Loading workspaces...</p>
                        </Card>
                    </div>
                )}

                {/* Empty State */}
                {!isLoading && !hasWorkspaces && (
                    <div className={`${tokens.layout.pagePadding} py-1 ${tokens.layout.container}`}>
                        <EmptyWorkspaceState onCreateWorkspace={handleCreateWorkspace} />
                    </div>
                )}

                {/* Workspaces List */}
                {!isLoading && hasWorkspaces && (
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
                )}
            </IQPanelView>
            
            {/* Create Dialog - Outside IQPanelView */}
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
                        availablePlaybooks={availablePlaybooks}
                        showPlaybookSelection={!isIndividual}
                    />
                </DialogContent>
            </Dialog>
            
            {/* Edit Dialog - Outside IQPanelView */}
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
                            availablePlaybooks={availablePlaybooks}
                            showPlaybookSelection={!isIndividual}
                            enabledPlaybookIds={editWorkspaceEnabledModules}
                        />
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
};

export const WorkspacesListView = exportWithPermissions(
    WorkspacesListViewComponent,
    [
        PERMISSIONS.WORKSPACE.READ
    ]
)

