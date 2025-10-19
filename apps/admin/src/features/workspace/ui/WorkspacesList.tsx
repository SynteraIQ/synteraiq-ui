import { Badge, Button, cn, Column, DataTable, getStatusBadgeVariant, type SemanticStatus } from "@synteraiq/design-system";
import { Building2, Globe, Settings, Users, Edit2, Trash2, Briefcase, Grid3x3, Workflow, User as UserIcon, Boxes, HelpCircle } from 'lucide-react';
import type { Workspace } from '@synteraiq/compliance-iq';
import { useState } from 'react';
import { DeleteWorkspaceDialog } from './DeleteWorkspaceDialog';
import { useMutateDeleteWorkspace } from '@/src/features/compliance/api/use-mutate-delete-workspace';
import { useValidateWorkspaceDeletion } from '@/src/features/compliance/api/use-validate-workspace-deletion';
import { toast } from 'sonner';

interface WorkspacesListProps {
    workspaces: Workspace[]; // Full list for filtering
    paginatedWorkspaces?: Workspace[]; // Already paginated data for display
    selectedWorkspace: Workspace | null;
    onSelectWorkspace: (workspace: Workspace) => void;
    onFilteredWorkspacesChange?: (workspaces: Workspace[]) => void;
    currentPage?: number;
    totalPages?: number;
    pageSize?: number;
    totalCount?: number;
    onPageChange?: (page: number) => void;
    onPageSizeChange?: (pageSize: number) => void;
    searchQuery?: string;
    onSearchChange?: (query: string) => void;
    isSearching?: boolean;
    onEditWorkspace?: (workspace: Workspace) => void;
    onDeleteWorkspace?: (workspace: Workspace) => void;
}

function getWorkspaceTypeIcon(type?: string) {
    switch (type) {
        case 'department':
            return <Boxes className="h-4 w-4 text-blue-600" />;
        case 'business_unit':
            return <Building2 className="h-4 w-4 text-purple-600" />;
        case 'other':
            return <HelpCircle className="h-4 w-4 text-gray-600" />;
        // Legacy types (for backward compatibility)
        case 'personal':
            return <UserIcon className="h-4 w-4 text-primary" />;
        case 'project':
            return <Workflow className="h-4 w-4 text-primary" />;
        default:
            return <Boxes className="h-4 w-4 text-blue-600" />; // Default to department icon
    }
}

function getWorkspaceTypeLabel(type?: string) {
    switch (type) {
        case 'department':
            return 'Department';
        case 'business_unit':
            return 'Business Unit';
        case 'other':
            return 'Other';
        // Legacy types (for backward compatibility)
        case 'personal':
            return 'Personal';
        case 'project':
            return 'Project';
        default:
            return 'Department';
    }
}

