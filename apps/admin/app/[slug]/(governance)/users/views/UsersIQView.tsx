'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import {
    IQPanelView,
    Button,
    Badge,
    useIqPanel,
    Card,
    IQPanelAction,
    IQPanelSidebarTab,
    Alert,
    AlertDescription,
    linearTokens,
    LinearTable,
    LinearTableColumn,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    getAccountModuleIcon,
    AddButton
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
    Info,
    MoreVertical,
    UserCheck
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/shared/providers/SlugContext';
import { useAuth } from '@/src/shared/providers/AuthContext';
import { useFetchUsers } from '@/src/features/shared/users/api/use-fetch-users';
import { PERMISSIONS, User, UserQueryParams, Role, AddUserDialog, InviteUserDialog, EditUserDialog, type AddUserFormData, type InviteUserDialogData, type EditUserFormData } from '@synteraiq/compliance-iq';
import { exportWithPermissions } from '@/src/features/shared/compliance/hoc/export-with-permissions';
import { tokens } from '@/src/shared/ui/styles/tokens';
import { usePermissions } from '@/src/features/shared/compliance/hooks/use-permissions';
import { toast } from 'sonner';
import { useFetchRoles } from '@/src/features/shared/auth/api/useFetchRoles';
import { useMutateCreateUser } from '@/src/features/shared/users/api/use-mutate-create-user';
import { useMutateInviteUser } from '@/src/features/shared/users/api/useMutateInviteUser';
import { useMutateUpdateUser } from '@/src/features/shared/users/api/use-mutate-update-user';
import { UserRolesDialog } from './UserRolesDialog';
import { fetchClient } from '@/src/shared/utils/api-client';


interface UsersIQViewProps {
    userName: string;
    userRole: 'operator' | 'sme' | 'admin';
    accountSlug: string;
}

