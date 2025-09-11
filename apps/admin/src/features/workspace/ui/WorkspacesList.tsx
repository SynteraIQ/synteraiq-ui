import { Badge, Button, cn, Column, DataTable, getStatusBadgeVariant, type SemanticStatus } from "@synteraiq/design-system";
import { Building2, Globe, Settings, Users, Edit2 } from 'lucide-react';
import { WorkspaceListFilter } from './WorkspaceListFilter';

interface Workspace {
    id: string;
    name: string;
    domain_id: string;
    domain_name: string;
    created_at: string;
    is_active: boolean;
    slug?: string;
    description?: string;
    environment?: string;
    max_users?: number;
    current_users?: number;
    updated_at?: string;
    created_by?: string;
}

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
    onEditWorkspace
}: WorkspacesListProps) {
    // Use paginated data if provided, otherwise use full workspaces list
    const displayData = paginatedWorkspaces || workspaces;

    const columns: Column<Workspace>[] = [
        {
            key: 'name',
            label: 'Workspace Name',
            render: (workspace) => (
                <div>
                    <div className="flex items-center space-x-2">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{workspace.name}</span>
                    </div>
                    <div className="flex items-center space-x-1 mt-1">
                        <Globe className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{workspace.domain_name}</span>
                    </div>
                </div>
            )
        },
        {
            key: 'description',
            label: 'Description',
            render: (workspace) => (
                <span className="text-sm text-muted-foreground line-clamp-2">
                    {workspace.description || '-'}
                </span>
            )
        },
        {
            key: 'created_by',
            label: 'Created By',
            render: (workspace) => (
                <span className="text-sm">
                    {workspace.created_by || '-'}
                </span>
            )
        },
        {
            key: 'users',
            label: 'Users',
            render: (workspace) => {
                if (workspace.current_users !== undefined && workspace.max_users !== undefined) {
                    const usagePercent = (workspace.current_users / workspace.max_users) * 100;
                    const isNearLimit = usagePercent >= 80;
                    return (
                        <Button
                            variant="link"
                            className="p-0 h-auto font-normal"
                            onClick={(e) => {
                                e.stopPropagation();
                                // Navigate to users management or open users modal
                                console.log('Manage users for workspace:', workspace.id);
                            }}
                        >
                            <Users className={cn(
                                "h-3 w-3 mr-1",
                                isNearLimit ? "text-warning" : "text-muted-foreground"
                            )} />
                            <span className={cn(
                                "hover:underline",
                                isNearLimit ? "text-warning font-medium" : "text-primary"
                            )}>
                                {workspace.current_users}/{workspace.max_users}
                            </span>
                        </Button>
                    );
                }
                return <span className="text-muted-foreground">-</span>;
            }
        },
        {
            key: 'created_at',
            label: 'Created',
            render: (workspace) => new Date(workspace.created_at).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            })
        },
        {
            key: 'actions',
            label: '',
            render: (workspace) => (
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={(e) => {
                        e.stopPropagation();
                        onEditWorkspace?.(workspace);
                    }}
                >
                    <Edit2 className="h-4 w-4" />
                </Button>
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
                                    <div className="flex items-center space-x-2">
                                        <Building2 className="h-4 w-4 text-primary" />
                                        <h3 className="font-medium text-sm leading-tight truncate">
                                            {workspace.name}
                                        </h3>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                                        <Globe className="h-3 w-3" />
                                        <span>{workspace.domain_name}</span>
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
                                    <div className="text-xs text-muted-foreground mb-1">Created By</div>
                                    <div className="text-xs">
                                        {workspace.created_by || '-'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground mb-1">Created</div>
                                    <div className="text-xs">
                                        {new Date(workspace.created_at).toLocaleDateString()}
                                    </div>
                                </div>
                                {workspace.current_users !== undefined && (
                                    <div>
                                        <div className="text-xs text-muted-foreground mb-1">Users</div>
                                        <Button
                                            variant="link"
                                            className="p-0 h-auto text-xs"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                console.log('Manage users for workspace:', workspace.id);
                                            }}
                                        >
                                            <Users className="h-3 w-3 text-muted-foreground mr-1" />
                                            <span className="hover:underline text-primary">
                                                {workspace.current_users}/{workspace.max_users || '∞'}
                                            </span>
                                        </Button>
                                    </div>
                                )}
                            </div>

                            {/* Footer with additional info and Edit button */}
                            <div className="flex items-center justify-between pt-2 border-t text-xs">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Settings className="h-3 w-3" />
                                    <span>ID: {workspace.domain_id}</span>
                                </div>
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
        </>
    );
}