import { Badge, Button, cn, Column, DataTable, getStatusBadgeVariant, type SemanticStatus } from "@synteraiq/design-system";
import { Building2, Globe, Settings, Users, Edit2, Trash2 } from 'lucide-react';
import { WorkspaceListFilter } from './WorkspaceListFilter';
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

export function WorkspacesList({
    workspaces,
    paginatedWorkspaces,
    selectedWorkspace,
    onSelectWorkspace,
    onFilteredWorkspacesChange,
    currentPage = 1,
    totalPages,
    pageSize = 10,
    totalCount,
    onPageChange,
    onPageSizeChange,
    searchQuery = '',
    onSearchChange,
    isSearching = false,
    onEditWorkspace,
    onDeleteWorkspace
}: WorkspacesListProps) {
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [workspaceToDelete, setWorkspaceToDelete] = useState<Workspace | null>(null);
    const [validationError, setValidationError] = useState<string | null>(null);
    const { mutate: deleteWorkspace, isPending: isDeleting } = useMutateDeleteWorkspace();
    const { mutate: validateDeletion, isPending: isValidating } = useValidateWorkspaceDeletion();

    const handleDeleteClick = async (workspace: Workspace) => {
        if (workspace.is_default) {
            toast.error('Default workspace cannot be deleted');
            return;
        }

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
                        <Building2 className="h-4 w-4 text-primary" />
                        <span className="font-medium">{workspace.name}</span>
                        {workspace.is_default && (
                            <Badge variant="secondary" className="text-xs">
                                Default
                            </Badge>
                        )}
                        {workspace.type_display && workspace.type !== 'default' && (
                            <Badge variant="outline" className="text-xs">
                                {workspace.type_display}
                            </Badge>
                        )}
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
            key: 'status',
            label: 'Status',
            render: (workspace) => (
                <div className="flex items-center space-x-2">
                    <Badge
                        variant={workspace.status === 'active' ? 'success' : 'destructive'}
                        className="text-xs"
                    >
                        {workspace.status_display || (workspace.is_active ? 'Active' : 'Inactive')}
                    </Badge>
                </div>
            )
        },
        {
            key: 'modules',
            label: 'IQ Modules',
            render: (workspace) => {
                if (workspace.enabled_modules_display && workspace.enabled_modules_display.length > 0) {
                    const enabledModules = workspace.enabled_modules_display.filter(
                        module => workspace.enabled_modules?.[module] === true
                    );

                    return (
                        <div className="flex flex-col space-y-1">
                            <span className="text-xs font-medium">
                                {workspace.module_summary || `${enabledModules.length} modules`}
                            </span>
                            <div className="flex flex-wrap gap-1">
                                {enabledModules.slice(0, 3).map(module => (
                                    <Badge key={module} variant="outline" className="text-xs px-1 py-0">
                                        {module}
                                    </Badge>
                                ))}
                                {enabledModules.length > 3 && (
                                    <Badge variant="outline" className="text-xs px-1 py-0">
                                        +{enabledModules.length - 3}
                                    </Badge>
                                )}
                            </div>
                        </div>
                    );
                }

                // Fallback to settings.iq_modules
                const iqModules = workspace.settings?.iq_modules;
                if (Array.isArray(iqModules)) {
                    return (
                        <div className="flex flex-wrap gap-1">
                            {iqModules.map(module => (
                                <Badge key={module} variant="outline" className="text-xs">
                                    {module}
                                </Badge>
                            ))}
                        </div>
                    );
                } else if (iqModules && typeof iqModules === 'object') {
                    const enabledModules = Object.entries(iqModules)
                        .filter(([_, enabled]) => enabled === true)
                        .map(([module]) => module);
                    return (
                        <div className="flex flex-wrap gap-1">
                            {enabledModules.map(module => (
                                <Badge key={module} variant="outline" className="text-xs">
                                    {module}
                                </Badge>
                            ))}
                        </div>
                    );
                }
                return <span className="text-xs text-muted-foreground">-</span>;
            }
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
                        className={`h-8 w-8 p-0 ${workspace.is_default ? 'opacity-50 cursor-not-allowed' : 'hover:text-destructive'}`}
                        onClick={(e) => {
                            e.stopPropagation();
                            if (!workspace.is_default) {
                                handleDeleteClick(workspace);
                            }
                        }}
                        disabled={workspace.is_default || isValidating}
                        title={workspace.is_default ? 'Default workspace cannot be deleted' : 'Delete workspace'}
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            )
        },
    ];

    return (
        <>
            {/* Search Filter */}
            {onSearchChange && (
                <WorkspaceListFilter
                    searchQuery={searchQuery}
                    onSearchChange={onSearchChange}
                    isSearching={isSearching}
                />
            )}

            {/* Results count indicator */}
            {totalCount !== undefined && (
                <div className="flex justify-between items-center mb-3 px-1">
                    <div>
                        <span className="text-xs text-muted-foreground">
                            Showing {displayData.length} of {totalCount} workspaces
                        </span>
                    </div>
                </div>
            )}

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
                            className={cn(
                                "p-4 border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md",
                                selectedWorkspace?.id === workspace.id
                                    ? "border-primary bg-primary/5 shadow-sm"
                                    : "border-border bg-card hover:border-border/60"
                            )}
                            onClick={() => onSelectWorkspace(workspace)}
                        >
                            {/* Header: Workspace Name */}
                            <div className="flex items-start justify-between gap-3 mb-3">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center space-x-2 mb-1">
                                        <Building2 className="h-4 w-4 text-primary" />
                                        <h3 className="font-medium text-sm leading-tight truncate">
                                            {workspace.name}
                                        </h3>
                                        {workspace.is_default && (
                                            <Badge variant="secondary" className="text-xs">
                                                Default
                                            </Badge>
                                        )}
                                        {workspace.type_display && workspace.type !== 'default' && (
                                            <Badge variant="outline" className="text-xs">
                                                {workspace.type_display}
                                            </Badge>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Badge
                                            variant={workspace.status === 'active' ? 'success' : 'destructive'}
                                            className="text-xs"
                                        >
                                            {workspace.status_display || (workspace.is_active ? 'Active' : 'Inactive')}
                                        </Badge>
                                        <span className="text-xs text-muted-foreground">
                                            {workspace.module_summary || `${workspace.module_count || 0} modules`}
                                        </span>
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

                            {/* IQ Modules */}
                            {workspace.enabled_modules_display && workspace.enabled_modules_display.length > 0 && (
                                <div className="mb-3">
                                    <div className="text-xs text-muted-foreground mb-1">Enabled Modules</div>
                                    <div className="flex flex-wrap gap-1">
                                        {workspace.enabled_modules_display
                                            .filter(module => workspace.enabled_modules?.[module] === true)
                                            .map(module => (
                                                <Badge key={module} variant="outline" className="text-xs px-1 py-0">
                                                    {module}
                                                </Badge>
                                            ))}
                                    </div>
                                </div>
                            )}

                            {/* Content Grid */}
                            <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                                <div>
                                    <div className="text-xs text-muted-foreground mb-1">Members</div>
                                    <div className="text-xs font-medium">
                                        {workspace.member_count_display || `${workspace.member_count || 0} members`}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground mb-1">Projects</div>
                                    <div className="text-xs font-medium">
                                        {workspace.active_projects_display || `${workspace.active_projects || 0} projects`}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground mb-1">Created</div>
                                    <div className="text-xs">
                                        {new Date(workspace.created_at).toLocaleDateString()}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground mb-1">Type</div>
                                    <div className="text-xs">
                                        {workspace.type_display || workspace.type || 'Standard'}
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
                                    {!workspace.is_default && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-7 px-2 text-xs hover:text-destructive"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDeleteClick(workspace);
                                            }}
                                            disabled={isValidating}
                                        >
                                            <Trash2 className="h-3 w-3 mr-1" />
                                            {isValidating ? 'Checking...' : 'Delete'}
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}

                {/* Mobile Pagination */}
                {totalPages && totalPages > 1 && (
                    <div className="flex items-center justify-between pt-4">
                        <div className="text-sm text-muted-foreground">
                            Page {currentPage} of {totalPages}
                        </div>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={currentPage === 1}
                                onClick={() => onPageChange?.(currentPage - 1)}
                            >
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={currentPage === totalPages}
                                onClick={() => onPageChange?.(currentPage + 1)}
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {/* Desktop: Table View */}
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
                    emptyMessage="No workspaces found"
                    getItemId={(workspace) => workspace.id}
                />
            </div>

            {/* Delete Confirmation Dialog */}
            <DeleteWorkspaceDialog
                workspace={workspaceToDelete}
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
                onConfirm={handleConfirmDelete}
                isDeleting={isDeleting}
                validationError={validationError}
            />
        </>
    );
}