'use client';

import { useState } from 'react';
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
    IQPanelAction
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
    UserPlus
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';

interface User {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    role: string;
    department: string;
    status: 'active' | 'inactive' | 'pending';
    created_at: string;
    last_login?: string;
    avatar_url?: string;
}

interface UsersIQViewProps {
    userName: string;
    userRole: 'operator' | 'sme' | 'admin';
    accountSlug: string;
}

export const UsersIQView = ({ userName, userRole, accountSlug }: UsersIQViewProps) => {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const { SidebarButton } = useIqPanel();

    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [roleFilter, setRoleFilter] = useState('all');
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Mock data - replace with API call
    const mockUsers: User[] = [
        {
            id: '1',
            email: 'john.doe@example.com',
            first_name: 'John',
            last_name: 'Doe',
            role: 'Admin',
            department: 'Engineering',
            status: 'active',
            created_at: '2024-01-15',
            last_login: '2024-01-25',
        },
        {
            id: '2',
            email: 'jane.smith@example.com',
            first_name: 'Jane',
            last_name: 'Smith',
            role: 'Manager',
            department: 'Finance',
            status: 'active',
            created_at: '2024-01-10',
            last_login: '2024-01-24',
        },
        {
            id: '3',
            email: 'bob.wilson@example.com',
            first_name: 'Bob',
            last_name: 'Wilson',
            role: 'User',
            department: 'Sales',
            status: 'inactive',
            created_at: '2023-12-20',
            last_login: '2024-01-20',
        },
        {
            id: '4',
            email: 'alice.johnson@example.com',
            first_name: 'Alice',
            last_name: 'Johnson',
            role: 'Manager',
            department: 'HR',
            status: 'active',
            created_at: '2023-11-15',
            last_login: '2024-01-25',
        },
        {
            id: '5',
            email: 'charlie.brown@example.com',
            first_name: 'Charlie',
            last_name: 'Brown',
            role: 'User',
            department: 'Marketing',
            status: 'pending',
            created_at: '2024-01-20',
        },
        {
            id: '6',
            email: 'sarah.connor@example.com',
            first_name: 'Sarah',
            last_name: 'Connor',
            role: 'Admin',
            department: 'Security',
            status: 'active',
            created_at: '2023-10-12',
            last_login: '2024-01-25',
        },
        {
            id: '7',
            email: 'mike.ross@example.com',
            first_name: 'Mike',
            last_name: 'Ross',
            role: 'User',
            department: 'Legal',
            status: 'active',
            created_at: '2023-09-05',
            last_login: '2024-01-23',
        },
        {
            id: '8',
            email: 'rachel.green@example.com',
            first_name: 'Rachel',
            last_name: 'Green',
            role: 'Manager',
            department: 'Marketing',
            status: 'inactive',
            created_at: '2023-08-20',
            last_login: '2023-12-15',
        }
    ];

    const handleGoBack = () => {
        router.push(`/${slug}/account/compliance`);
    };

    const handleEditUser = (user: User) => {
        console.log('Edit user:', user);
    };

    const handleDeleteUser = (user: User) => {
        console.log('Delete user:', user);
    };

    const handleAddUser = () => {
        router.push(`/${slug}/account/compliance/users?view=invite-user`);
    };

    const getStatusBadgeVariant = (status: User['status']) => {
        switch (status) {
            case 'active': return 'success';
            case 'inactive': return 'secondary';
            case 'pending': return 'warning';
            default: return 'default';
        }
    };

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
                        <div className="font-medium text-sm">
                            {user.first_name} {user.last_name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                            {user.email}
                        </div>
                    </div>
                </div>
            )
        },
        {
            key: 'role',
            label: 'Role',
            render: (user) => (
                <Badge variant="outline" className="text-xs">
                    {user.role}
                </Badge>
            )
        },
        {
            key: 'department',
            label: 'Department',
            render: (user) => (
                <span className="text-sm">{user.department}</span>
            )
        },
        {
            key: 'status',
            label: 'Status',
            render: (user) => (
                <Badge variant={getStatusBadgeVariant(user.status)}>
                    {user.status}
                </Badge>
            )
        },
        {
            key: 'last_login',
            label: 'Last Login',
            render: (user) => (
                <span className="text-sm text-muted-foreground">
                    {user.last_login ? new Date(user.last_login).toLocaleDateString() : 'Never'}
                </span>
            )
        },
        {
            key: 'created_at',
            label: 'Created',
            render: (user) => (
                <span className="text-sm text-muted-foreground">
                    {new Date(user.created_at).toLocaleDateString()}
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
            id: 'invite-user',
            label: '➕ Invite User',
            viewHref: `invite-user`,
        },
        {
            id: 'import-users',
            label: '📤 Import Users',
            onClick: () => console.log('Import users')
        },
        {
            id: 'export-users',
            label: '📥 Export Users',
            onClick: () => console.log('Export users')
        }
    ];

    // Filter users based on search and filters
    const filteredUsers = mockUsers.filter(user => {
        const matchesSearch = searchQuery === '' ||
            user.first_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.last_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.email.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
        const matchesRole = roleFilter === 'all' || user.role.toLowerCase() === roleFilter;

        return matchesSearch && matchesStatus && matchesRole;
    });

    return (
        <IQPanelView
            quickActions={quickActions}
            inputPlaceholder="Ask about users, roles, permissions..."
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
                            onClick={() => console.log('Import users')}
                        >
                            <Upload className="h-3 w-3 mr-1" />
                            Import
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            className="text-xs"
                            onClick={() => console.log('Export users')}
                        >
                            <Download className="h-3 w-3 mr-1" />
                            Export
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
                        Showing {filteredUsers.length} of {mockUsers.length} users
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
                <DataTable
                    data={filteredUsers}
                    columns={columns}
                    selectedItem={null}
                    onSelectItem={() => { }}
                    currentPage={currentPage}
                    totalPages={Math.ceil(filteredUsers.length / pageSize)}
                    pageSize={pageSize}
                    totalCount={filteredUsers.length}
                    onPageChange={setCurrentPage}
                    onPageSizeChange={setPageSize}
                    emptyMessage="No users found"
                    getItemId={(user) => user.id}
                />
            </div>
        </IQPanelView>
    );
};