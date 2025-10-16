'use client';

import { useState, useMemo, useCallback } from 'react';
import {
    IQPanelView,
    Header,
    Button,
    Input,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    DataTable,
    Column,
    Badge,
    useIqPanel,
    Card,
    IQPanelAction,
    IQPanelSidebarTab,
    Alert,
    AlertDescription,
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription
} from '@synteraiq/design-system';
import {
    Users,
    PlusIcon,
    Search,
    Filter,
    Download,
    Upload,
    Edit2,
    Trash2,
    Mail,
    ChevronDown,
    UserPlus,
    CheckCircle,
    Clock,
    UserX,
    AlertCircle,
    ShieldCheck,
    Info
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useFetchUsers } from '@/src/features/users/api/use-fetch-users';
import { PERMISSIONS, User, UserQueryParams, Role, AddUserDialog, InviteUserDialog, EditUserDialog, type AddUserFormData, type InviteUserDialogData, type EditUserFormData } from '@synteraiq/compliance-iq';
import { useFetchWorkspaces } from '@/src/features/compliance/api/use-fetch-workspaces';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { tokens } from '@/src/ui/styles/tokens';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { toast } from 'sonner';
import { useFetchRoles } from '@/src/features/auth/api/useFetchRoles';
import { useMutateCreateUser } from '@/src/features/users/api/use-mutate-create-user';
import { useMutateInviteUser } from '@/src/features/users/api/useMutateInviteUser';
import { useMutateUpdateUser } from '@/src/features/users/api/use-mutate-update-user';


interface UsersIQViewProps {
    userName: string;
    userRole: 'operator' | 'sme' | 'admin';
    accountSlug: string;
}

