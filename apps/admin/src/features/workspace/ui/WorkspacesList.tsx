import { Badge, Button, linearTokens } from "@synteraiq/design-system";
import { Building2, Edit2, Trash2, User as UserIcon, Boxes, HelpCircle, Info } from 'lucide-react';
import type { Workspace } from '@synteraiq/compliance-iq';
import React, { useState, useMemo } from 'react';
import { DeleteWorkspaceDialog } from './DeleteWorkspaceDialog';
import { useMutateDeleteWorkspace } from '@/src/features/compliance/api/use-mutate-delete-workspace';
import { useValidateWorkspaceDeletion } from '@/src/features/compliance/api/use-validate-workspace-deletion';
import { toast } from 'sonner';

// Column type definition
interface Column<T> {
  key: string;
  label: string;
  width?: string;
  className?: string;
  render: (item: T) => React.ReactNode;
}

interface WorkspacesListProps {
    workspaces: Workspace[];
    selectedWorkspace: Workspace | null;
    onSelectWorkspace: (workspace: Workspace) => void;
    onEditWorkspace?: (workspace: Workspace) => void;
    onDeleteWorkspace?: (workspace: Workspace) => void;
}

function getWorkspaceTypeIcon(type?: string) {
    const iconClass = "h-3 w-3 text-muted-foreground";
    switch (type) {
        case 'department':
            return <Boxes className={iconClass} />;
        case 'business_unit':
            return <Building2 className={iconClass} />;
        case 'other':
            return <HelpCircle className={iconClass} />;
        // Legacy types (for backward compatibility)
        case 'personal':
            return <UserIcon className={iconClass} />;
        case 'project':
            return <Workflow className={iconClass} />;
        default:
            return <Building2 className={iconClass} />; // Default to building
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
    selectedWorkspace,
    onSelectWorkspace,
    onEditWorkspace,
    onDeleteWorkspace
}: WorkspacesListProps) {
    // Infinite scroll state (Linear-style)
    const [itemsToShow, setItemsToShow] = useState<number>(50);
    
    // Filter state
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [typeFilter, setTypeFilter] = useState<string | null>(null);
    
    // Delete dialog state
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [workspaceToDelete, setWorkspaceToDelete] = useState<Workspace | null>(null);
    const [validationError, setValidationError] = useState<string | null>(null);
    const { mutate: deleteWorkspace, isPending: isDeleting } = useMutateDeleteWorkspace();
    const { mutate: validateDeletion, isPending: isValidating } = useValidateWorkspaceDeletion();
    
    // Client-side filtering
    const filteredWorkspaces = useMemo(() => {
        let filtered = workspaces;
        
        // Type filter
        if (typeFilter) {
            filtered = filtered.filter(w => (w as any).type === typeFilter);
        }
        
        // Search filter
        if (searchQuery) {
            filtered = filtered.filter(w =>
                w.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                w.slug?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                w.description?.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }
        
        return filtered;
    }, [workspaces, typeFilter, searchQuery]);
    
    // Infinite scroll
    const displayedWorkspaces = useMemo(() => {
        return filteredWorkspaces.slice(0, itemsToShow);
    }, [filteredWorkspaces, itemsToShow]);
    
    const hasMore = displayedWorkspaces.length < filteredWorkspaces.length;
    const totalCount = workspaces.length;
    const totalFilteredCount = filteredWorkspaces.length;
    
    // Reset scroll when filters change
    const resetScroll = () => setItemsToShow(50);
    
    // Extract unique types
    const uniqueTypes = useMemo(() => {
        return Array.from(new Set(workspaces.map(w => (w as any).type))).filter(Boolean);
    }, [workspaces]);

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

    const columns: Column<Workspace>[] = [
        {
            key: 'name',
            label: 'Organization',
            width: '300px',
            render: (workspace: Workspace) => (
                <div className={linearTokens.table.column.iconText.container}>
                    <div className={linearTokens.table.column.iconText.iconWrapper}>
                        {getWorkspaceTypeIcon((workspace as any).type)}
                    </div>
                    <div className={linearTokens.table.column.iconText.textContainer}>
                        <p className={linearTokens.table.column.iconText.primary}>{workspace.name}</p>
                        {workspace.slug && (
                            <p className={linearTokens.table.column.iconText.secondary}>{workspace.slug}</p>
                        )}
                    </div>
                </div>
            )
        },
        {
            key: 'type',
            label: 'Type',
            width: '160px',
            render: (workspace: Workspace) => (
                <Badge variant="outline">
                    {getWorkspaceTypeLabel((workspace as any).type)}
                </Badge>
            )
        },
        {
            key: 'actions',
            label: '',
            width: '120px',
            className: 'text-right',
            render: (workspace: Workspace) => (
                <div className={linearTokens.table.actions.container}>
                    <Button
                        variant="ghost"
                        size="sm"
                        className={linearTokens.table.actions.button}
                        onClick={(e) => {
                            e.stopPropagation();
                            onEditWorkspace?.(workspace);
                        }}
                        title="Edit"
                    >
                        <Edit2 className={linearTokens.table.actions.icon} />
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        className={linearTokens.table.actions.deleteButton}
                        onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteClick(workspace);
                        }}
                        disabled={isValidating}
                        title="Delete"
                    >
                        <Trash2 className={linearTokens.table.actions.icon} />
                    </Button>
                </div>
            )
        },
    ];

    return (
        <>
            <div className="space-y-3">
                {/* Top Filter Bar (Linear-style) */}
                <div className="flex items-center justify-between gap-3">
                    {/* Left: Info + count */}
                    <div className="flex items-center gap-2">
                        <Info className="h-3.5 w-3.5 text-muted-foreground/60" />
                        <p className={linearTokens.text.body.small}>
                            {totalFilteredCount === totalCount 
                                ? `${totalCount} organizations` 
                                : `Showing ${totalFilteredCount} of ${totalCount} organizations`}
                            {(typeFilter || searchQuery) && (
                                <span className="text-primary ml-1">
                                    • {[typeFilter, searchQuery ? true : null].filter(Boolean).length} filter(s) active
                                </span>
                            )}
                        </p>
                    </div>
                    
                    {/* Right: Filters */}
                    <div className="flex items-center gap-2">
                        {/* Search */}
                        <input
                            type="text"
                            placeholder="Search..."
                            value={searchQuery}
                            onChange={(e) => { setSearchQuery(e.target.value); resetScroll(); }}
                            className="h-8 px-3 text-xs rounded-md border border-border/40 bg-background hover:bg-muted/50 transition-colors w-48"
                        />
                        
                        {/* Type Filter */}
                        {uniqueTypes.length > 0 && (
                            <select
                                value={typeFilter || 'all'}
                                onChange={(e) => { setTypeFilter(e.target.value === 'all' ? null : e.target.value); resetScroll(); }}
                                className="h-8 px-3 text-xs rounded-md border border-border/40 bg-background hover:bg-muted/50 transition-colors cursor-pointer"
                            >
                                <option value="all">All Types</option>
                                {uniqueTypes.map((type) => (
                                    <option key={type} value={type}>{getWorkspaceTypeLabel(type)}</option>
                                ))}
                            </select>
                        )}
                        
                        {/* Clear Button */}
                        {(typeFilter || searchQuery) && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    setTypeFilter(null);
                                    setSearchQuery('');
                                    resetScroll();
                                }}
                                className="h-8 text-xs"
                            >
                                Clear
                            </Button>
                        )}
                    </div>
                </div>

                {/* Workspaces Table */}
                {filteredWorkspaces.length === 0 ? (
                    <div className="p-16 text-center">
                        <Building2 className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                        <h3 className={`${linearTokens.text.body.primary} mb-2`}>
                            {searchQuery || typeFilter ? 'No organizations match your filters' : 'No organizations yet'}
                        </h3>
                        <p className={linearTokens.text.body.secondary}>
                            {searchQuery || typeFilter 
                                ? 'Try adjusting your filters' 
                                : 'Create your first organization to get started'}
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {/* Table */}
                        <div className="border border-border/40 rounded-lg overflow-hidden">
                            <table className="w-full">
                                <thead className="bg-muted/30 border-b border-border/40">
                                    <tr>
                                        <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '300px'}}>Organization</th>
                                        <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '160px'}}>Type</th>
                                        <th className="text-right px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '120px'}}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {displayedWorkspaces.map((workspace) => (
                                        <tr 
                                            key={workspace.id}
                                            onClick={() => onSelectWorkspace(workspace)}
                                            className={`border-b border-border/20 hover:bg-muted/30 cursor-pointer transition-colors ${
                                                selectedWorkspace?.id === workspace.id ? 'bg-muted/50' : ''
                                            }`}
                                        >
                                            <td className="px-4 py-3">{columns[0]?.render?.(workspace)}</td>
                                            <td className="px-4 py-3">{columns[1]?.render?.(workspace)}</td>
                                            <td className="px-4 py-3 text-right">{columns[2]?.render?.(workspace)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        
                        {/* Load More Button */}
                        {hasMore && (
                            <div className="flex justify-center py-4">
                                <Button
                                    variant="outline"
                                    onClick={() => setItemsToShow(prev => prev + 50)}
                                    className="h-9 text-sm"
                                >
                                    Load more ({filteredWorkspaces.length - displayedWorkspaces.length} remaining)
                                </Button>
                            </div>
                        )}
                        
                        {/* Summary */}
                        <div className="flex justify-center">
                            <span className={linearTokens.text.body.small}>
                                Showing {displayedWorkspaces.length} of {totalFilteredCount} organizations
                            </span>
                        </div>
                    </div>
                )}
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