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
} from '@synteraiq/design-system';
import {
    Building2,
    PlusIcon,
    Search,
    Filter,
    Download,
    Upload,
    Edit2,
    Trash2,
    ChevronDown,
    Users,
    DollarSign,
    Folder,
    TreePine
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useFetchDepartments } from '@/src/features/auth/api/useFetchDepartments';
import { formatDistanceToNow } from 'date-fns';
import React from 'react';

interface DepartmentsIQViewProps {
    userName: string;
    userRole: 'operator' | 'sme' | 'admin';
    accountSlug: string;
}

interface Department {
    id: string;
    name: string;
    code?: string;
    description?: string;
    parent_id?: string | null;
    parent_name?: string;
    manager_id?: string;
    manager_name?: string;
    user_count?: number;
    budget?: number;
    cost_center?: string;
    level?: number;
    status?: string;
    created_at?: string;
    updated_at?: string;
}

export const DepartmentsIQView = ({ userName, userRole, accountSlug }: DepartmentsIQViewProps) => {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const { updateActiveView, SidebarButton } = useIqPanel();

    // State
    const [searchQuery, setSearchQuery] = useState('');
    const [levelFilter, setLevelFilter] = useState<string>('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);

    // Fetch departments data
    const { data: departmentsResponse, isLoading, error, refetch } = useFetchDepartments();
    const departments = departmentsResponse?.data || [];
    const pagination = departmentsResponse?.meta?.pagination;

    const handleGoBack = () => {
        router.push(`/${slug}/account/compliance`);
    };

    const handleAddDepartment = () => {
        console.log('Add department');
        // TODO: Navigate to create department view when available
    };

    const handleEditDepartment = (department: Department) => {
        console.log('Edit department:', department);
        // TODO: Navigate to edit department view when available
    };

    const handleDeleteDepartment = (department: Department) => {
        console.log('Delete department:', department);
        // TODO: Implement delete functionality
    };

    // Filter departments locally
    const filteredDepartments = useMemo(() => {
        let filtered = departments;

        // Apply search filter
        if (searchQuery) {
            filtered = filtered.filter(d =>
                d.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                d.code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                d.description?.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Apply level filter
        if (levelFilter !== 'all') {
            if (levelFilter === 'top') {
                filtered = filtered.filter(d => !d.parent_id);
            } else if (levelFilter === 'sub') {
                filtered = filtered.filter(d => d.parent_id);
            }
        }

        return filtered;
    }, [departments, searchQuery, levelFilter]);

    // Get status badge based on department state
    const getStatusBadge = useCallback((department: Department) => {
        const status = department.status || 'active';
        switch (status) {
            case 'active':
                return <Badge variant="success">Active</Badge>;
            case 'inactive':
                return <Badge variant="secondary">Inactive</Badge>;
            case 'pending':
                return <Badge variant="warning">Pending</Badge>;
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    }, []);

    // Format currency
    const formatCurrency = (amount?: number) => {
        if (!amount) return '₹0';
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    // Define table columns
    const columns: Column<Department>[] = [
        {
            key: 'name',
            label: 'Department',
            render: (department) => (
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <div className="p-1 rounded bg-primary/10">
                            {department.parent_id ? (
                                <Folder className="h-3 w-3 text-primary" />
                            ) : (
                                <Building2 className="h-3 w-3 text-primary" />
                            )}
                        </div>
                        <div>
                            <p className="font-medium text-sm">{department.name}</p>
                            {department.code && (
                                <p className="text-xs text-muted-foreground">{department.code}</p>
                            )}
                        </div>
                    </div>
                    {department.description && (
                        <p className="text-xs text-muted-foreground ml-7">{department.description}</p>
                    )}
                </div>
            )
        },
        {
            key: 'hierarchy',
            label: 'Hierarchy',
            render: (department) => (
                <div className="space-y-1">
                    {department.parent_name ? (
                        <div>
                            <p className="text-xs text-muted-foreground">Reports to</p>
                            <p className="text-sm">{department.parent_name}</p>
                        </div>
                    ) : (
                        <Badge variant="outline" className="text-xs">Top Level</Badge>
                    )}
                </div>
            )
        },
        {
            key: 'manager',
            label: 'Manager',
            render: (department) => (
                <div className="text-sm">
                    {department.manager_name || '-'}
                </div>
            )
        },
        {
            key: 'metrics',
            label: 'Metrics',
            render: (department) => (
                <div className="flex items-center gap-3 text-xs">
                    <div className="flex items-center gap-1">
                        <Users className="h-3 w-3 text-muted-foreground" />
                        <span>{department.user_count || 0}</span>
                    </div>
                    {department.budget && (
                        <div className="flex items-center gap-1">
                            <DollarSign className="h-3 w-3 text-muted-foreground" />
                            <span>{formatCurrency(department.budget)}</span>
                        </div>
                    )}
                </div>
            )
        },
        {
            key: 'status',
            label: 'Status',
            render: (department) => getStatusBadge(department)
        },
        {
            key: 'updated_at',
            label: 'Last Updated',
            render: (department) => (
                <span className="text-xs text-muted-foreground">
                    {department.updated_at
                        ? formatDistanceToNow(new Date(department.updated_at), { addSuffix: true })
                        : '-'}
                </span>
            )
        }
    ];

    // Render actions for each department
    const renderActions = (department: Department) => (
        <div className="flex items-center gap-1">
            <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                    e.stopPropagation();
                    handleEditDepartment(department);
                }}
                title="Edit department"
                className="h-7 w-7 p-0"
            >
                <Edit2 className="h-3 w-3" />
            </Button>
            <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteDepartment(department);
                }}
                title="Delete department"
                className="h-7 w-7 p-0 text-destructive hover:text-destructive"
            >
                <Trash2 className="h-3 w-3" />
            </Button>
        </div>
    );

    const quickActions = [
        {
            id: 'add-department',
            label: '🏢 Add Department',
            onClick: handleAddDepartment
        },
        {
            id: 'org-chart',
            label: '🌳 View Org Chart',
            onClick: () => console.log('View org chart')
        },
        {
            id: 'export',
            label: '📊 Export Structure',
            onClick: () => console.log('Export departments')
        }
    ];

    return (
        <IQPanelView
            inputPlaceholder="Ask about departments, hierarchy, or organizational structure..."
            quickActions={quickActions}
        >
            <Header
                backButton
                onBack={handleGoBack}
                title="Departments IQ"
                description="Manage organizational structure and department hierarchy"
                icon={<Building2 className="h-4 w-4 text-primary" />}
                rightElements={(
                    <div className="flex items-center gap-2">
                        <Button
                            onClick={handleAddDepartment}
                            size="sm"
                            className="h-8"
                        >
                            <PlusIcon className="h-3 w-3 mr-1" />
                            Add Department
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
                            placeholder="Search departments..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-8"
                        />
                    </div>
                    <Select value={levelFilter} onValueChange={setLevelFilter}>
                        <SelectTrigger className="w-[180px]">
                            <Filter className="h-3 w-3 mr-2" />
                            <SelectValue placeholder="All Levels" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Levels</SelectItem>
                            <SelectItem value="top">Top Level Only</SelectItem>
                            <SelectItem value="sub">Sub-departments</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Summary Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    <Card className="p-3">
                        <div className="flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-muted-foreground" />
                            <div>
                                <p className="text-xs text-muted-foreground">Total</p>
                                <p className="text-sm font-semibold">{departments.length}</p>
                            </div>
                        </div>
                    </Card>
                    <Card className="p-3">
                        <div className="flex items-center gap-2">
                            <TreePine className="h-4 w-4 text-muted-foreground" />
                            <div>
                                <p className="text-xs text-muted-foreground">Top Level</p>
                                <p className="text-sm font-semibold">
                                    {departments.filter(d => !d.parent_id).length}
                                </p>
                            </div>
                        </div>
                    </Card>
                    <Card className="p-3">
                        <div className="flex items-center gap-2">
                            <Folder className="h-4 w-4 text-muted-foreground" />
                            <div>
                                <p className="text-xs text-muted-foreground">Sub-departments</p>
                                <p className="text-sm font-semibold">
                                    {departments.filter(d => d.parent_id).length}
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
                                    {departments.reduce((sum, d) => sum + (d.user_count || 0), 0)}
                                </p>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Departments Table */}
                {error ? (
                    <Card className="p-8 text-center">
                        <p className="text-sm text-destructive">Failed to load departments</p>
                        <Button onClick={() => refetch()} variant="outline" size="sm" className="mt-4">
                            Retry
                        </Button>
                    </Card>
                ) : (
                    <DataTable
                        data={filteredDepartments}
                        columns={columns}
                        selectedItem={selectedDepartment}
                        onSelectItem={setSelectedDepartment}
                        currentPage={currentPage}
                        totalPages={Math.ceil((filteredDepartments.length || 0) / pageSize)}
                        pageSize={pageSize}
                        totalCount={filteredDepartments.length}
                        onPageChange={setCurrentPage}
                        onPageSizeChange={setPageSize}
                        emptyMessage="No departments found."
                        getItemId={(department) => department.id}
                        actions={{
                            render: renderActions
                        }}
                    />
                )}
            </div>
        </IQPanelView>
    );
};