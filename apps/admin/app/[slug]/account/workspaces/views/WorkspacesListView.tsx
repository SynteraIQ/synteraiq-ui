'use client';

import { useWorkspaceIQ } from '@/src/providers/WorkspaceIQContext';
import { Button, IQPanelView, Badge, Card, Dialog, DialogContent, DialogHeader, DialogTitle, linearTokens } from '@synteraiq/design-system';
import { PlusIcon, Info, Building2, Edit2, Trash2 } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { PERMISSIONS, type Workspace, WorkspaceForm, type WorkspaceFormData } from '@synteraiq/compliance-iq';
import { useMutateCreateWorkspace } from '@/src/features/compliance/api/use-mutate-create-workspace';
import { useMutateUpdateWorkspace } from '@/src/features/compliance/api/use-mutate-update-workspace';
import { toast } from 'sonner';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { EmptyWorkspaceState } from '@/src/features/workspace/ui/EmptyWorkspaceState';
import { tokens } from '@/src/ui/styles/tokens';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { useWorkspaceTerminology } from '@/src/hooks/useWorkspaceTerminology';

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
                <div className={`${tokens.layout.pagePadding} py-4 ${tokens.layout.pageGap} ${tokens.layout.container}`}>
                    {/* Loading State */}
                    {isLoading && (
                        <Card className="p-12 text-center">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto mb-4"></div>
                            <p className={tokens.text.helper}>Loading {workspacePluralLower}...</p>
                        </Card>
                    )}

                    {/* Empty State */}
                    {!isLoading && !hasWorkspaces && (
                        <EmptyWorkspaceState onCreateWorkspace={handleCreateWorkspace} />
                    )}

                    {/* Workspaces List - Linear Style */}
                    {!isLoading && hasWorkspaces && (
                        <div className="space-y-3">
                            {/* Info */}
                            <div className="flex items-center gap-2">
                                <Info className="h-3.5 w-3.5 text-muted-foreground/60" />
                                <p className="text-xs text-muted-foreground">
                                    {workspaces.length} {workspacePluralLower}
                                </p>
                            </div>
                            
                            {/* Table */}
                            <div className="border border-border/40 rounded-lg overflow-hidden">
                                <table className="w-full">
                                    <thead className="bg-muted/30 border-b border-border/40">
                                        <tr>
                                            <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">Name</th>
                                            <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '200px'}}>Type</th>
                                            <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '150px'}}>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {workspaces.map((workspace) => (
                                            <tr 
                                                key={workspace.id}
                                                onClick={() => handleWorkspaceNavigate(workspace)}
                                                className={`border-b border-border/20 hover:bg-muted/30 cursor-pointer transition-colors group ${
                                                    selectedWorkspace?.id === workspace.id ? 'bg-muted/50' : ''
                                                }`}
                                            >
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className="flex-shrink-0 w-5 h-5 rounded flex items-center justify-center bg-muted/50">
                                                            <Building2 className="h-3 w-3 text-muted-foreground" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="font-medium text-sm truncate">{workspace.name}</p>
                                                            {workspace.description && (
                                                                <p className="text-xs text-muted-foreground/70 truncate">{workspace.description}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className="text-sm text-foreground/80 capitalize">
                                                        {workspace.type?.replace('_', ' ') || 'Standard'}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center justify-between">
                                                        <div>
                                                            {workspace.is_active ? (
                                                                <Badge variant="success">Active</Badge>
                                                            ) : (
                                                                <Badge variant="secondary">Inactive</Badge>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            {hasPermissions(PERMISSIONS.WORKSPACE.UPDATE) && (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        handleEditWorkspace(workspace);
                                                                    }}
                                                                    title="Edit"
                                                                    className="h-7 w-7 p-0 hover:bg-muted"
                                                                >
                                                                    <Edit2 className="h-3.5 w-3.5 text-muted-foreground" />
                                                                </Button>
                                                            )}
                                                            {hasPermissions(PERMISSIONS.WORKSPACE.DELETE) && (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        // Add delete handler
                                                                    }}
                                                                    title="Delete"
                                                                    className="h-7 w-7 p-0 hover:bg-destructive/10 hover:text-destructive"
                                                                >
                                                                    <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                                                                </Button>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </IQPanelView>
            
            {/* Create Dialog */}
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogContent className={linearTokens.dialog.content}>
                    <DialogHeader className={linearTokens.dialog.header}>
                        <DialogTitle className={linearTokens.dialog.title}>Create organization</DialogTitle>
                    </DialogHeader>
                    <WorkspaceForm
                        onSubmit={handleCreateSubmit}
                        onCancel={() => setIsCreateDialogOpen(false)}
                        isLoading={isCreating}
                        submitText="Create"
                        defaultType={defaultWorkspaceType}
                        compact
                    />
                </DialogContent>
            </Dialog>
            
            {/* Edit Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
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
                            onCancel={() => {
                                setIsEditDialogOpen(false);
                                setWorkspaceToEdit(null);
                            }}
                            isLoading={isUpdating}
                            submitText="Update"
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

