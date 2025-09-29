'use client';

import { useState, useEffect } from 'react';
import {
    IQPanelView,
    Header,
    Button,
    Card,
    Input,
    Label,
    Textarea,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    useIqPanel,
    getErrorMessage
} from '@synteraiq/design-system';
import {
    Building2,
    ArrowLeft,
    Edit2
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useFetchDepartments } from '@/src/features/auth/api/useFetchDepartments';
import { useFetchUsers } from '@/src/features/users/api/use-fetch-users';
import { useMutateCreateDepartment } from '@/src/features/auth/api/useMutateCreateDepartment';
import { useMutateUpdateDepartment } from '@/src/features/auth/api/useMutateUpdateDepartment';
import { toast } from 'sonner';
import { PERMISSIONS, type Department } from '@synteraiq/compliance-iq';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';

interface CreateDepartmentViewProps {
    accountSlug: string;
}

export const CreateDepartmentViewComponent = ({ accountSlug }: CreateDepartmentViewProps) => {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const { updateActiveView, viewProps } = useIqPanel();

    // Get departmentId from viewProps for edit mode
    const editDepartmentId = viewProps?.departmentId;
    const isEditMode = !!editDepartmentId;

    // Fetch departments for parent selection
    const { data: departmentsResponse } = useFetchDepartments();
    const departments = departmentsResponse?.data?.items || [];

    // Fetch users for manager selection
    const { data: usersResponse } = useFetchUsers();
    const users = usersResponse?.data || [];

    // Find department being edited
    const editDepartment = isEditMode
        ? departments.find(d => d.id === editDepartmentId)
        : null;

    // Form state
    const [name, setName] = useState('');
    const [code, setCode] = useState('');
    const [description, setDescription] = useState('');
    const [codeError, setCodeError] = useState<string>('');
    const [parentId, setParentId] = useState<string>('none');
    const [managerId, setManagerId] = useState<string>('none');
    const [isLoading, setIsLoading] = useState(false);

    // Initialize form with edit data
    useEffect(() => {
        if (editDepartment) {
            setName(editDepartment.name);
            setCode(editDepartment.code);
            setDescription(editDepartment.description || '');
            setParentId(editDepartment.parent_id || 'none');
            setManagerId(editDepartment.manager_id || 'none');
        }
    }, [editDepartment]);

    const mutateCreateDepartment = useMutateCreateDepartment();
    const mutateUpdateDepartment = useMutateUpdateDepartment();

    const handleGoBack = () => {
        updateActiveView('departments-list');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validation
        if (!name.trim()) {
            toast.error('Department name is required');
            return;
        }

        if (!code.trim()) {
            toast.error('Department code is required');
            return;
        }

        // Validate code format (letters, numbers, hyphens, underscores; no spaces)
        const codeValue = code.trim().toUpperCase();
        const isValid = /^[A-Z0-9_-]+$/.test(codeValue);
        if (!isValid) {
            setCodeError('Only letters, numbers, hyphens, and underscores are allowed. No spaces.');
            toast.error('Invalid department code');
            return;
        }

        setIsLoading(true);
        try {
            const departmentData = {
                name: name.trim(),
                code: codeValue,
                description: description.trim(),
                parent_id: parentId === 'none' ? null : (parentId || null),
                manager_id: managerId === 'none' ? null : (managerId || null)
            };

            if (isEditMode && editDepartmentId) {
                await mutateUpdateDepartment.mutateAsync({
                    departmentId: editDepartmentId,
                    data: departmentData
                });
                toast.success('Department updated successfully');
                updateActiveView('departments-list');
            } else {
                await mutateCreateDepartment.mutateAsync(departmentData);
                toast.success('Department created successfully');
                updateActiveView('departments-list');
            }
        } catch (error) {
            console.error('Failed to submit:', error);
            const errorMessage = getErrorMessage(error, isEditMode ? 'Failed to update department' : 'Failed to create department');
            toast.error(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <IQPanelView
            inputPlaceholder="Ask about department structure, hierarchy..."
        >
            <Header
                backButton
                onBack={handleGoBack}
                title={isEditMode ? "Edit Department" : "Create Department"}
                description={isEditMode
                    ? `Update department information for ${editDepartment?.name || 'department'}`
                    : `Create a new department for ${accountSlug}`}
                icon={isEditMode
                    ? <Edit2 className="h-4 w-4 text-blue-600" />
                    : <Building2 className="h-4 w-4 text-blue-600" />}
            />

            <div className="px-4 py-1 max-w-2xl mx-auto">
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Basic Information */}
                    <Card className="p-4">
                        <h3 className="text-sm font-semibold mb-3">Department Information</h3>
                        <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <Label htmlFor="name" className="text-xs">
                                        Department Name <span className="text-destructive">*</span>
                                    </Label>
                                    <Input
                                        id="name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Enter department name"
                                        disabled={isLoading}
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="code" className="text-xs">
                                        Department Code <span className="text-destructive">*</span>
                                    </Label>
                                    <Input
                                        id="code"
                                        value={code}
                                        onChange={(e) => {
                                            // Sanitize input: uppercase and replace spaces
                                            const raw = e.target.value;
                                            const sanitized = raw.toUpperCase().replace(/\s+/g, '_');
                                            setCode(sanitized);
                                            // Live validate
                                            if (sanitized && !/^[A-Z0-9_-]+$/.test(sanitized)) {
                                                setCodeError('Only letters, numbers, hyphens, and underscores are allowed. No spaces.');
                                            } else {
                                                setCodeError('');
                                            }
                                        }}
                                        placeholder="Enter department code"
                                        disabled={isLoading}
                                        className="mt-1"
                                        style={{ textTransform: 'uppercase' }}
                                    />
                                    {codeError && (
                                        <p className="text-xs text-destructive mt-1">{codeError}</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="description" className="text-xs">
                                    Description
                                </Label>
                                <Textarea
                                    id="description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Brief description of this department's responsibilities"
                                    disabled={isLoading}
                                    className="mt-1 min-h-[60px]"
                                />
                            </div>
                        </div>
                    </Card>

                    {/* Organizational Structure */}
                    <Card className="p-4">
                        <h3 className="text-sm font-semibold mb-3">Organizational Structure</h3>
                        <div className="space-y-3">
                            <div>
                                <Label htmlFor="parent" className="text-xs">
                                    Parent Department
                                </Label>
                                <Select
                                    value={parentId}
                                    onValueChange={setParentId}
                                    disabled={isLoading}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="Select parent department (optional)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">No parent (Top-level department)</SelectItem>
                                        {departments
                                            .filter(d => d.id !== editDepartmentId) // Don't allow self as parent
                                            .map(dept => (
                                                <SelectItem key={dept.id} value={dept.id}>
                                                    {dept.full_path || dept.name}
                                                </SelectItem>
                                            ))}
                                    </SelectContent>
                                </Select>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Leave empty for top-level departments
                                </p>
                            </div>

                            <div>
                                <Label htmlFor="manager" className="text-xs">
                                    Department Manager
                                </Label>
                                <Select
                                    value={managerId}
                                    onValueChange={setManagerId}
                                    disabled={isLoading}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="Select department manager (optional)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">No manager assigned</SelectItem>
                                        {users.map(user => (
                                            <SelectItem key={user.id} value={user.id}>
                                                {user.full_name || `${user.first_name} ${user.last_name}`}
                                                <span className="text-xs text-muted-foreground ml-2">
                                                    ({user.email})
                                                </span>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <p className="text-xs text-muted-foreground mt-1">
                                    The user who will manage this department
                                </p>
                            </div>
                        </div>
                    </Card>

                    {/* Actions */}
                    <div className="flex items-center gap-2 justify-end">
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={handleGoBack}
                            disabled={isLoading}
                        >
                            <ArrowLeft className="h-3 w-3 mr-1" />
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            size="sm"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <div className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                                    {isEditMode ? 'Updating...' : 'Creating...'}
                                </>
                            ) : (
                                <>{isEditMode ? 'Update Department' : 'Create Department'}</>
                            )}
                        </Button>
                    </div>
                </form>

                {/* Info Card */}
                <Card className="p-4 mt-4 bg-muted/30">
                    <h3 className="text-xs font-semibold mb-2 text-muted-foreground">
                        {isEditMode ? "Update Information" : "What happens next?"}
                    </h3>
                    <ul className="space-y-1 text-xs text-muted-foreground">
                        {isEditMode ? (
                            <>
                                <li>• Department information will be updated immediately</li>
                                <li>• Users in this department will see the changes</li>
                                <li>• Subdepartments will maintain their hierarchy</li>
                            </>
                        ) : (
                            <>
                                <li>• The department will be created with the specified structure</li>
                                <li>• You can assign users to this department immediately</li>
                                <li>• Create subdepartments to build your organizational hierarchy</li>
                            </>
                        )}
                    </ul>
                </Card>

                {/* Hierarchy Preview */}
                {parentId && (
                    <Card className="p-4 mt-4 bg-blue-50 border-blue-200">
                        <div className="flex items-start gap-2">
                            <Building2 className="h-4 w-4 text-blue-600 mt-0.5" />
                            <div>
                                <p className="text-xs font-medium text-blue-900">Department Hierarchy</p>
                                <p className="text-xs text-blue-700 mt-1">
                                    {departments.find(d => d.id === parentId)?.full_path ||
                                        departments.find(d => d.id === parentId)?.name}
                                    {' → '}
                                    {name || 'New Department'}
                                </p>
                            </div>
                        </div>
                    </Card>
                )}
            </div>
        </IQPanelView>
    );
};

export const CreateDepartmentView = exportWithPermissions(CreateDepartmentViewComponent, [PERMISSIONS.DEPARTMENT.CREATE, PERMISSIONS.DEPARTMENT.UPDATE]);