export const UsersIQViewComponent = ({ userName, userRole, accountSlug }: UsersIQViewProps) => {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const { hasPermissions } = usePermissions();
    const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(15);
    const [showAddUserDialog, setShowAddUserDialog] = useState(false);
    const [showInviteUserDialog, setShowInviteUserDialog] = useState(false);
    const [showEditUserDialog, setShowEditUserDialog] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    const { updateActiveView } = useIqPanel();
    
    // API hooks for dialogs
    const { data: rolesResponse } = useFetchRoles();
    const roles = rolesResponse?.data || [];
    const mutateCreateUser = useMutateCreateUser();
    const mutateInviteUser = useMutateInviteUser();
    const mutateUpdateUser = useMutateUpdateUser();

    // Build query parameters
    const queryParams: UserQueryParams = useMemo(() => {
        const params: UserQueryParams = {
            page: currentPage,
            page_size: pageSize
        };

        if (searchQuery) params.search = searchQuery;

        return params;
    }, [searchQuery, currentPage, pageSize]);

    // Fetch users data
    const { data: usersResponse, isLoading, error, refetch } = useFetchUsers(queryParams);
    const users = usersResponse?.data || [];
    const pagination = usersResponse?.meta?.pagination;

    // Fetch workspaces to resolve names for workspace badges
    const { data: workspacesResponse } = useFetchWorkspaces();
    const workspaces = workspacesResponse?.data || [];
    const workspaceNameById = useMemo(() => {
        const map = new Map<string, string>();
        for (const ws of workspaces) {
            if (ws?.id) map.set(ws.id, ws.name || ws.slug || ws.id);
        }
        return map;
    }, [workspaces]);

    const handleGoBack = () => {
        router.push(`/${slug}/account`);
    };

    // No top nav; left nav + breadcrumbs are primary

    const handleEditUser = (user: User) => {
        setSelectedUser(user);
        setShowEditUserDialog(true);
    };
    
    const handleEditUserSubmit = async (formData: EditUserFormData) => {
        if (!selectedUser) return;
        
        try {
            const updateData = {
                first_name: formData.first_name,
                last_name: formData.last_name,
                role_ids: formData.role_ids,
                workspace_ids: formData.workspace_ids || []
            };
            
            await mutateUpdateUser.mutateAsync({ userId: selectedUser.id, data: updateData });
            toast.success("User updated successfully");
            setShowEditUserDialog(false);
            setSelectedUser(null);
            refetch();
        } catch (error: any) {
            console.error('Failed to update user:', error);
            toast.error("Failed to update user", {
                description: error?.message || "An unexpected error occurred"
            });
        }
    };

    const handleDeleteUser = (user: User) => {
        // TODO: Implement delete user confirmation dialog and API call
        console.log('Delete user:', user);
        toast.error('Delete user feature coming soon');
    };

    const handleInviteUser = () => {
        setShowInviteUserDialog(true);
    };

    const handleAddUser = () => {
        setShowAddUserDialog(true);
    };
    
    const handleAddUserSubmit = async (formData: AddUserFormData) => {
        try {
            // Convert to API format
            const roleNames = formData.role_ids
                .map(id => roles.find(r => r.id === id)?.name)
                .filter(Boolean) as string[];
            
            const createData = {
                email: formData.email,
                first_name: formData.first_name,
                last_name: formData.last_name,
                password: formData.password,
                roles: roleNames, // API expects role names array
                workspace_ids: formData.workspace_ids || []
            };
            
            await mutateCreateUser.mutateAsync(createData);
            toast.success("User created successfully");
            setShowAddUserDialog(false);
            refetch();
        } catch (error: any) {
            console.error('Failed to create user:', error);
            toast.error("Failed to create user", {
                description: error?.message || "An unexpected error occurred"
            });
        }
    };
    
    const handleInviteUserSubmit = async (formData: InviteUserDialogData) => {
        try {
            // Convert to API format (expects role name, not IDs)
            const roleNames = formData.role_ids
                .map(id => roles.find(r => r.id === id)?.name)
                .filter(Boolean) as string[];
            
            const inviteData = {
                email: formData.email,
                first_name: formData.first_name,
                last_name: formData.last_name,
                role: roleNames[0], // API expects single role name
                workspace_ids: formData.workspace_ids || []
            };
            
            await mutateInviteUser.mutateAsync(inviteData);
            toast.success("Invitation sent successfully");
            setShowInviteUserDialog(false);
            refetch();
        } catch (error: any) {
            console.error('Failed to invite user:', error);
            toast.error("Failed to send invitation", {
                description: error?.message || "An unexpected error occurred"
            });
        }
    };

    // Get status badge based on user state
    const getStatusBadge = useCallback((user: User) => {
        // Use status_display from backend if available
        if (user.status_display) {
            const status = user.status_display.toLowerCase();
            switch (status) {
                case 'active':
                    return { variant: 'success' as const, label: 'Active', icon: <CheckCircle className="w-3 h-3" /> };
                case 'inactive':
                    return { variant: 'secondary' as const, label: 'Inactive', icon: <UserX className="w-3 h-3" /> };
                case 'pending':
                    return { variant: 'warning' as const, label: 'Pending', icon: <Clock className="w-3 h-3" /> };
                case 'invited':
                    return { variant: 'info' as const, label: 'Invited', icon: <Mail className="w-3 h-3" /> };
                default:
                    return { variant: 'secondary' as const, label: user.status_display, icon: <AlertCircle className="w-3 h-3" /> };
            }
        }

        // Fallback to deriving from boolean fields if status_display not available
        if (!user.is_active) {
            return { variant: 'secondary' as const, label: 'Inactive', icon: <UserX className="w-3 h-3" /> };
        }
        if (!user.is_verified) {
            return { variant: 'warning' as const, label: 'Pending', icon: <Clock className="w-3 h-3" /> };
        }
        return { variant: 'success' as const, label: 'Active', icon: <CheckCircle className="w-3 h-3" /> };
    }, []);

    // Get role badge variant
    const getRoleBadgeVariant = useCallback((role: Role) => {
        // Role is always an object now
        const roleName = role?.name || '';

        if (!roleName) return 'secondary' as const;

        switch (roleName.toLowerCase()) {
            case 'admin': return 'default' as const;  // Changed from destructive to default
            case 'manager': return 'outline' as const;
            case 'operator': return 'secondary' as const;
            case 'sme': return 'secondary' as const;
            default: return 'secondary' as const;
        }
    }, []);

    // Format date
    const formatDate = useCallback((date: string | null) => {
        if (!date) return 'Never';
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }, []);

    // Format relative time
    const formatRelativeTime = useCallback((date: string | null) => {
        if (!date) return 'Never';

        const now = new Date();
        const then = new Date(date);
        const diffMs = now.getTime() - then.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
        if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
        return `${Math.floor(diffDays / 365)} years ago`;
    }, []);

    const columns: Column<User>[] = [
        {
            key: 'user',
            label: 'User',
            render: (user) => (
                <div className="flex items-center space-x-3">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-xs font-medium text-primary">
                            {user.first_name[0]}{user.last_name[0]}
                        </span>
                    </div>
                    <div>
                        <div className="font-medium text-sm text-foreground">
                            {user.full_name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                            {user.email}
                        </div>
                    </div>
                </div>
            )
        },
        {
            key: 'roles',
            label: 'Roles',
            render: (user) => (
                <div className="flex flex-wrap gap-1">
                    {user.roles.map((role, index) => {
                        // Role is always an object now
                        const roleDisplay = role?.name || 'Unknown';
                        const roleKey = `${role?.id || index}-${index}`;

                        return (
                            <Badge
                                key={roleKey}
                                variant={getRoleBadgeVariant(role)}
                                className="text-xs"
                            >
                                {roleDisplay}
                            </Badge>
                        );
                    })}
                </div>
            )
        },
        {
            key: 'department',
            label: 'Department',
            render: (user) => {
                const departments: any[] = (user as any).departments || [];
                if (departments.length > 0) {
                    return (
                        <div className="flex flex-wrap gap-1">
                            {departments.map((d) => (
                                <Badge key={d.id || d.name} variant="secondary" className="text-xs">
                                    {d.name}{d.code ? ` (${d.code})` : ''}
                                </Badge>
                            ))}
                        </div>
                    );
                }
                return (
                    <div>
                        <div className="text-sm text-muted-foreground">Unassigned</div>
                        {user.metadata?.job_title && (
                            <div className="text-xs text-muted-foreground">
                                {user.metadata.job_title}
                            </div>
                        )}
                    </div>
                );
            }
        },
        {
            key: 'workspaces',
            label: 'Workspaces',
            render: (user) => {
                const ids: string[] = Array.isArray((user as any).workspace_ids)
                    ? ((user as any).workspace_ids as string[])
                    : (user.workspace_id ? [user.workspace_id] : []);
                if (!ids.length) {
                    return <span className="text-xs text-muted-foreground">None</span>;
                }
                return (
                    <div className="flex flex-wrap gap-1">
                        {ids.map((id) => (
                            <Badge key={id} variant="secondary" className="text-xs">
                                {workspaceNameById.get(id) || id}
                            </Badge>
                        ))}
                    </div>
                );
            }
        },
        {
            key: 'status',
            label: 'Status',
            render: (user) => {
                const status = getStatusBadge(user);
                return (
                    <Badge variant={status.variant} className="text-xs">
                        <span className="flex items-center gap-1">
                            {status.icon}
                            {status.label}
                        </span>
                    </Badge>
                );
            }
        },
        {
            key: 'last_login',
            label: 'Last Login',
            render: (user) => (
                <div>
                    <div className="text-sm text-foreground">
                        {formatRelativeTime(user.last_login_at)}
                    </div>
                    {user.last_login_at && (
                        <div className="text-xs text-muted-foreground">
                            {formatDate(user.last_login_at)}
                        </div>
                    )}
                </div>
            )
        },
        {
            key: 'created_at',
            label: 'Created',
            render: (user) => (
                <span className="text-sm text-muted-foreground">
                    {formatDate(user.created_at)}
                </span>
            )
        },
        {
            key: 'actions',
            label: '',
            render: (user) => (
                <div className="flex items-center space-x-1">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleEditUser(user);
                        }}
                    >
                        <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteUser(user);
                        }}
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            )
        }
    ];

    const quickActions: IQPanelAction[] = [
        {
            id: 'add-user',
            label: 'Add User',
            onClick: () => handleAddUser()
        },
        {
            id: 'invite-user',
            label: 'Invite User',
            onClick: () => handleInviteUser()
        }
    ];

    // Summary stats
    const stats = useMemo(() => {
        const activeCount = users.filter(u => u.is_active && u.is_verified).length;
        const pendingCount = users.filter(u => u.is_active && !u.is_verified).length;
        const inactiveCount = users.filter(u => !u.is_active).length;

        return {
            total: pagination?.total || users.length,
            active: activeCount,
            pending: pendingCount,
            inactive: inactiveCount
        };
    }, [users, pagination]);

    // Sidebar tabs configuration
    const sidebarTabs: IQPanelSidebarTab[] = [
        {
            id: 'stats',
            label: 'Statistics',
            component: (
                <div className="p-4 space-y-4">
                    <div>
                        <h3 className="text-sm font-semibold text-foreground mb-3">User Statistics</h3>
                        <div className="space-y-3">
                            <Card className="p-3">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="text-xs text-muted-foreground">Total Users</div>
                                        <div className="text-lg font-semibold text-foreground mt-0.5">
                                            {stats.total}
                                        </div>
                                    </div>
                                    <Users className="h-4 w-4 text-primary" />
                                </div>
                            </Card>
                            <Card className="p-3">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="text-xs text-muted-foreground">Active</div>
                                        <div className="text-lg font-semibold text-green-600 mt-0.5">
                                            {stats.active}
                                        </div>
                                    </div>
                                    <CheckCircle className="h-4 w-4 text-green-600" />
                                </div>
                            </Card>
                            <Card className="p-3">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="text-xs text-muted-foreground">Pending</div>
                                        <div className="text-lg font-semibold text-yellow-600 mt-0.5">
                                            {stats.pending}
                                        </div>
                                    </div>
                                    <Clock className="h-4 w-4 text-yellow-600" />
                                </div>
                            </Card>
                            <Card className="p-3">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="text-xs text-muted-foreground">Inactive</div>
                                        <div className="text-lg font-semibold text-gray-600 mt-0.5">
                                            {stats.inactive}
                                        </div>
                                    </div>
                                    <UserX className="h-4 w-4 text-gray-600" />
                                </div>
                            </Card>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-foreground mb-3">Quick Actions</h3>
                        <div className="space-y-2">
                            <Button
                                variant="outline"
                                size="sm"
                                className="w-full justify-start text-xs"
                                onClick={handleInviteUser}
                            >
                                <Mail className="h-3 w-3 mr-2" />
                                Invite User
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                className="w-full justify-start text-xs"
                                onClick={handleAddUser}
                            >
                                <UserPlus className="h-3 w-3 mr-2" />
                                Add New User
                            </Button>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-foreground mb-3">Current Search</h3>
                        <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">
                                {searchQuery ? `Search: "${searchQuery}"` : 'No active search'}
                            </p>
                        </div>
                    </div>
                </div>
            )
        }
    ];

    return (
        <IQPanelView 
            inputPlaceholder="Search users by name, email or role..."
            quickActions={quickActions}
        >
            <HeaderWithContext
                navigationStyle="breadcrumb"
                onBack={smartGoBack}
                breadcrumbs={breadcrumbs}
                onBreadcrumbNavigate={navigateToBreadcrumb}
                showWorkspaceContext={false}
                compact
                rightElements={
                    hasPermissions(PERMISSIONS.USER.CREATE) && (
                        <Button
                            onClick={handleAddUser}
                            size="sm"
                            variant="default"
                            className="h-8"
                        >
                            <PlusIcon className="h-3 w-3 mr-1" />
                            Add User
                        </Button>
                    )
                }
            />

            <div className={`${tokens.layout.pagePadding} py-1 ${tokens.layout.pageGap} ${tokens.layout.container}`}>
                {/* Info Card */}
                <Alert className="bg-accent/30 border-accent">
                    <Info className="h-4 w-4" />
                    <AlertDescription className="text-xs">
                        Manage users, assign roles, and control access across your organization
                    </AlertDescription>
                </Alert>

                {/* Users Table */}
                {isLoading ? (
                    <Card className="p-8 text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                        <p className="text-sm text-muted-foreground">Loading users...</p>
                    </Card>
                ) : error ? (
                    <Card className="p-8 text-center">
                        <AlertCircle className="h-8 w-8 text-destructive mx-auto mb-4" />
                        <p className="text-sm text-destructive">Failed to load users</p>
                        <Button variant="outline" size="sm" className="mt-4" onClick={() => refetch()}>
                            Retry
                        </Button>
                    </Card>
                ) : users.length === 0 ? (
                    <Card className="p-12 text-center">
                        <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                        <h3 className="text-lg font-semibold mb-2">No users yet</h3>
                        <p className="text-sm text-muted-foreground mb-6">
                            Get started by adding or inviting users to your organization
                        </p>
                        {hasPermissions(PERMISSIONS.USER.CREATE) && (
                            <div className="flex gap-2 justify-center">
                                <Button onClick={handleAddUser} variant="default" size="sm">
                                    <PlusIcon className="h-3 w-3 mr-1" />
                                    Add User
                                </Button>
                                <Button onClick={handleInviteUser} variant="outline" size="sm">
                                    <Mail className="h-3 w-3 mr-1" />
                                    Invite User
                                </Button>
                            </div>
                        )}
                    </Card>
                ) : (
                    <DataTable
                        data={users}
                        columns={columns}
                        selectedItem={null}
                        onSelectItem={() => { }}
                        currentPage={currentPage}
                        totalPages={pagination?.total_pages || 1}
                        pageSize={pageSize}
                        totalCount={pagination?.total || users.length}
                        onPageChange={setCurrentPage}
                        onPageSizeChange={setPageSize}
                        emptyMessage="No users found"
                        getItemId={(user) => user.id}
                    />
                )}
            </div>
            
            {/* Add User Dialog */}
            <AddUserDialog
                open={showAddUserDialog}
                onOpenChange={setShowAddUserDialog}
                onSubmit={handleAddUserSubmit}
                roles={roles}
                workspaces={workspaces}
                isLoading={mutateCreateUser.isPending}
            />
            
            {/* Invite User Dialog */}
            <InviteUserDialog
                open={showInviteUserDialog}
                onOpenChange={setShowInviteUserDialog}
                onSubmit={handleInviteUserSubmit}
                roles={roles}
                workspaces={workspaces}
                isLoading={mutateInviteUser.isPending}
            />
            
            {/* Edit User Dialog */}
            <EditUserDialog
                open={showEditUserDialog}
                onOpenChange={setShowEditUserDialog}
                onSubmit={handleEditUserSubmit}
                user={selectedUser}
                roles={roles}
                workspaces={workspaces}
                isLoading={mutateUpdateUser.isPending}
            />
        </IQPanelView>
    );
};

export const UsersIQView = exportWithPermissions(
    UsersIQViewComponent,
    [
        PERMISSIONS.USER.READ
    ]
)
