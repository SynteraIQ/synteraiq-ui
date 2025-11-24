'use client';

import { useWorkspaceIQ } from '@/src/features/platform/workspace/providers/WorkspaceIQContext';
import { Button, IQPanelView, Badge, Card, Dialog, DialogContent, DialogHeader, DialogTitle, linearTokens, LinearTable, LinearTableColumn, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, getAccountModuleIcon, AddButton } from '@synteraiq/design-system';
import { PlusIcon, Edit2, Trash2, Users, MoreVertical } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { PERMISSIONS, type Workspace, WorkspaceForm, type WorkspaceFormData } from '@synteraiq/compliance-iq';
import { useMutateCreateWorkspace } from '@/src/features/platform/compliance/api/use-mutate-create-workspace';
import { useMutateUpdateWorkspace } from '@/src/features/platform/compliance/api/use-mutate-update-workspace';
import { toast } from 'sonner';
import { exportWithPermissions } from '@/src/features/platform/compliance/hoc/export-with-permissions';
import { EmptyWorkspaceState } from '@/src/features/platform/workspace/ui/EmptyWorkspaceState';
import { usePermissions } from '@/src/features/platform/compliance/hooks/use-permissions';
import { useWorkspaceTerminology } from '@/src/features/platform/workspace/hooks/useWorkspaceTerminology';
import { WorkspaceMembersDialog } from './WorkspaceMembersDialog';

