'use client';

import { useDeleteDepartment } from '@/src/features/shared/auth/api/useDeleteDepartment';
import { useFetchDepartments } from '@/src/features/shared/departments/api/useFetchDepartments';
import { useMutateCreateDepartment } from '@/src/features/shared/auth/api/useMutateCreateDepartment';
import { useMutateUpdateDepartment } from '@/src/features/shared/auth/api/useMutateUpdateDepartment';
// Removed: exportWithPermissions - READ is public to all authenticated users
import { useRequiredSlug } from '@/src/shared/providers/SlugContext';
import { Department, PERMISSIONS } from '@synteraiq/compliance-iq';
import { toast } from 'sonner';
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
    LinearTable,
    LinearTableColumn,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    TextArea,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    AddButton
} from '@synteraiq/design-system';
// Using LinearTableColumn from design system
import { tokens } from '@/src/shared/ui/styles/tokens';
import { usePermissions } from '@/src/features/shared/compliance/hooks/use-permissions';
import { formatDistanceToNow } from 'date-fns';
import {
    Building2,
    DollarSign,
    Edit,
    Edit2,
    Folder,
    Network,
    Plus,
    PlusIcon,
    RefreshCw,
    Search,
    Trash2,
    Users,
    UserCog,
    MoreVertical
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';
import { DepartmentInsights } from './DepartmentInsights';
import { DepartmentMembersDialog } from './DepartmentMembersDialog';
import { AssignHODDialog } from './AssignHODDialog';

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
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(100);
    const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
    const [departmentToDelete, setDepartmentToDelete] = useState<Department | null>(null);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isMembersDialogOpen, setIsMembersDialogOpen] = useState(false);
    const [departmentForMembers, setDepartmentForMembers] = useState<Department | null>(null);
    const [isHODDialogOpen, setIsHODDialogOpen] = useState(false);
    const [departmentForHOD, setDepartmentForHOD] = useState<Department | null>(null);

    // Fetch departments data - using standardized parser
    const { data: departmentsResponse, isLoading, error, refetch } = useFetchDepartments({
        page: currentPage,
        page_size: pageSize
    });
    const departments = departmentsResponse?.items || [];
    const pagination = departmentsResponse ? {
        total: departmentsResponse.total,
        page: departmentsResponse.page,
        page_size: departmentsResponse.page_size,
        total_pages: departmentsResponse.total_pages
    } : undefined;
    
    // Note: filteredDepartments is defined later in the component
    // We'll use it for infinite scroll after it's computed

    // Delete mutation
    const deleteMutation = useDeleteDepartment();

    const handleGoBack = () => {
        router.push(`/${slug}`);
    };

    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [departmentToEdit, setDepartmentToEdit] = useState<Department | null>(null);
    
    // Form state
    const [formName, setFormName] = useState('');
    const [formCode, setFormCode] = useState('');
    const [formDescription, setFormDescription] = useState('');
    const [formParentId, setFormParentId] = useState('__none__');
    
    // Mutations
    const createMutation = useMutateCreateDepartment();
    const updateMutation = useMutateUpdateDepartment();

    const handleAddDepartment = () => {
        // Reset form
        setFormName('');
        setFormCode('');
        setFormDescription('');
        setFormParentId('__none__');
        setIsCreateDialogOpen(true);
    };

    const handleEditDepartment = (department: Department) => {
        setDepartmentToEdit(department);
        setFormName(department.name);
        setFormCode(department.code || '');
        setFormDescription(department.description || '');
        setFormParentId(department.parent_id || '__none__');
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
                workspace_id: undefined,  // Phase 1: All departments are account-level
            });
            toast.success('Department created successfully');
            handleCreateDialogClose(false);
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
                    workspace_id: null,  // Phase 1: All departments are account-level
                }
            });
            toast.success('Department updated successfully');
            handleEditDialogClose(false);
        } catch (error) {
            toast.error('Failed to update department');
        }
    };

    const handleDeleteDepartment = (department: Department) => {
        setDepartmentToDelete(department);
        setIsDeleteDialogOpen(true);
    };

    const handleManageMembers = (department: Department) => {
        setDepartmentForMembers(department);
        setIsMembersDialogOpen(true);
    };

    const handleAssignHOD = (department: Department) => {
        setDepartmentForHOD(department);
        setIsHODDialogOpen(true);
    };

    const confirmDeleteDepartment = async () => {
        if (!departmentToDelete) return;

        try {
            await deleteMutation.mutateAsync(departmentToDelete.id);
            handleDeleteDialogClose(false);
        } catch (error) {
            // Error is already handled by the mutation hook
            console.error('Failed to delete department:', error);
        }
    };

    // ✅ Cleanup handler for Delete dialog
    const handleDeleteDialogClose = (open: boolean) => {
        setIsDeleteDialogOpen(open);
        if (!open) {
            setDepartmentToDelete(null);  // Clear stale state
        }
    };

    // ✅ Cleanup handler for Create dialog
    const handleCreateDialogClose = (open: boolean) => {
        setIsCreateDialogOpen(open);
        if (!open) {
            // Defer cleanup to allow dialog close animation to complete (prevents UI freeze)
            setTimeout(() => {
                setFormName('');
                setFormCode('');
                setFormDescription('');
                setFormParentId('__none__');
            }, 300); // Match dialog animation duration
        }
    };

    // ✅ Cleanup handler for Edit dialog
    const handleEditDialogClose = (open: boolean) => {
        setIsEditDialogOpen(open);
        if (!open) {
            // Defer cleanup to allow dialog close animation to complete (prevents UI freeze)
            setTimeout(() => {
                setDepartmentToEdit(null);
                setFormName('');
                setFormCode('');
                setFormDescription('');
                setFormParentId('__none__');
            }, 300); // Match dialog animation duration
        }
    };

    // LinearTable handles filtering and pagination internally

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

    // Define table columns for LinearTable
    const columns: LinearTableColumn<Department>[] = [
        {
            key: 'name',
            label: 'Department',
            render: (department: Department) => (
                <div className="flex items-center gap-2.5">
                    <div className="flex-shrink-0 w-5 h-5 rounded flex items-center justify-center bg-muted/50">
                        <Network className="h-3 w-3 text-muted-foreground" />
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
            render: (department: Department) => (
                <div>
                    {!department.workspace_id ? (
                        <span className="text-xs text-muted-foreground/60 italic">Account level</span>
                    ) : (
                        <div className="text-sm text-foreground/80 truncate">
                            {department.workspace_name || 'Unknown'}
                        </div>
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
            <div className="px-6 py-4 space-y-3">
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
                    <>
                        <LinearTable
                            data={departments}
                            columns={columns}
                            searchFields={['name', 'code', 'description']}
                            searchPlaceholder="Search departments..."
                            itemName="departments"
                            onRowClick={setSelectedDepartment}
                            selectedItem={selectedDepartment}
                            getItemId={(dept) => dept.id}
                            renderRowActions={(department) => (
                                <div className="flex items-center gap-1">
                                    {/* Primary Action: Manage Members - Always Visible */}
                                    {hasPermissions(PERMISSIONS.DEPARTMENT.READ) && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleManageMembers(department);
                                            }}
                                            className="h-7 px-2.5 text-xs font-medium text-green-600 hover:bg-green-50 hover:text-green-700 dark:text-green-400 dark:hover:bg-green-950/50 dark:hover:text-green-300"
                                            title="Manage Members"
                                        >
                                            <div className="relative mr-1.5">
                                                <Users className="h-3.5 w-3.5" />
                                                {department.member_count !== undefined && department.member_count > 0 && (
                                                    <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-green-600 text-[9px] font-bold text-white dark:bg-green-500">
                                                        {department.member_count}
                                                    </span>
                                                )}
                                            </div>
                                            Members
                                        </Button>
                                    )}

                                    {/* Primary Action: Assign HOD - Always Visible */}
                                    {hasPermissions(PERMISSIONS.DEPARTMENT.READ) && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleAssignHOD(department);
                                            }}
                                            className="h-7 px-2.5 text-xs font-medium text-blue-600 hover:bg-blue-50 hover:text-blue-700 dark:text-blue-400 dark:hover:bg-blue-950/50 dark:hover:text-blue-300"
                                            title="Assign HOD"
                                        >
                                            <UserCog className="h-3.5 w-3.5 mr-1.5" />
                                            HOD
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
                                        <DropdownMenuContent align="end" className="w-44">
                                            {hasPermissions(PERMISSIONS.DEPARTMENT.UPDATE) && (
                                                <DropdownMenuItem
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleEditDepartment(department);
                                                    }}
                                                    className="text-xs cursor-pointer"
                                                >
                                                    <Edit2 className="h-3 w-3 mr-2" />
                                                    Edit Details
                                                </DropdownMenuItem>
                                            )}
                                            {hasPermissions(PERMISSIONS.DEPARTMENT.DELETE) && (
                                                <>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setDepartmentToDelete(department);
                                                            setIsDeleteDialogOpen(true);
                                                        }}
                                                        className="text-xs cursor-pointer text-destructive focus:text-destructive"
                                                    >
                                                        <Trash2 className="h-3 w-3 mr-2" />
                                                        Delete Department
                                                    </DropdownMenuItem>
                                                </>
                                            )}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            )}
                        />
                    </>
                )}
            </div>

            {/* Delete Confirmation Dialog */}
            <Dialog open={isDeleteDialogOpen} onOpenChange={handleDeleteDialogClose}>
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
                            onClick={() => handleDeleteDialogClose(false)}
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
            <Dialog open={isCreateDialogOpen} onOpenChange={handleCreateDialogClose}>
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
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => handleCreateDialogClose(false)}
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
            <Dialog open={isEditDialogOpen} onOpenChange={handleEditDialogClose}>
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
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => handleEditDialogClose(false)}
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

            {/* Department Members Dialog */}
            <DepartmentMembersDialog
                department={departmentForMembers}
                isOpen={isMembersDialogOpen}
                onClose={() => {
                    setIsMembersDialogOpen(false);
                    setDepartmentForMembers(null);
                }}
            />

            {/* Assign HOD Dialog */}
            <AssignHODDialog
                department={departmentForHOD}
                isOpen={isHODDialogOpen}
                onClose={() => {
                    setIsHODDialogOpen(false);
                    setDepartmentForHOD(null);
                }}
            />
        </IQPanelView>
    );
};

// No permission protection on the view itself - READ is public to all authenticated users
// CREATE/UPDATE/DELETE permissions are checked for action buttons within the component
export const DepartmentsIQView = DepartmentsIQViewComponent;
