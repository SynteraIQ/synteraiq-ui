'use client';

import { useDeleteDepartment } from '@/src/features/auth/api/useDeleteDepartment';
import { useFetchDepartments } from '@/src/features/auth/api/useFetchDepartments';
import { useMutateCreateDepartment } from '@/src/features/auth/api/useMutateCreateDepartment';
import { useMutateUpdateDepartment } from '@/src/features/auth/api/useMutateUpdateDepartment';
import { useFetchWorkspaces } from '@/src/features/compliance/api/use-fetch-workspaces';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { Department, PERMISSIONS, Workspace } from '@synteraiq/compliance-iq';
import { toast } from 'sonner';
import { linearTableStyles, linearTokens } from '@synteraiq/design-system';
import {
    Badge,
    Button,
    Card,
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    Input,
    IQPanelView,
    PageHeader,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    TextArea,
} from '@synteraiq/design-system';
import { Info } from 'lucide-react';

// Column type definition
interface Column<T> {
  key: string;
  label: string;
  width?: string;
  className?: string;
  render: (item: T) => React.ReactNode;
}
import { tokens } from '@/src/ui/styles/tokens';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { formatDistanceToNow } from 'date-fns';
import {
    Building2,
    DollarSign,
    Edit2,
    Folder,
    PlusIcon,
    RefreshCw,
    Search,
    Trash2,
    Users
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';
import { DepartmentInsights } from './DepartmentInsights';

interface DepartmentsIQViewProps {
    userName: string;
    userRole: 'operator' | 'sme' | 'admin';
    accountSlug: string;
}

export const DepartmentsIQViewComponent = ({ userName, userRole, accountSlug }: DepartmentsIQViewProps) => {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const { hasPermissions } = usePermissions();

    // State
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(100); // Max for client-side filtering (Linear-style)
    const [itemsToShow, setItemsToShow] = useState<number>(50);
    const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
    const [departmentToDelete, setDepartmentToDelete] = useState<Department | null>(null);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

    // Fetch departments data
    const { data: departmentsResponse, isLoading, error, refetch } = useFetchDepartments({
        page: currentPage,
        page_size: pageSize,
        search: searchQuery || undefined
    });
    const departments = departmentsResponse?.data?.items || [];
    const pagination = departmentsResponse?.meta?.pagination;
    
    // Note: filteredDepartments is defined later in the component
    // We'll use it for infinite scroll after it's computed

    // Fetch organizations (workspaces) for the dropdown
    const { data: workspacesData } = useFetchWorkspaces({ page_size: 100 });
    const organizations = (workspacesData?.data as Workspace[]) || [];

    // Delete mutation
    const deleteMutation = useDeleteDepartment();

    const handleGoBack = () => {
        router.push(`/${slug}/account`);
    };

    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [departmentToEdit, setDepartmentToEdit] = useState<Department | null>(null);
    
    // Form state
    const [formName, setFormName] = useState('');
    const [formCode, setFormCode] = useState('');
    const [formDescription, setFormDescription] = useState('');
    const [formParentId, setFormParentId] = useState('__none__');
    const [formOrganizationId, setFormOrganizationId] = useState('__none__');
    
    // Mutations
    const createMutation = useMutateCreateDepartment();
    const updateMutation = useMutateUpdateDepartment();

    const handleAddDepartment = () => {
        // Reset form
        setFormName('');
        setFormCode('');
        setFormDescription('');
        setFormParentId('__none__');
        setFormOrganizationId('__none__');
        setIsCreateDialogOpen(true);
    };

    const handleEditDepartment = (department: Department) => {
        setDepartmentToEdit(department);
        setFormName(department.name);
        setFormCode(department.code || '');
        setFormDescription(department.description || '');
        setFormParentId(department.parent_id || '__none__');
        setFormOrganizationId(department.workspace_id || '__none__');
        setIsEditDialogOpen(true);
    };

    const handleCreateSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await createMutation.mutateAsync({
                name: formName,
                code: formCode || '',
                description: formDescription || '',
                parent_id: formParentId === '__none__' ? undefined : formParentId,
                workspace_id: formOrganizationId === '__none__' ? undefined : formOrganizationId,
            });
            toast.success('Department created successfully');
            setIsCreateDialogOpen(false);
        } catch (error) {
            toast.error('Failed to create department');
        }
    };

    const handleUpdateSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!departmentToEdit) return;
        try {
            await updateMutation.mutateAsync({
                departmentId: departmentToEdit.id,
                data: {
                    name: formName,
                    code: formCode || '',
                    description: formDescription || '',
                    parent_id: formParentId === '__none__' ? null : (formParentId || null),
                    manager_id: null, // Removed - use RBAC roles instead
                    workspace_id: formOrganizationId === '__none__' ? null : (formOrganizationId || null),
                }
            });
            toast.success('Department updated successfully');
            setIsEditDialogOpen(false);
        } catch (error) {
            toast.error('Failed to update department');
        }
    };

    const handleDeleteDepartment = (department: Department) => {
        setDepartmentToDelete(department);
        setIsDeleteDialogOpen(true);
    };

    const confirmDeleteDepartment = async () => {
        if (!departmentToDelete) return;

        try {
            await deleteMutation.mutateAsync(departmentToDelete.id);
            setIsDeleteDialogOpen(false);
            setDepartmentToDelete(null);
        } catch (error) {
            // Error is already handled by the mutation hook
            console.error('Failed to delete department:', error);
        }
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

        return filtered;
    }, [departments, searchQuery]);
    
    // Infinite scroll for filtered departments
    const displayedDepartments = useMemo(() => {
        return filteredDepartments.slice(0, itemsToShow);
    }, [filteredDepartments, itemsToShow]);
    
    const hasMore = displayedDepartments.length < filteredDepartments.length;
    const resetScroll = () => setItemsToShow(50);

    // Get status badge based on department state
    const getStatusBadge = useCallback((department: Department) => {
        if (department.is_active) {
            return <Badge variant="success">Active</Badge>;
        } else {
            return <Badge variant="secondary">Inactive</Badge>;
        }
    }, []);

    // Format currency
    const formatCurrency = (amount?: string | number) => {
        if (!amount) return '₹0';
        const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
        if (isNaN(numAmount)) return '₹0';
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(numAmount);
    };

    // Define table columns with responsive widths
    const columns: Column<Department>[] = [
        {
            key: 'name',
            label: 'Department',
            width: 'auto', // Takes remaining space
            render: (department: Department) => (
                <div className="flex items-center gap-2.5">
                    <div className="flex-shrink-0 w-5 h-5 rounded flex items-center justify-center bg-muted/50">
                        {department.parent_id ? (
                            <Folder className="h-3 w-3 text-muted-foreground" />
                        ) : (
                            <Building2 className="h-3 w-3 text-muted-foreground" />
                        )}
                    </div>
                    <div className="min-w-0">
                        <p className="font-medium text-sm truncate">{department.name}</p>
                        {department.code && (
                            <p className="text-xs text-muted-foreground/70 truncate">{department.code}</p>
                        )}
                    </div>
                </div>
            )
        },
        {
            key: 'parent',
            label: 'Parent',
            width: '200px',
            render: (department: Department) => {
                if (!department.parent_id) {
                    return <span className="text-xs text-muted-foreground/60 italic">Top level</span>;
                }
                return (
                    <div className="text-sm text-foreground/80 truncate">
                        {department.parent_name || 'Unknown'}
                    </div>
                );
            }
        },
        {
            key: 'organization',
            label: 'Organization',
            width: '200px',
            render: (department: Department) => {
                if (!department.workspace_id) {
                    return <span className="text-xs text-muted-foreground/60 italic">Account level</span>;
                }
                return (
                    <div className="text-sm text-foreground/80 truncate">
                        {department.workspace_name || 'Unknown'}
                    </div>
                );
            }
        },
        {
            key: 'actions',
            label: '',
            width: '80px',
            className: 'text-right',
            render: (department: Department) => (
                <div className="flex items-center justify-end gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    {hasPermissions(PERMISSIONS.DEPARTMENT.UPDATE) && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleEditDepartment(department);
                            }}
                            title="Edit"
                            className="h-7 w-7 p-0 hover:bg-muted"
                        >
                            <Edit2 className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                    )}
                    {hasPermissions(PERMISSIONS.DEPARTMENT.DELETE) && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteDepartment(department);
                            }}
                            title="Delete"
                            className="h-7 w-7 p-0 hover:bg-destructive/10 hover:text-destructive"
                        >
                            <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                    )}
                </div>
            )
        }
    ];

    const quickActions = hasPermissions(PERMISSIONS.DEPARTMENT.CREATE) ? [
        {
            id: 'add-department',
            label: 'Add Department',
            onClick: handleAddDepartment
        }
    ] : [];

    return (
        <IQPanelView
            inputPlaceholder="Ask about departments, hierarchy, or organizational structure..."
            quickActions={quickActions}
        >
            <PageHeader
                title="Departments"
                actions={
                    hasPermissions(PERMISSIONS.DEPARTMENT.CREATE) && (
                        <Button
                            onClick={handleAddDepartment}
                            size="sm"
                            variant="default"
                            className={linearTableStyles.header.addButton}
                        >
                            <PlusIcon className={linearTableStyles.header.addIcon} />
                            Add Department
                        </Button>
                    )
                }
            />

            <div className={`${tokens.layout.pagePadding} py-4 ${tokens.layout.pageGap} ${tokens.layout.container}`}>
                {/* Content */}
                {error ? (
                    <Card className="p-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                            <div className="p-3 rounded-full bg-destructive/10">
                                <Building2 className="h-6 w-6 text-destructive" />
                            </div>
                            <div>
                                <p className="font-medium text-sm mb-1">Failed to load departments</p>
                                <p className="text-xs text-muted-foreground">Please try again or contact support</p>
                            </div>
                            <Button onClick={() => refetch()} variant="outline" size="sm" className="mt-2">
                                <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                                Retry
                            </Button>
                        </div>
                    </Card>
                ) : (
                    <div className="space-y-3">
                        {/* Search Info */}
                        <div className="flex items-center gap-2">
                            <Info className="h-3.5 w-3.5 text-muted-foreground/60" />
                            <p className={linearTokens.text.body.small}>
                                {filteredDepartments.length} departments {searchQuery && `matching "${searchQuery}"`}
                            </p>
                        </div>
                        
                        {/* Table */}
                        <div className="border border-border/40 rounded-lg overflow-hidden">
                            <table className="w-full">
                                <thead className="bg-muted/30 border-b border-border/40">
                                    <tr>
                                        <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">Department</th>
                                        <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '200px'}}>Parent</th>
                                        <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '200px'}}>Organization</th>
                                        <th className="text-right px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '80px'}}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {displayedDepartments.map((dept) => (
                                        <tr 
                                            key={dept.id}
                                            onClick={() => setSelectedDepartment(dept)}
                                            className={`border-b border-border/20 hover:bg-muted/30 cursor-pointer transition-colors group ${
                                                selectedDepartment?.id === dept.id ? 'bg-muted/50' : ''
                                            }`}
                                        >
                                            <td className="px-4 py-3">{columns[0]?.render?.(dept)}</td>
                                            <td className="px-4 py-3">{columns[1]?.render?.(dept)}</td>
                                            <td className="px-4 py-3">{columns[2]?.render?.(dept)}</td>
                                            <td className="px-4 py-3 text-right">{columns[3]?.render?.(dept)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        
                        {/* Load More */}
                        {hasMore && (
                            <div className="flex justify-center py-4">
                                <Button variant="outline" onClick={() => setItemsToShow(prev => prev + 50)} className="h-9 text-sm">
                                    Load more ({filteredDepartments.length - displayedDepartments.length} remaining)
                                </Button>
                            </div>
                        )}
                        
                        <div className="flex justify-center">
                            <span className={linearTokens.text.body.small}>
                                Showing {displayedDepartments.length} of {filteredDepartments.length} departments
                            </span>
                        </div>
                    </div>
                )}
            </div>

            {/* Delete Confirmation Dialog */}
            <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Department</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete the department "{departmentToDelete?.name}"?
                            This action cannot be undone.
                            {departmentToDelete?.employee_count && departmentToDelete.employee_count > 0 && (
                                <span className="block mt-2 text-warning">
                                    Warning: This department has {departmentToDelete.employee_count} employee(s) assigned.
                                </span>
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsDeleteDialogOpen(false)}
                            disabled={deleteMutation.isPending}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={confirmDeleteDepartment}
                            disabled={deleteMutation.isPending}
                        >
                            {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Create Department Dialog */}
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogContent className="sm:max-w-[480px]">
                    <DialogHeader className="pb-4 border-b">
                        <DialogTitle className="text-base font-semibold">Create department</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleCreateSubmit} className="space-y-4 pt-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Name</label>
                            <Input
                                value={formName}
                                onChange={(e) => setFormName(e.target.value)}
                                placeholder="IT Operations"
                                required
                                className="h-9 text-sm"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Code</label>
                            <Input
                                value={formCode}
                                onChange={(e) => setFormCode(e.target.value)}
                                placeholder="IT-OPS"
                                className="h-9 text-sm"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Description</label>
                            <TextArea
                                value={formDescription}
                                onChange={(e) => setFormDescription(e.target.value)}
                                placeholder="Brief description..."
                                rows={2}
                                className="text-sm resize-none"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Parent</label>
                            <Select value={formParentId} onValueChange={setFormParentId}>
                                <SelectTrigger className="h-9 text-sm">
                                    <SelectValue placeholder="Top level" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__none__">Top level</SelectItem>
                                    {departments?.map((dept) => (
                                        <SelectItem key={dept.id} value={dept.id}>
                                            {dept.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Organization</label>
                            <Select value={formOrganizationId} onValueChange={setFormOrganizationId}>
                                <SelectTrigger className="h-9 text-sm">
                                    <SelectValue placeholder="Account level" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__none__">Account level</SelectItem>
                                    {organizations?.map((org) => (
                                        <SelectItem key={org.id} value={org.id}>
                                            {org.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsCreateDialogOpen(false)}
                                className="h-9 text-sm"
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={createMutation.isPending} className="h-9 text-sm">
                                {createMutation.isPending ? 'Creating...' : 'Create'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit Department Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="sm:max-w-[480px]">
                    <DialogHeader className="pb-4 border-b">
                        <DialogTitle className="text-base font-semibold">Edit department</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleUpdateSubmit} className="space-y-4 pt-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Name</label>
                            <Input
                                value={formName}
                                onChange={(e) => setFormName(e.target.value)}
                                placeholder="IT Operations"
                                required
                                className="h-9 text-sm"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Code</label>
                            <Input
                                value={formCode}
                                onChange={(e) => setFormCode(e.target.value)}
                                placeholder="IT-OPS"
                                className="h-9 text-sm"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Description</label>
                            <TextArea
                                value={formDescription}
                                onChange={(e) => setFormDescription(e.target.value)}
                                placeholder="Brief description..."
                                rows={2}
                                className="text-sm resize-none"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Parent</label>
                            <Select value={formParentId} onValueChange={setFormParentId}>
                                <SelectTrigger className="h-9 text-sm">
                                    <SelectValue placeholder="Top level" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__none__">Top level</SelectItem>
                                    {departments?.filter(d => d.id !== departmentToEdit?.id).map((dept) => (
                                        <SelectItem key={dept.id} value={dept.id}>
                                            {dept.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Organization</label>
                            <Select value={formOrganizationId} onValueChange={setFormOrganizationId}>
                                <SelectTrigger className="h-9 text-sm">
                                    <SelectValue placeholder="Account level" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="__none__">Account level</SelectItem>
                                    {organizations?.map((org) => (
                                        <SelectItem key={org.id} value={org.id}>
                                            {org.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsEditDialogOpen(false)}
                                className="h-9 text-sm"
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={updateMutation.isPending} className="h-9 text-sm">
                                {updateMutation.isPending ? 'Updating...' : 'Update'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </IQPanelView>
    );
};

export const DepartmentsIQView = exportWithPermissions(DepartmentsIQViewComponent, [PERMISSIONS.DEPARTMENT.READ]);