export const UsersIQViewComponent = ({ userName, userRole, accountSlug }: UsersIQViewProps) => {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const { hasPermissions } = usePermissions();
    const { user: currentUser } = useAuth();
    
    console.log('UsersIQView - currentUser from useAuth:', currentUser);

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(100); // Max for client-side filtering (Linear-style)
    const [showAddUserDialog, setShowAddUserDialog] = useState(false);
    const [showInviteUserDialog, setShowInviteUserDialog] = useState(false);
    const [showEditUserDialog, setShowEditUserDialog] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [showRolesDialog, setShowRolesDialog] = useState(false);
    const [userForRoles, setUserForRoles] = useState<User | null>(null);
    const [userBusinessRoles, setUserBusinessRoles] = useState<Record<string, any[]>>({});
    const [loadingBusinessRoles, setLoadingBusinessRoles] = useState(false);

    const { updateActiveView } = useIqPanel();
    
    // API hooks for dialogs
    const { data: rolesResponse } = useFetchRoles();
    const roles = Array.isArray(rolesResponse?.items) ? rolesResponse.items : [];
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
    const users = usersResponse?.items || [];
    const pagination = usersResponse ? {
        total: usersResponse.total,
        page: usersResponse.page,
        page_size: usersResponse.page_size,
        total_pages: usersResponse.total_pages
    } : undefined;

    // Fetch business roles for all visible users
    useEffect(() => {
        const fetchBusinessRoles = async () => {
            if (!users || users.length === 0) return;

            setLoadingBusinessRoles(true);
            const rolesMap: Record<string, any[]> = {};

            try {
                const promises = users.map(async (user) => {
                    try {
                        const response = await fetchClient(
                            `/core/role-maps/user/${user.id}`,
                            { method: 'GET', authRequired: true }
                        );

                        if (response.ok) {
                            const result = await response.json();
                            rolesMap[user.id] = result.data || [];
                        } else {
                            rolesMap[user.id] = [];
                        }
                    } catch (err) {
                        console.error(`Failed to fetch business roles for user ${user.id}:`, err);
                        rolesMap[user.id] = [];
                    }
                });

                await Promise.all(promises);
                setUserBusinessRoles(rolesMap);
            } catch (err) {
                console.error('Failed to fetch business roles:', err);
            } finally {
                setLoadingBusinessRoles(false);
            }
        };

        fetchBusinessRoles();
    }, [users]);

    // Workspaces removed - users are at account level only

    const handleGoBack = () => {
        router.push(`/${slug}`);
    };

    // No top nav; left nav + breadcrumbs are primary

    const handleEditUser = (user: User) => {
        setSelectedUser(user);
        setShowEditUserDialog(true);
    };

    const handleManageRoles = (user: User) => {
        setUserForRoles(user);
        setShowRolesDialog(true);
    };
    
    const handleEditUserSubmit = async (formData: EditUserFormData) => {
        if (!selectedUser) return;
        
        try {
            const updateData = {
                first_name: formData.first_name,
                last_name: formData.last_name,
                role_ids: formData.role_ids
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
            const createData = {
                email: formData.email,
                first_name: formData.first_name,
                last_name: formData.last_name,
                password: formData.password,
                role_ids: formData.role_ids  // Send role IDs directly (UUIDs)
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
                .map((id: string) => roles.find(r => r.id === id)?.name)
                .filter(Boolean) as string[];
            
            const inviteData: any = {
                email: formData.email,
                first_name: formData.first_name,
                last_name: formData.last_name,
                role: roleNames[0] // API expects single role name
                // workspace_ids and department_id removed - users are at account level only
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

    const columns: LinearTableColumn<User>[] = [
        {
            key: 'user',
            label: 'User',
            render: (user: User) => (
                <div className="flex items-center gap-2.5">
                    <div className="flex-shrink-0">
                        {getAccountModuleIcon('users', 'h-3.5 w-3.5 text-muted-foreground')}
                    </div>
                    <div className="flex-shrink-0 w-7 h-7 rounded-full bg-muted/60 flex items-center justify-center">
                        <span className="text-xs font-medium text-muted-foreground">
                            {user.first_name[0]}{user.last_name[0]}
                        </span>
                    </div>
                    <div className="min-w-0">
                        <p className="font-medium text-sm truncate">{user.full_name}</p>
                        <p className="text-xs text-muted-foreground/70 truncate">{user.email}</p>
                    </div>
                </div>
            )
        },
        {
            key: 'roles',
            label: 'Platform Roles',
            render: (user: User) => {
                if (!user.roles || user.roles.length === 0) {
                    return <span className="text-xs text-muted-foreground/60 italic">No roles</span>;
                }
                return (
                    <div className="flex flex-wrap gap-1">
                        {user.roles.slice(0, 2).map((role, index) => {
                            const roleDisplay = role?.name || 'Unknown';
                            const roleKey = `${role?.id || index}-${index}`;
                            return (
                                <span key={roleKey} className="text-sm text-foreground/80">
                                    {roleDisplay}{index < Math.min(user.roles.length, 2) - 1 ? ', ' : ''}
                                </span>
                            );
                        })}
                        {user.roles.length > 2 && (
                            <span className="text-xs text-muted-foreground">+{user.roles.length - 2}</span>
                        )}
                    </div>
                );
            }
        },
        {
            key: 'business_roles',
            label: 'Business Roles',
            render: (user: User) => {
                const businessRoles = userBusinessRoles[user.id] || [];

                if (loadingBusinessRoles && !userBusinessRoles[user.id]) {
                    return <span className="text-xs text-muted-foreground/60 italic">Loading...</span>;
                }

                if (businessRoles.length === 0) {
                    return <span className="text-xs text-muted-foreground/60 italic">None</span>;
                }

                return (
                    <div className="flex flex-wrap gap-1">
                        {businessRoles.slice(0, 2).map((roleMap, index) => {
                            const roleDisplay = roleMap.role_name || roleMap.role_code || 'Unknown';
                            return (
                                <span key={`${user.id}-${roleMap.role_id}-${index}`} className="text-sm text-foreground/80">
                                    {roleDisplay}{index < Math.min(businessRoles.length, 2) - 1 ? ', ' : ''}
                                </span>
                            );
                        })}
                        {businessRoles.length > 2 && (
                            <span className="text-xs text-muted-foreground">+{businessRoles.length - 2}</span>
                        )}
                    </div>
                );
            }
        },
        {
            key: 'last_login',
            label: 'Last Login',
            render: (user: User) => (
                <div className="text-sm text-foreground/80">
                    {formatRelativeTime(user.last_login_at)}
                </div>
            )
        }
    ];

    const quickActions: IQPanelAction[] = [
        ...(hasPermissions(PERMISSIONS.USER.CREATE) ? [{
            id: 'add-user',
            label: 'Add User',
            onClick: () => handleAddUser()
        }] : []),
        ...(hasPermissions(PERMISSIONS.USER.CREATE) ? [{
            id: 'invite-user',
            label: 'Invite User',
            onClick: () => handleInviteUser()
        }] : [])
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
                {/* Info Card */}
                <Alert className={`${tokens.alert.info} border`}>
                    <Info className="h-4 w-4" />
                    <AlertDescription className={tokens.text.helperXs}>
                        Manage users, assign roles, and control access across your organization
                    </AlertDescription>
                </Alert>

                {/* Users Table */}
                {isLoading ? (
                    <Card className="p-12 text-center">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto mb-4"></div>
                        <p className={tokens.text.helper}>Loading users...</p>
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
                                <AddButton onClick={handleAddUser} size="sm">
                                    Add User
                                </AddButton>
                                <AddButton onClick={handleInviteUser} variant="outline" size="sm">
                                    Invite User
                                </AddButton>
                            </div>
                        )}
                    </Card>
                ) : (
                    <LinearTable
                        data={users}
                        columns={columns}
                        searchFields={['first_name', 'last_name', 'email']}
                        searchPlaceholder="Search users..."
                        itemName="users"
                        onRowClick={setSelectedUser}
                        selectedItem={selectedUser}
                        getItemId={(user) => user.id}
                        renderRowActions={(user) => {
                            const isSelf = currentUser ? (currentUser.user_id === user.id || currentUser.email === user.email) : false;
                            return (
                                <div className="flex items-center gap-1">
                                    {/* Primary Action: Manage Roles - Always Visible */}
                                    {hasPermissions(PERMISSIONS.ROLE.ASSIGN) && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleManageRoles(user);
                                            }}
                                            className="h-7 px-2.5 text-xs font-medium text-purple-600 hover:bg-purple-50 hover:text-purple-700 dark:text-purple-400 dark:hover:bg-purple-950/50 dark:hover:text-purple-300"
                                            title="Manage Roles"
                                        >
                                            <div className="relative mr-1.5">
                                                <ShieldCheck className="h-3.5 w-3.5" />
                                                {user.roles && user.roles.length > 0 && (
                                                    <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-purple-600 text-[9px] font-bold text-white dark:bg-purple-500">
                                                        {user.roles.length}
                                                    </span>
                                                )}
                                            </div>
                                            Roles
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
                                        <DropdownMenuContent align="end" className="w-40">
                                            <DropdownMenuItem
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleEditUser(user);
                                                }}
                                                className="text-xs cursor-pointer"
                                            >
                                                <Edit2 className="h-3 w-3 mr-2" />
                                                {isSelf ? "Edit Profile" : "Edit User"}
                                            </DropdownMenuItem>
                                            {!isSelf && (
                                                <>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleDeleteUser(user);
                                                        }}
                                                        className="text-xs cursor-pointer text-destructive focus:text-destructive"
                                                    >
                                                        <Trash2 className="h-3 w-3 mr-2" />
                                                        Delete User
                                                    </DropdownMenuItem>
                                                </>
                                            )}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            );
                        }}
                    />
                )}
            
            {/* Add User Dialog */}
            <AddUserDialog
                open={showAddUserDialog}
                onOpenChange={setShowAddUserDialog}
                onSubmit={handleAddUserSubmit}
                roles={roles}
                isLoading={mutateCreateUser.isPending}
            />
            
            {/* Invite User Dialog */}
            <InviteUserDialog
                open={showInviteUserDialog}
                onOpenChange={setShowInviteUserDialog}
                onSubmit={handleInviteUserSubmit}
                roles={roles}
                isLoading={mutateInviteUser.isPending}
            />
            
            {/* Edit User Dialog */}
            {showEditUserDialog && (
                <>
                    <EditUserDialog
                        open={showEditUserDialog}
                        onOpenChange={setShowEditUserDialog}
                        onSubmit={handleEditUserSubmit}
                        user={selectedUser}
                        roles={roles}
                        isLoading={mutateUpdateUser.isPending}
                        isSelf={currentUser ? (selectedUser?.id === currentUser?.user_id || selectedUser?.email === currentUser?.email) : false}
                    />
                </>
            )}

            {/* User Roles Dialog */}
            <UserRolesDialog
                user={userForRoles}
                isOpen={showRolesDialog}
                onClose={() => {
                    setShowRolesDialog(false);
                    setUserForRoles(null);
                }}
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
