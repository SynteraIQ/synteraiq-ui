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
    DialogDescription,
    linearTokens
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
import { useAuth } from '@/src/providers/AuthContext';
import { useFetchUsers } from '@/src/features/users/api/use-fetch-users';
import { PERMISSIONS, User, UserQueryParams, Role, AddUserDialog, InviteUserDialog, EditUserDialog, type AddUserFormData, type InviteUserDialogData, type EditUserFormData } from '@synteraiq/compliance-iq';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { tokens } from '@/src/ui/styles/tokens';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { PageHeader } from '@synteraiq/design-system';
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
    const { user: currentUser } = useAuth();
    
    console.log('UsersIQView - currentUser from useAuth:', currentUser);

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(100); // Max for client-side filtering (Linear-style)
    const [itemsToShow, setItemsToShow] = useState<number>(50);
    const [showAddUserDialog, setShowAddUserDialog] = useState(false);
    const [showInviteUserDialog, setShowInviteUserDialog] = useState(false);
    const [showEditUserDialog, setShowEditUserDialog] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    const { updateActiveView } = useIqPanel();
    
    // API hooks for dialogs
    const { data: rolesResponse } = useFetchRoles();
    const roles = Array.isArray(rolesResponse?.data) ? rolesResponse.data : [];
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
    
    // Client-side filtering for displayed items (Linear-style infinite scroll)
    const displayedUsers = useMemo(() => {
        return users.slice(0, itemsToShow);
    }, [users, itemsToShow]);
    
    const hasMore = displayedUsers.length < users.length;
    const resetScroll = () => setItemsToShow(50);

    // Workspaces removed - users are at account level only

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
            // Convert to API format
            const roleNames = formData.role_ids
                .map((id: string) => roles.find(r => r.id === id)?.name)
                .filter(Boolean) as string[];
            
            const createData = {
                email: formData.email,
                first_name: formData.first_name,
                last_name: formData.last_name,
                password: formData.password,
                roles: roleNames // API expects role names array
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

    const columns: Column<User>[] = [
        {
            key: 'user',
            label: 'User',
            width: 'auto',
            render: (user: User) => (
                <div className="flex items-center gap-2.5">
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
            label: 'Roles',
            width: '200px',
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
            key: 'last_login',
            label: 'Last Login',
            width: '140px',
            render: (user: User) => (
                <div className="text-sm text-foreground/80">
                    {formatRelativeTime(user.last_login_at)}
                </div>
            )
        },
        {
            key: 'actions',
            label: '',
            width: '80px',
            className: 'text-right',
            render: (user: User) => {
                const isSelf = currentUser ? (currentUser.user_id === user.id || currentUser.email === user.email) : false;
                return (
                    <div className="flex items-center justify-end gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 hover:bg-muted"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleEditUser(user);
                            }}
                            title={isSelf ? "Edit your profile" : "Edit"}
                        >
                            <Edit2 className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            className={`h-7 w-7 p-0 ${isSelf ? 'opacity-30 cursor-not-allowed' : 'hover:bg-destructive/10 hover:text-destructive'}`}
                            onClick={(e) => {
                                e.stopPropagation();
                                if (!isSelf) {
                                    handleDeleteUser(user);
                                }
                            }}
                            disabled={isSelf}
                            title={isSelf ? "Cannot delete yourself" : "Delete"}
                        >
                            <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                    </div>
                );
            }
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
            <PageHeader
                title="Users"
                actions={
                    hasPermissions(PERMISSIONS.USER.CREATE) && (
                        <Button
                            onClick={handleAddUser}
                            size="sm"
                            variant="default"
                            className={linearTokens.button.primary.base}
                        >
                            <PlusIcon className={linearTokens.button.primary.icon} />
                            Add User
                        </Button>
                    )
                }
            />

            <div className={`${tokens.layout.pagePadding} py-3 ${tokens.layout.pageGap} ${tokens.layout.container}`}>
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
                    <div className="space-y-3">
                        {/* Search Info */}
                        <div className="flex items-center gap-2">
                            <Info className="h-3.5 w-3.5 text-muted-foreground/60" />
                            <p className={linearTokens.text.body.small}>
                                {users.length} users {searchQuery && `matching "${searchQuery}"`}
                            </p>
                        </div>
                        
                        {/* Table */}
                        <div className="border border-border/40 rounded-lg overflow-hidden">
                            <table className="w-full">
                                <thead className="bg-muted/30 border-b border-border/40">
                                    <tr>
                                        <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">User</th>
                                        <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '200px'}}>Roles</th>
                                        <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '140px'}}>Last Login</th>
                                        <th className="text-right px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '80px'}}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {displayedUsers.map((user) => (
                                        <tr 
                                            key={user.id}
                                            className="border-b border-border/20 hover:bg-muted/30 transition-colors group"
                                        >
                                            <td className="px-4 py-3">{columns[0]?.render?.(user)}</td>
                                            <td className="px-4 py-3">{columns[1]?.render?.(user)}</td>
                                            <td className="px-4 py-3">{columns[2]?.render?.(user)}</td>
                                            <td className="px-4 py-3 text-right">{columns[3]?.render?.(user)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        
                        {/* Load More */}
                        {hasMore && (
                            <div className="flex justify-center py-4">
                                <Button variant="outline" onClick={() => setItemsToShow(prev => prev + 50)} className="h-9 text-sm">
                                    Load more ({users.length - displayedUsers.length} remaining)
                                </Button>
                            </div>
                        )}
                        
                        <div className="flex justify-center">
                            <span className={linearTokens.text.body.small}>
                                Showing {displayedUsers.length} of {users.length} users
                            </span>
                        </div>
                    </div>
                )}
            </div>
            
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
        </IQPanelView>
    );
};

export const UsersIQView = exportWithPermissions(
    UsersIQViewComponent,
    [
        PERMISSIONS.USER.READ
    ]
)