export const WorkspacesListViewComponent = () => {
    const {
        workspaces,
        hasWorkspaces,
        isLoading,
        selectedWorkspace,
        setSelectedWorkspace,
    } = useWorkspaceIQ();

    const { hasPermissions } = usePermissions();
    const { workspaceSingular, workspacePlural, workspaceSingularLower, workspacePluralLower, isIndividual } = useWorkspaceTerminology();
    
    const searchParams = useSearchParams();
    
    // Dialog state
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [workspaceToEdit, setWorkspaceToEdit] = useState<Workspace | null>(null);
    const [defaultWorkspaceType, setDefaultWorkspaceType] = useState<'business_unit' | 'other'>('business_unit');
    const [isMembersDialogOpen, setIsMembersDialogOpen] = useState(false);
    const [workspaceForMembers, setWorkspaceForMembers] = useState<Workspace | null>(null);
    
    // Mutations
    const { mutateAsync: createWorkspace, isPending: isCreating } = useMutateCreateWorkspace();
    const { mutateAsync: updateWorkspace, isPending: isUpdating } = useMutateUpdateWorkspace();

    // Handle query parameters to open create dialog
    useEffect(() => {
        const action = searchParams.get('action');
        const type = searchParams.get('type') as 'business_unit' | 'other' | null;
        
        if (action === 'create') {
            // Default to business_unit if no type specified
            const finalType = type || 'business_unit';
            setDefaultWorkspaceType(finalType);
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

    const handleManageMembers = (workspace: Workspace) => {
        setWorkspaceForMembers(workspace);
        setIsMembersDialogOpen(true);
    };

    // Define table columns for LinearTable
    const columns: LinearTableColumn<Workspace>[] = [
        {
            key: 'name',
            label: 'Name',
            render: (workspace: Workspace) => (
                <div className="flex items-center gap-2.5">
                    <div className="flex-shrink-0">
                        {getAccountModuleIcon('business-units', 'h-3.5 w-3.5 text-muted-foreground')}
                    </div>
                    <div className="min-w-0">
                        <p className="font-medium text-sm truncate">{workspace.name}</p>
                        {workspace.description && (
                            <p className="text-xs text-muted-foreground/70 truncate">{workspace.description}</p>
                        )}
                    </div>
                </div>
            )
        },
        {
            key: 'type',
            label: 'Type',
            render: (workspace: Workspace) => (
                <span className="text-sm text-foreground/80 capitalize">
                    {workspace.type?.replace('_', ' ') || 'Standard'}
                </span>
            )
        },
        {
            key: 'status',
            label: 'Status',
            render: (workspace: Workspace) => (
                <div>
                    {workspace.is_active ? (
                        <Badge variant="success">Active</Badge>
                    ) : (
                        <Badge variant="secondary">Inactive</Badge>
                    )}
                </div>
            )
        }
    ];
    
    const handleCreateWorkspace = () => {
        setIsCreateDialogOpen(true);
    };

    // Submit handlers
    const handleCreateSubmit = async (formData: WorkspaceFormData) => {
        try {
            // Create workspace with minimal data (no is_default needed for enterprise)
            await createWorkspace({ data: formData as any });

            toast.success(`${workspaceSingular} created successfully`);
            handleCreateDialogClose(false);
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
            handleEditDialogClose(false);
        } catch (error: any) {
            const errorMessage = error?.message || `Failed to update ${workspaceSingularLower}`;
            toast.error(errorMessage);
        }
    };

    // ✅ Cleanup handler for Create dialog
    const handleCreateDialogClose = (open: boolean) => {
        setIsCreateDialogOpen(open);
        // WorkspaceForm manages its own internal form state
    };

    // ✅ Cleanup handler for Edit dialog
    const handleEditDialogClose = (open: boolean) => {
        setIsEditDialogOpen(open);
        if (!open) {
            setWorkspaceToEdit(null);  // Clear stale state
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
                <div className="px-6 py-4 space-y-3">
                    {/* Loading State */}
                    {isLoading && (
                        <Card className="p-12 text-center">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto mb-4"></div>
                            <p className="text-sm text-muted-foreground">Loading {workspacePluralLower}...</p>
                        </Card>
                    )}

                    {/* Empty State */}
                    {!isLoading && !hasWorkspaces && (
                        <EmptyWorkspaceState onCreateWorkspace={handleCreateWorkspace} />
                    )}

                    {/* Workspaces List - Linear Style */}
                    {!isLoading && hasWorkspaces && (
                        <LinearTable
                                data={workspaces}
                                columns={columns}
                                searchFields={['name', 'description', 'type']}
                                searchPlaceholder="Search workspaces..."
                                itemName="workspaces"
                                onRowClick={handleWorkspaceNavigate}
                                selectedItem={selectedWorkspace}
                                getItemId={(workspace) => workspace.id}
                                renderRowActions={(workspace) => (
                                    <div className="flex items-center gap-1">
                                    {/* Primary Action: Manage Members - Always Visible */}
                                    {hasPermissions(PERMISSIONS.WORKSPACE.READ) && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleManageMembers(workspace);
                                            }}
                                            className="h-7 px-2.5 text-xs font-medium text-green-600 hover:bg-green-50 hover:text-green-700 dark:text-green-400 dark:hover:bg-green-950/50 dark:hover:text-green-300"
                                            title="Manage Members"
                                        >
                                            <div className="relative mr-1.5">
                                                <Users className="h-3.5 w-3.5" />
                                                {workspace.member_count !== undefined && workspace.member_count > 0 && (
                                                    <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-green-600 text-[9px] font-bold text-white dark:bg-green-500">
                                                        {workspace.member_count}
                                                    </span>
                                                )}
                                            </div>
                                            Members
                                        </Button>
                                    )}
                                        
                                        {/* Secondary Actions: Edit/Delete - Hidden in Menu */}
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-6 w-6 p-0 hover:bg-muted"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    <MoreVertical className="h-3.5 w-3.5 text-muted-foreground" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="w-44">
                                                {hasPermissions(PERMISSIONS.WORKSPACE.UPDATE) && (
                                                    <DropdownMenuItem
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleEditWorkspace(workspace);
                                                        }}
                                                        className="text-xs cursor-pointer"
                                                    >
                                                        <Edit2 className="h-3 w-3 mr-2" />
                                                        Edit Details
                                                    </DropdownMenuItem>
                                                )}
                                                {hasPermissions(PERMISSIONS.WORKSPACE.DELETE) && (
                                                    <>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                toast.info('Delete workspace feature coming soon');
                                                            }}
                                                            className="text-xs cursor-pointer text-destructive focus:text-destructive"
                                                        >
                                                            <Trash2 className="h-3 w-3 mr-2" />
                                                            Delete Workspace
                                                        </DropdownMenuItem>
                                                    </>
                                                )}
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                )}
                            />
                    )}
                </div>
            </IQPanelView>
            
            {/* Create Dialog */}
            <Dialog open={isCreateDialogOpen} onOpenChange={handleCreateDialogClose}>
                <DialogContent className={linearTokens.dialog.content}>
                    <DialogHeader className={linearTokens.dialog.header}>
                        <DialogTitle className={linearTokens.dialog.title}>Create organization</DialogTitle>
                    </DialogHeader>
                    <WorkspaceForm
                        onSubmit={handleCreateSubmit}
                        onCancel={() => handleCreateDialogClose(false)}
                        isLoading={isCreating}
                        submitText="Create"
                        defaultType={defaultWorkspaceType}
                        compact
                    />
                </DialogContent>
            </Dialog>
            
            {/* Edit Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={handleEditDialogClose}>
                <DialogContent className={linearTokens.dialog.content}>
                    <DialogHeader className={linearTokens.dialog.header}>
                        <DialogTitle className={linearTokens.dialog.title}>Edit organization</DialogTitle>
                    </DialogHeader>
                    {workspaceToEdit && (
                        <WorkspaceForm
                            initialData={{
                                name: workspaceToEdit.name,
                                slug: workspaceToEdit.slug,
                                description: workspaceToEdit.description || ''
                            }}
                            onSubmit={handleEditSubmit}
                            onCancel={() => handleEditDialogClose(false)}
                            isLoading={isUpdating}
                            submitText="Update"
                            compact
                        />
                    )}
                </DialogContent>
            </Dialog>

            {/* Workspace Members Dialog */}
            <WorkspaceMembersDialog
                workspace={workspaceForMembers}
                isOpen={isMembersDialogOpen}
                onClose={() => {
                    setIsMembersDialogOpen(false);
                    setWorkspaceForMembers(null);
                }}
            />
        </>
    );
};

// No permission protection on the view itself - READ is public to all authenticated users
// Action permissions (CREATE/UPDATE/DELETE) are checked within the component
export const WorkspacesListView = WorkspacesListViewComponent;

