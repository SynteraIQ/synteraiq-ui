'use client';

import { useWorkspaceIQ } from '@/src/providers/WorkspaceIQContext';
import { Button, IQPanelView, Alert, AlertDescription, Card, Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@synteraiq/design-system';
import { PlusIcon, Info } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useState, useEffect } from 'react';
import { WorkspacesList } from '@/src/features/workspace/ui/WorkspacesList';
import { PERMISSIONS, type Workspace, WorkspaceForm, type WorkspaceFormData } from '@synteraiq/compliance-iq';
import { useMutateCreateWorkspace } from '@/src/features/compliance/api/use-mutate-create-workspace';
import { useMutateUpdateWorkspace } from '@/src/features/compliance/api/use-mutate-update-workspace';
import { toast } from 'sonner';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { EmptyWorkspaceState } from '@/src/features/workspace/ui/EmptyWorkspaceState';
import { PageHeader } from '@synteraiq/design-system';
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

    const { hasPermissions } = usePermissions();
    const { workspaceSingular, workspacePlural, workspaceSingularLower, workspacePluralLower, isIndividual } = useWorkspaceTerminology();
    
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const searchParams = useSearchParams();
    
    // Dialog state
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [workspaceToEdit, setWorkspaceToEdit] = useState<Workspace | null>(null);
    const [defaultWorkspaceType, setDefaultWorkspaceType] = useState<'department' | 'business_unit' | 'other'>('department');
    
    // Mutations
    const { mutateAsync: createWorkspace, isPending: isCreating } = useMutateCreateWorkspace();
    const { mutateAsync: updateWorkspace, isPending: isUpdating } = useMutateUpdateWorkspace();

    // Handle query parameters to open create dialog
    useEffect(() => {
        const action = searchParams.get('action');
        const type = searchParams.get('type') as 'department' | 'business_unit' | 'other' | null;
        
        if (action === 'create') {
            setDefaultWorkspaceType(type || 'department');
            setIsCreateDialogOpen(true);
            
            // Clean up URL after opening dialog
            const newUrl = window.location.pathname;
            window.history.replaceState({}, '', newUrl);
        }
    }, [searchParams]);

    // Custom edit handler to open edit dialog
    const handleEditWorkspace = async (workspace: Workspace) => {
        setWorkspaceToEdit(workspace);
        setIsEditDialogOpen(true);
    };
    
    const handleCreateWorkspace = () => {
        setIsCreateDialogOpen(true);
    };

    // Submit handlers
    const handleCreateSubmit = async (formData: WorkspaceFormData) => {
        try {
            // Create workspace with minimal data (no is_default needed for enterprise)
            await createWorkspace({ data: formData as any });
            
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
            // Update workspace metadata only
            const updateData = {
                name: formData.name,
                slug: formData.slug,
                description: formData.description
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

    // Disable navigation on click - OUs are for organization only, not navigation
    // Users can navigate via Edit button or LeftNav when needed
    const handleWorkspaceNavigate = (workspace: Workspace) => {
        // No-op: clicking OU card does nothing
        // Edit button still works for editing OU details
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
                <PageHeader
                    title={workspacePlural}
                    actions={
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
                    <div className={`${tokens.layout.pagePadding} py-3 ${tokens.layout.container}`}>
                        <Card className="p-12 text-center">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto mb-4"></div>
                            <p className={tokens.text.helper}>Loading {workspacePluralLower}...</p>
                        </Card>
                    </div>
                )}

                {/* Empty State */}
                {!isLoading && !hasWorkspaces && (
                    <div className={`${tokens.layout.pagePadding} py-3 ${tokens.layout.container}`}>
                        <EmptyWorkspaceState onCreateWorkspace={handleCreateWorkspace} />
                    </div>
                )}

                {/* Workspaces List */}
                {!isLoading && hasWorkspaces && (
                    <div className={`${tokens.layout.pagePadding} py-3 ${tokens.layout.pageGap} ${tokens.layout.container}`}>
                        {/* Info Card - context-aware */}
                        <Alert className={`${tokens.alert.info} border`}>
                            <Info className="h-4 w-4" />
                            <AlertDescription className={tokens.text.helperXs}>
                                {isIndividual 
                                    ? `Your ${workspaceSingularLower} for organizing work and projects`
                                    : `Create ${workspacePluralLower} to organize your teams and manage access control`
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
                        <DialogTitle>Create {
                            defaultWorkspaceType === 'business_unit' ? 'Business Unit' :
                            defaultWorkspaceType === 'other' ? 'Workspace' :
                            'Department'
                        }</DialogTitle>
                        <DialogDescription>
                            Set up a new {
                                defaultWorkspaceType === 'business_unit' ? 'business unit or division' :
                                defaultWorkspaceType === 'other' ? 'custom workspace' :
                                'department'
                            } for your organization
                        </DialogDescription>
                    </DialogHeader>
                    <WorkspaceForm
                        onSubmit={handleCreateSubmit}
                        onCancel={() => setIsCreateDialogOpen(false)}
                        isLoading={isCreating}
                        submitText={`Create ${
                            defaultWorkspaceType === 'business_unit' ? 'Business Unit' :
                            defaultWorkspaceType === 'other' ? 'Workspace' :
                            'Department'
                        }`}
                        defaultType={defaultWorkspaceType}
                        compact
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

