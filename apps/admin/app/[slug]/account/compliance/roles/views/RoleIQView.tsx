'use client';

import { useState, useMemo } from 'react';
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
} from '@synteraiq/design-system';
import {
    Shield,
    PlusIcon,
    Search,
    Filter,
    Users,
    Key,
    Copy,
    Edit2,
    Trash2,
    UserCheck
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useFetchRoles } from '@/src/features/auth/api/useFetchRoles';
import { formatDistanceToNow } from 'date-fns';
import { Role } from '@synteraiq/compliance-iq';

interface RoleIQViewProps {
    userName: string;
    userRole: 'operator' | 'sme' | 'admin';
    accountSlug: string;
}

export const RoleIQView = ({ userName, userRole, accountSlug }: RoleIQViewProps) => {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const { updateActiveView, SidebarButton } = useIqPanel();

    // State
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState<string>('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [selectedRole, setSelectedRole] = useState<Role | null>(null);

    // Fetch roles data
    const { data: rolesResponse, isLoading, error, refetch } = useFetchRoles();
    const roles = rolesResponse?.data?.items || [];
    const pagination = rolesResponse?.meta?.pagination;

    const handleGoBack = () => {
        router.push(`/${slug}/account/compliance`);
    };

    const handleAddRole = () => {
        console.log('Add role');
        // TODO: Navigate to create role view when available
    };

    const handleEditRole = (role: Role) => {
        console.log('Edit role:', role);
        // TODO: Navigate to edit role view when available
    };

    const handleDeleteRole = (role: Role) => {
        console.log('Delete role:', role);
        // TODO: Implement delete functionality
    };

    const handleDuplicateRole = (role: Role) => {
        console.log('Duplicate role:', role);
        // TODO: Implement duplicate functionality
    };

    // Filter roles locally
    const filteredRoles = useMemo(() => {
        let filtered = roles;

        // Apply search filter
        if (searchQuery) {
            filtered = filtered.filter(r =>
                r.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                r.slug?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                r.description?.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Apply type filter
        if (typeFilter !== 'all') {
            if (typeFilter === 'system') {
                filtered = filtered.filter(r => r.is_system);
            } else if (typeFilter === 'custom') {
                filtered = filtered.filter(r => !r.is_system);
            }
        }

        return filtered;
    }, [roles, searchQuery, typeFilter]);

    // Get status badge based on role
    const getRoleBadge = (role: Role) => {
        if (role.is_system) {
            return <Badge variant="outline" className="text-xs">System</Badge>;
        }
        return <Badge variant="secondary" className="text-xs">Custom</Badge>;
    };

    // Define table columns
    const columns: Column<Role>[] = [
        {
            key: 'name',
            label: 'Role',
            render: (role) => (
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <div className="p-1 rounded bg-primary/10">
                            <Shield className="h-3 w-3 text-primary" />
                        </div>
                        <div>
                            <p className="font-medium text-sm">{role.name}</p>
                            <p className="text-xs text-muted-foreground">{role.slug}</p>
                        </div>
                    </div>
                    {role.description && (
                        <p className="text-xs text-muted-foreground ml-7">{role.description}</p>
                    )}
                </div>
            )
        },
        {
            key: 'type',
            label: 'Type',
            render: (role) => getRoleBadge(role)
        },
        {
            key: 'permissions',
            label: 'Permissions',
            render: (role) => (
                <div className="flex items-center gap-1">
                    <Key className="h-3 w-3 text-muted-foreground" />
                    <span className="text-sm">{role.permissions?.length || 0}</span>
                </div>
            )
        },
        {
            key: 'users',
            label: 'Users',
            render: (role) => (
                <div className="flex items-center gap-1">
                    <Users className="h-3 w-3 text-muted-foreground" />
                    <span className="text-sm">{role.user_count || 0}</span>
                </div>
            )
        },
        {
            key: 'created_at',
            label: 'Created',
            render: (role) => (
                <span className="text-xs text-muted-foreground">
                    {role.created_at
                        ? formatDistanceToNow(new Date(role.created_at), { addSuffix: true })
                        : '-'}
                </span>
            )
        }
    ];

    // Render actions for each role
    const renderActions = (role: Role) => (
        <div className="flex items-center gap-1">
            <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                    e.stopPropagation();
                    handleDuplicateRole(role);
                }}
                title="Duplicate role"
                className="h-7 w-7 p-0"
            >
                <Copy className="h-3 w-3" />
            </Button>
            {!role.is_system && (
                <>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleEditRole(role);
                        }}
                        title="Edit role"
                        className="h-7 w-7 p-0"
                    >
                        <Edit2 className="h-3 w-3" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteRole(role);
                        }}
                        title="Delete role"
                        className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                    >
                        <Trash2 className="h-3 w-3" />
                    </Button>
                </>
            )}
        </div>
    );

    const quickActions = [
        {
            id: 'add-role',
            label: 'Create Role',
            onClick: handleAddRole
        },
        {
            id: 'templates',
            label: 'Role Templates',
            onClick: () => console.log('View templates')
        },
        {
            id: 'export',
            label: 'Export Roles',
            onClick: () => console.log('Export roles')
        }
    ];

    return (
        <IQPanelView
            inputPlaceholder="Ask about roles, permissions, or access management..."
            quickActions={quickActions}
        >
            <Header
                backButton
                onBack={handleGoBack}
                title="Roles IQ"
                description="Manage roles and permissions"
                icon={<Shield className="h-4 w-4 text-primary" />}
                rightElements={(
                    <div className="flex items-center gap-2">
                        <Button
                            onClick={handleAddRole}
                            size="sm"
                            className="h-8"
                            disabled={userRole !== 'admin'}
                        >
                            <PlusIcon className="h-3 w-3 mr-1" />
                            Create Role
                        </Button>
                        <SidebarButton />
                    </div>
                )}
            />

            <div className="px-4 py-2 space-y-3">
                {/* Filters */}
                <div className="flex gap-2">
                    <div className="flex-1 relative">
                        <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search roles..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-8"
                        />
                    </div>
                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                        <SelectTrigger className="w-[180px]">
                            <Filter className="h-3 w-3 mr-2" />
                            <SelectValue placeholder="All Types" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Types</SelectItem>
                            <SelectItem value="system">System Roles</SelectItem>
                            <SelectItem value="custom">Custom Roles</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Summary Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    <Card className="p-3">
                        <div className="flex items-center gap-2">
                            <Shield className="h-4 w-4 text-muted-foreground" />
                            <div>
                                <p className="text-xs text-muted-foreground">Total</p>
                                <p className="text-sm font-semibold">{roles.length}</p>
                            </div>
                        </div>
                    </Card>
                    <Card className="p-3">
                        <div className="flex items-center gap-2">
                            <UserCheck className="h-4 w-4 text-muted-foreground" />
                            <div>
                                <p className="text-xs text-muted-foreground">System</p>
                                <p className="text-sm font-semibold">
                                    {roles.filter(r => r.is_system).length}
                                </p>
                            </div>
                        </div>
                    </Card>
                    <Card className="p-3">
                        <div className="flex items-center gap-2">
                            <Edit2 className="h-4 w-4 text-muted-foreground" />
                            <div>
                                <p className="text-xs text-muted-foreground">Custom</p>
                                <p className="text-sm font-semibold">
                                    {roles.filter(r => !r.is_system).length}
                                </p>
                            </div>
                        </div>
                    </Card>
                    <Card className="p-3">
                        <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <div>
                                <p className="text-xs text-muted-foreground">Total Users</p>
                                <p className="text-sm font-semibold">
                                    {roles.reduce((sum, r) => sum + (r.user_count || 0), 0)}
                                </p>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Roles Table */}
                {error ? (
                    <Card className="p-8 text-center">
                        <p className="text-sm text-destructive">Failed to load roles</p>
                        <Button onClick={() => refetch()} variant="outline" size="sm" className="mt-4">
                            Retry
                        </Button>
                    </Card>
                ) : (
                    <DataTable
                        data={filteredRoles}
                        columns={columns}
                        selectedItem={selectedRole}
                        onSelectItem={setSelectedRole}
                        currentPage={currentPage}
                        totalPages={Math.ceil((filteredRoles.length || 0) / pageSize)}
                        pageSize={pageSize}
                        totalCount={filteredRoles.length}
                        onPageChange={setCurrentPage}
                        onPageSizeChange={setPageSize}
                        emptyMessage="No roles found."
                        getItemId={(role) => role.id}
                        actions={{
                            render: renderActions
                        }}
                    />
                )}

                {/* Access Notice for non-admins */}
                {userRole !== 'admin' && (
                    <Card className="p-3 bg-muted/50">
                        <div className="flex items-start gap-2">
                            <Shield className="h-4 w-4 text-muted-foreground mt-0.5" />
                            <div>
                                <p className="text-xs font-medium">Limited Access</p>
                                <p className="text-xs text-muted-foreground mt-1">
                                    You can view roles and permissions but cannot create or modify them.
                                    Contact an admin to request role changes.
                                </p>
                            </div>
                        </div>
                    </Card>
                )}
            </div>
        </IQPanelView>
    );
};