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
    IQPanelSidebarTab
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
    ShieldCheck
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useFetchUsers } from '@/src/features/users/api/use-fetch-users';
import { PERMISSIONS, User, UserQueryParams, Role } from '@synteraiq/compliance-iq';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';


interface UsersIQViewProps {
    userName: string;
    userRole: 'operator' | 'sme' | 'admin';
    accountSlug: string;
}

export const UsersIQViewComponent = ({ userName, userRole, accountSlug }: UsersIQViewProps) => {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const { SidebarButton } = useIqPanel();

    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [roleFilter, setRoleFilter] = useState('all');
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);

    const { updateActiveView } = useIqPanel();

    // Build query parameters
    const queryParams: UserQueryParams = useMemo(() => {
        const params: UserQueryParams = {
            page: currentPage,
            page_size: pageSize
        };

        if (searchQuery) params.search = searchQuery;
        if (statusFilter && statusFilter !== 'all') params.status = statusFilter;
        if (roleFilter && roleFilter !== 'all') params.role = roleFilter;

        return params;
    }, [searchQuery, statusFilter, roleFilter, currentPage, pageSize]);

    // Fetch users data
    const { data: usersResponse, isLoading, error, refetch } = useFetchUsers(queryParams);
    const users = usersResponse?.data || [];
    const pagination = usersResponse?.meta?.pagination;

    const handleGoBack = () => {
        router.push(`/${slug}/account/governance`);
    };

    const handleEditUser = (user: User) => {
        updateActiveView('invite-user', { userId: user.id });
    };

    const handleDeleteUser = (user: User) => {
        console.log('Delete user:', user);
    };

    const handleInviteUser = () => {
        updateActiveView('invite-user');
    };

    const handleAddUser = () => {
        updateActiveView('add-user');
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
    const getRoleBadgeVariant = useCallback((role: string | Role) => {
        // Handle both string and object formats from backend
        const roleName = typeof role === 'string'
            ? role
            : role?.name || '';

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
                        // Handle both string and object formats
                        const roleDisplay = typeof role === 'string'
                            ? role
                            : role?.name || 'Unknown';
                        const roleKey = typeof role === 'string'
                            ? `${role}-${index}`
                            : `${role?.id || index}-${index}`;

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
            render: (user) => (
                <div>
                    <div className="text-sm text-foreground">
                        {user.metadata?.department || 'Unassigned'}
                    </div>
                    {user.metadata?.job_title && (
                        <div className="text-xs text-muted-foreground">
                            {user.metadata.job_title}
                        </div>
                    )}
                </div>
            )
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
            label: '➕ Add User',
            onClick: () => handleAddUser()
        },
        {
            id: 'invite-user',
            label: '✉️ Invite User',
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
                                onClick={handleAddUser}
                            >
                                <UserPlus className="h-3 w-3 mr-2" />
                                Add New User
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                className="w-full justify-start text-xs"
                                onClick={handleInviteUser}
                            >
                                <Mail className="h-3 w-3 mr-2" />
                                Invite User
                            </Button>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-foreground mb-3">Active Filters</h3>
                        <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">
                                {searchQuery ? `Search: "${searchQuery}"` : 'No search filter'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Status: {statusFilter === 'all' ? 'All' : statusFilter}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Role: {roleFilter === 'all' ? 'All' : roleFilter}
                            </p>
                        </div>
                    </div>
                </div>
            )
        }
    ];

    return (
        <IQPanelView
            quickActions={quickActions}
            inputPlaceholder="Ask about users, roles, permissions..."
            sidebarTabs={sidebarTabs}
            isSidebarOpenByDefault={true}
        >
            <Header
                backButton
                onBack={handleGoBack}
                title="Users Management"
                description={`Manage user accounts for ${accountSlug}`}
                icon={<Users className="h-4 w-4 text-blue-600" />}
                rightElements={
                    <>
                        <Button
                            size="sm"
                            variant="outline"
                            className="text-xs"
                            onClick={handleInviteUser}
                        >
                            <Mail className="h-3 w-3 mr-1" />
                            Invite
                        </Button>
                        <Button
                            size="sm"
                            variant="default"
                            className="text-xs"
                            onClick={handleAddUser}
                        >
                            <UserPlus className="h-3 w-3 mr-1" />
                            Add User
                        </Button>
                        <SidebarButton />
                    </>
                }
            />

            <div className="px-4 py-1">

                {/* Search and Filters Bar */}
                <Card className="p-3 mb-4 bg-muted/30">
                    <div className="flex flex-col sm:flex-row gap-3">
                        {/* Search Input */}
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="text"
                                placeholder="Search by name or email..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 h-9 bg-background"
                            />
                        </div>

                        {/* Status Filter */}
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-[140px] h-9 bg-background">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="inactive">Inactive</SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="invited">Invited</SelectItem>
                            </SelectContent>
                        </Select>

                        {/* Role Filter */}
                        <Select value={roleFilter} onValueChange={setRoleFilter}>
                            <SelectTrigger className="w-[140px] h-9 bg-background">
                                <SelectValue placeholder="Role" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Roles</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                                <SelectItem value="manager">Manager</SelectItem>
                                <SelectItem value="user">User</SelectItem>
                                <SelectItem value="operator">Operator</SelectItem>
                                <SelectItem value="sme">SME</SelectItem>
                                <SelectItem value="viewer">Viewer</SelectItem>
                            </SelectContent>
                        </Select>

                        <Button variant="outline" size="sm" className="h-9">
                            <Filter className="h-3 w-3 mr-1" />
                            More Filters
                        </Button>
                    </div>
                </Card>

                {/* Results Summary */}
                <div className="flex justify-between items-center mb-3 px-1">
                    <div className="text-sm text-muted-foreground">
                        Showing {users.length} of {stats.total} users
                    </div>
                    {selectedUsers.length > 0 && (
                        <div className="flex items-center space-x-2">
                            <span className="text-sm text-muted-foreground">
                                {selectedUsers.length} selected
                            </span>
                            <Button variant="outline" size="sm">
                                Bulk Actions
                                <ChevronDown className="h-3 w-3 ml-1" />
                            </Button>
                        </div>
                    )}
                </div>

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
        </IQPanelView>
    );
};

export const UsersIQView = exportWithPermissions(
    UsersIQViewComponent,
    [
        PERMISSIONS.USER.READ
    ]
)