export function WorkspacesList({
    workspaces,
    paginatedWorkspaces,
    selectedWorkspace,
    onSelectWorkspace,
    onFilteredWorkspacesChange,
    currentPage = 1,
    totalPages,
    pageSize = 15,
    totalCount,
    onPageChange,
    onPageSizeChange,
    searchQuery,
    onSearchChange,
    isSearching,
    onEditWorkspace,
    onDeleteWorkspace
}: WorkspacesListProps) {
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [workspaceToDelete, setWorkspaceToDelete] = useState<Workspace | null>(null);
    const [validationError, setValidationError] = useState<string | null>(null);
    const { mutate: deleteWorkspace, isPending: isDeleting } = useMutateDeleteWorkspace();
    const { mutate: validateDeletion, isPending: isValidating } = useValidateWorkspaceDeletion();

    const handleDeleteClick = async (workspace: Workspace) => {
        // Validate deletion first
        validateDeletion(workspace.id, {
            onSuccess: (validation) => {
                // Check if we have the detailed response structure
                const canDelete = validation.details?.can_delete ?? validation.can_delete;
                const blockers = validation.details?.blockers || [];
                const warnings = validation.details?.warnings || [];

                // Always check the message for "can be deleted" phrase as well
                const messageAllowsDeletion = validation.message?.toLowerCase().includes('can be deleted');

                if (canDelete || messageAllowsDeletion) {
                    // Workspace can be deleted, show the dialog
                    setWorkspaceToDelete(workspace);
                    setValidationError(null);
                    setDeleteDialogOpen(true);

                    // If there are warnings, show them
                    if (warnings.length > 0) {
                        setValidationError(`Warning: ${warnings.join(', ')}`);
                    }
                } else {
                    // Show blockers in the toast
                    if (blockers.length > 0) {
                        // Show each blocker as a separate toast or combine them
                        const blockersMessage = blockers.join('\n');
                        toast.error(validation.message || 'Workspace cannot be deleted', {
                            description: blockersMessage
                        });
                    } else {
                        // Fallback to simple message
                        const errorMsg = validation.message || validation.reason || 'This workspace cannot be deleted';
                        toast.error(errorMsg);
                    }

                    // Additional info if available (for backward compatibility)
                    if (validation.active_users_count || validation.active_resources_count) {
                        const details = [];
                        if (validation.active_users_count) {
                            details.push(`${validation.active_users_count} active users`);
                        }
                        if (validation.active_resources_count) {
                            details.push(`${validation.active_resources_count} active resources`);
                        }
                        toast.error(`Cannot delete: ${details.join(', ')}`);
                    }
                }
            },
            onError: (error) => {
                // If validation fails, still allow showing the dialog but with a warning
                setWorkspaceToDelete(workspace);
                setValidationError('Unable to validate deletion. Proceed with caution.');
                setDeleteDialogOpen(true);
            }
        });
    };

    const handleConfirmDelete = () => {
        if (workspaceToDelete) {
            deleteWorkspace(workspaceToDelete.id, {
                onSuccess: () => {
                    setDeleteDialogOpen(false);
                    setWorkspaceToDelete(null);
                    setValidationError(null);
                    onDeleteWorkspace?.(workspaceToDelete);
                }
            });
        }
    };

    // Use paginated data if provided, otherwise use full workspaces list
    const displayData = paginatedWorkspaces || workspaces;

    const columns: Column<Workspace>[] = [
        {
            key: 'name',
            label: 'Workspace',
            render: (workspace) => (
                <div className="flex flex-col space-y-1">
                    <div className="flex items-center space-x-2">
                        {getWorkspaceTypeIcon((workspace as any).type)}
                        <span className="font-medium">{workspace.name}</span>
                    </div>
                    {workspace.description && (
                        <span className="text-xs text-muted-foreground line-clamp-1 pl-6">
                            {workspace.description}
                        </span>
                    )}
                </div>
            )
        },
        {
            key: 'type',
            label: 'Type',
            render: (workspace) => (
                <div className="flex items-center gap-2">
                    {getWorkspaceTypeIcon((workspace as any).type)}
                    <span className="text-sm text-muted-foreground">
                        {getWorkspaceTypeLabel((workspace as any).type)}
                    </span>
                </div>
            )
        },
        {
            key: 'updated_at',
            label: 'Last Updated',
            render: (workspace) => (
                <div className="text-xs text-muted-foreground">
                    {new Date(workspace.updated_at || workspace.created_at).toLocaleDateString()}
                </div>
            )
        },
        {
            key: 'actions',
            label: '',
            render: (workspace) => (
                <div className="flex items-center gap-1">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={(e) => {
                            e.stopPropagation();
                            onEditWorkspace?.(workspace);
                        }}
                        title="Edit workspace"
                    >
                        <Edit2 className="h-4 w-4" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 hover:text-destructive"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteClick(workspace);
                        }}
                        disabled={isValidating}
                        title="Delete organization unit"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            )
        },
    ];

    return (
        <>

            {/* Count indicator removed for consistent look & feel */}

            {/* Mobile: Cards View */}
            <div className="block sm:hidden space-y-3">
                {displayData.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                        No workspaces found
                    </div>
                ) : (
                    displayData.map((workspace) => (
                        <div
                            key={workspace.id}
                            className="p-4 border rounded-lg border-border bg-card"
                        >
                            {/* Header: Workspace Name */}
                            <div className="flex items-start justify-between gap-3 mb-3">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center space-x-2 mb-1">
                                        {getWorkspaceTypeIcon((workspace as any).type)}
                                        <h3 className="font-medium text-sm leading-tight truncate">
                                            {workspace.name}
                                        </h3>
                                    </div>
                                    <div className="flex items-center gap-2 mt-2">
                                        <Badge variant="outline" className="text-xs px-2 py-0.5">
                                            {getWorkspaceTypeLabel((workspace as any).type)}
                                        </Badge>
                                    </div>
                                </div>
                            </div>

                            {/* Description */}
                            {workspace.description && (
                                <div className="mb-3">
                                    <p className="text-xs text-muted-foreground line-clamp-2">
                                        {workspace.description}
                                    </p>
                                </div>
                            )}

                            {/* Content Grid */}
                            <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                                <div>
                                    <div className="text-xs text-muted-foreground mb-1">Created</div>
                                    <div className="text-xs">
                                        {new Date(workspace.created_at).toLocaleDateString()}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground mb-1">Last Updated</div>
                                    <div className="text-xs">
                                        {new Date(workspace.updated_at || workspace.created_at).toLocaleDateString()}
                                    </div>
                                </div>
                            </div>

                            {/* Footer with additional info and Edit button */}
                            <div className="flex items-center justify-between pt-2 border-t text-xs">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Settings className="h-3 w-3" />
                                    <span>ID: {workspace.account_id}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    {onEditWorkspace && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-7 px-2 text-xs"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onEditWorkspace(workspace);
                                            }}
                                        >
                                            <Edit2 className="h-3 w-3 mr-1" />
                                            Edit
                                        </Button>
                                    )}
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-7 px-2 text-xs"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            // Intentionally left as noop; actions are in row menu on desktop
                                        }}
                                    >
                                        <Users className="h-3 w-3 mr-1" />
                                        Members
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Desktop: Data Table */}
            <div className="hidden sm:block">
                <DataTable
                    data={displayData}
                    columns={columns}
                    selectedItem={selectedWorkspace}
                    onSelectItem={onSelectWorkspace}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    pageSize={pageSize}
                    totalCount={totalCount}
                    onPageChange={onPageChange}
                    onPageSizeChange={onPageSizeChange}
                    emptyMessage="No workspaces found."
                    getItemId={(workspace) => workspace.id}
                />
            </div>

            {/* Delete Confirmation Dialog */}
            <DeleteWorkspaceDialog
                workspace={workspaceToDelete}
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
                isDeleting={isDeleting}
                validationError={validationError}
                onConfirm={handleConfirmDelete}
            />
        </>
    );
}