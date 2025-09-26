'use client';

import { useState } from 'react';
import React from 'react';
import { useRouter } from 'next/navigation';
import {
    Button,
    Card,
    Header,
    IQPanelView,
    useIqPanel,
    Input,
    Label,
    Selector,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@synteraiq/design-system';
import {
    UserPlus,
    User,
    Mail,
    Lock,
    Building,
    Shield
} from 'lucide-react';
import { toast } from 'sonner';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useFetchRoles } from '@/src/features/auth/api/useFetchRoles';
import { useFetchDepartments } from '@/src/features/auth/api/useFetchDepartments';
import { useFetchWorkspaces } from '@/src/features/compliance/api/use-fetch-workspaces';
import { useMutateCreateUser, CreateUserData } from '@/src/features/users/api/use-mutate-create-user';
import { WorkspaceSelector } from '@synteraiq/compliance-iq/src/ui/workspaces/WorkspaceSelector';
import { MultiSelector } from '@synteraiq/design-system';
import { useMutateCreateWorkspace } from '@/src/features/compliance/api/use-mutate-create-workspace';
import { WorkspaceFormData, Workspace } from '@synteraiq/compliance-iq';
import { useMutateCreateRole } from '@/src/features/auth/api/useMutateCreateRole';
import { useMutateCreateDepartment } from '@/src/features/auth/api/useMutateCreateDepartment';
import { RoleForm, type RoleFormData } from '@synteraiq/compliance-iq/src/ui/roles/RoleForm';
import { useFetchPermissions } from '@/src/features/auth/api/use-fetch-permissions';
import { Textarea } from "@synteraiq/design-system";

// Simple inline department creation form
interface DepartmentFormData {
    name: string;
    code: string;
    description?: string;
    parent_id?: string | null;
    manager_id?: string | null;
}

interface DepartmentCreateFormProps {
    onSubmit: (data: DepartmentFormData) => void | Promise<void>;
    onCancel: () => void;
    isLoading?: boolean;
    departments: any[];
}

const DepartmentCreateForm = ({ onSubmit, onCancel, isLoading = false }: DepartmentCreateFormProps) => {
    const [name, setName] = useState('');
    const [code, setCode] = useState('');
    const [description, setDescription] = useState('');

    // Auto-generate code from name
    React.useEffect(() => {
        if (name) {
            const generatedCode = name.toUpperCase().replace(/[^A-Z0-9\s-]/g, '').replace(/\s+/g, '_');
            setCode(generatedCode);
        }
    }, [name]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !code.trim()) return;

        await onSubmit({
            name: name.trim(),
            code: code.trim(),
            description: description.trim() || undefined,
            parent_id: null,
            manager_id: null
        });

        // Reset form
        setName('');
        setCode('');
        setDescription('');
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 p-4">
            <div>
                <Label htmlFor="dept-name" className="text-xs">
                    Department Name *
                </Label>
                <Input
                    id="dept-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter department name"
                    className="h-9 mt-1"
                    disabled={isLoading}
                    required
                />
            </div>

            <div>
                <Label htmlFor="dept-code" className="text-xs">
                    Department Code *
                </Label>
                <Input
                    id="dept-code"
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Enter department code"
                    className="h-9 mt-1"
                    disabled={isLoading}
                    required
                />
            </div>

            <div>
                <Label htmlFor="dept-description" className="text-xs">
                    Description
                </Label>
                <Textarea
                    id="dept-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief description..."
                    className="min-h-[60px] mt-1"
                    disabled={isLoading}
                />
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t">
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={onCancel}
                    disabled={isLoading}
                >
                    Cancel
                </Button>
                <Button
                    type="submit"
                    size="sm"
                    disabled={isLoading || !name.trim() || !code.trim()}
                >
                    {isLoading ? "Creating..." : "Create Department"}
                </Button>
            </div>
        </form>
    );
};

interface AddUserFormData {
    email: string;
    password: string;
    confirmPassword: string;
    first_name: string;
    last_name: string;
    roles: string[];
    department_ids: string[];
    workspace_ids: string[];
}

interface AddUserViewProps {
    accountSlug: string;
}

export const AddUserView = ({ accountSlug }: AddUserViewProps) => {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const { updateActiveView } = useIqPanel();
    const { SidebarButton } = useIqPanel();

    const [isLoading, setIsLoading] = useState(false);
    const [isCreatingWorkspace, setIsCreatingWorkspace] = useState(false);
    const [showRoleForm, setShowRoleForm] = useState(false);
    const [showDepartmentForm, setShowDepartmentForm] = useState(false);
    const [formData, setFormData] = useState<AddUserFormData>({
        email: '',
        password: '',
        confirmPassword: '',
        first_name: '',
        last_name: '',
        roles: [],
        department_ids: [],
        workspace_ids: []
    });

    // Fetch roles, departments, and workspaces
    const { data: rolesResponse } = useFetchRoles();
    const { data: departmentsResponse } = useFetchDepartments();
    const { data: workspacesResponse } = useFetchWorkspaces();
    const { data: permissionsResponse, isLoading: isLoadingPermissions, error: permissionsError } = useFetchPermissions();

    const roles = rolesResponse?.data || [];
    const departments = departmentsResponse?.data?.items || [];
    const workspaces = workspacesResponse?.data || [];
    const createUserMutation = useMutateCreateUser();
    const createWorkspaceMutation = useMutateCreateWorkspace();
    const createRoleMutation = useMutateCreateRole();
    const createDepartmentMutation = useMutateCreateDepartment();

    const handleGoBack = () => {
        updateActiveView('users-list');
    };

    const handleInputChange = (field: keyof AddUserFormData, value: string | string[]) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const validateForm = (): boolean => {
        if (!formData.email || !formData.password || !formData.first_name ||
            !formData.last_name || formData.roles.length === 0) {
            toast.error('Please fill in all required fields');
            return false;
        }

        if (formData.password !== formData.confirmPassword) {
            toast.error('Passwords do not match');
            return false;
        }

        if (formData.password.length < 8) {
            toast.error('Password must be at least 8 characters long');
            return false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            toast.error('Please enter a valid email address');
            return false;
        }

        return true;
    };

    const handleSubmit = async () => {
        if (!validateForm()) return;

        setIsLoading(true);
        try {
            const userData: CreateUserData = {
                email: formData.email,
                password: formData.password,
                first_name: formData.first_name,
                last_name: formData.last_name,
                roles: formData.roles,
                metadata: {
                    department_ids: formData.department_ids.length > 0 ? formData.department_ids : undefined
                },
                workspace_ids: formData.workspace_ids.length > 0 ? formData.workspace_ids : undefined
            };

            await createUserMutation.mutateAsync(userData);

            // Clear form and show success
            setFormData({
                email: '',
                password: '',
                confirmPassword: '',
                first_name: '',
                last_name: '',
                roles: [],
                department_ids: [],
                workspace_ids: []
            });

            updateActiveView('users-list');
        } catch (error) {
            // Error handling is done in the mutation hook
            console.error('Failed to create user:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateWorkspace = async (data: WorkspaceFormData): Promise<void> => {
        try {
            setIsCreatingWorkspace(true);
            await createWorkspaceMutation.mutateAsync({ data: { ...data, is_default: false } });

            // Show success message
            toast.success('Workspace created successfully');
        } catch (error: any) {
            console.error('Failed to create workspace:', error);
            toast.error('Failed to create workspace', {
                description: 'Try a different workspace slug'
            });
        } finally {
            setIsCreatingWorkspace(false);
        }
    };

    const handleCreateRole = async (data: RoleFormData) => {
        try {
            await createRoleMutation.mutateAsync(data);
            setShowRoleForm(false);
        } catch (error: any) {
            console.error('Failed to create role:', error);
        }
    };

    const handleCreateDepartment = async (data: DepartmentFormData) => {
        try {
            await createDepartmentMutation.mutateAsync(data);
            setShowDepartmentForm(false);
        } catch (error: any) {
            console.error('Failed to create department:', error);
        }
    };

    return (
        <IQPanelView
            inputPlaceholder="Ask about user creation, roles, permissions..."
        >
            <Header
                backButton
                onBack={handleGoBack}
                title="Add New User"
                description={`Create a new user account for ${accountSlug}`}
                icon={<UserPlus className="h-4 w-4 text-blue-600" />}
                rightElements={<SidebarButton />}
            />

            <div className="px-4 py-1 max-w-2xl mx-auto">
                <Card className="p-6">
                    <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-6">
                        {/* Personal Information Section */}
                        <div>
                            <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center">
                                <User className="h-4 w-4 mr-2 text-muted-foreground" />
                                Personal Information
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="first_name" className="text-xs">
                                        First Name *
                                    </Label>
                                    <Input
                                        id="first_name"
                                        type="text"
                                        placeholder="Enter first name"
                                        value={formData.first_name}
                                        onChange={(e) => handleInputChange('first_name', e.target.value)}
                                        className="h-9"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="last_name" className="text-xs">
                                        Last Name *
                                    </Label>
                                    <Input
                                        id="last_name"
                                        type="text"
                                        placeholder="Enter last name"
                                        value={formData.last_name}
                                        onChange={(e) => handleInputChange('last_name', e.target.value)}
                                        className="h-9"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Account Information Section */}
                        <div>
                            <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center">
                                <Mail className="h-4 w-4 mr-2 text-muted-foreground" />
                                Account Information
                            </h3>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="email" className="text-xs">
                                        Email Address *
                                    </Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="john.doe@example.com"
                                        value={formData.email}
                                        onChange={(e) => handleInputChange('email', e.target.value)}
                                        className="h-9"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Security Section */}
                        <div>
                            <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center">
                                <Lock className="h-4 w-4 mr-2 text-muted-foreground" />
                                Security
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="password" className="text-xs">
                                        Password *
                                    </Label>
                                    <Input
                                        id="password"
                                        type="password"
                                        placeholder="••••••••"
                                        value={formData.password}
                                        onChange={(e) => handleInputChange('password', e.target.value)}
                                        className="h-9"
                                        required
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Minimum 8 characters
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="confirmPassword" className="text-xs">
                                        Confirm Password *
                                    </Label>
                                    <Input
                                        id="confirmPassword"
                                        type="password"
                                        placeholder="••••••••"
                                        value={formData.confirmPassword}
                                        onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                                        className="h-9"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Organization Section */}
                        <div>
                            <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center">
                                <Building className="h-4 w-4 mr-2 text-muted-foreground" />
                                Organization
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <MultiSelector
                                        options={roles.map((role: any) => ({
                                            value: role.name,
                                            label: role.display_name || role.name
                                        }))}
                                        value={formData.roles}
                                        onChange={(value) => handleInputChange('roles', value)}
                                        label="Roles"
                                        placeholder="Select roles"
                                        icon={<Shield className="h-3 w-3 mr-1" />}
                                        required
                                        allowCreate={true}
                                        onCreateClick={() => setShowRoleForm(true)}
                                        createLabel="Create New Role"
                                        isCreating={createRoleMutation.isPending}
                                        createForm={
                                            showRoleForm ? (
                                                <RoleForm
                                                    onSubmit={handleCreateRole}
                                                    isLoading={createRoleMutation.isPending}
                                                    dynamicPermissions={permissionsResponse?.data?.permissions}
                                                    isLoadingPermissions={isLoadingPermissions}
                                                    permissionsError={permissionsError?.message}
                                                    backButton={
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => setShowRoleForm(false)}
                                                            disabled={createRoleMutation.isPending}
                                                        >
                                                            Cancel
                                                        </Button>
                                                    }
                                                />
                                            ) : null
                                        }
                                    />
                                </div>
                                <div className="space-y-2">
                                    <MultiSelector
                                        options={departments?.map((dept: any) => ({
                                            value: dept.id,
                                            label: dept.name
                                        })) || []}
                                        value={formData.department_ids}
                                        onChange={(value) => handleInputChange('department_ids', value)}
                                        label="Departments"
                                        placeholder="Select departments"
                                        icon={<Building className="h-3 w-3 mr-1" />}
                                        required
                                        allowCreate={true}
                                        onCreateClick={() => setShowDepartmentForm(true)}
                                        createLabel="Create New Department"
                                        isCreating={createDepartmentMutation.isPending}
                                        createForm={
                                            showDepartmentForm ? (
                                                <DepartmentCreateForm
                                                    onSubmit={handleCreateDepartment}
                                                    onCancel={() => setShowDepartmentForm(false)}
                                                    isLoading={createDepartmentMutation.isPending}
                                                    departments={departments || []}
                                                />
                                            ) : null
                                        }
                                    />
                                </div>
                            </div>
                            <div className="space-y-2 mt-4">
                                <Label htmlFor="workspaces" className="text-xs">
                                    Workspaces
                                </Label>
                                <WorkspaceSelector
                                    multiple
                                    value={formData.workspace_ids}
                                    onChange={(ids: string[]) => handleInputChange('workspace_ids', ids)}
                                    workspaces={workspaces || []}
                                    allowCreate={true}
                                    onCreateWorkspace={handleCreateWorkspace}
                                    isCreating={isCreatingWorkspace}
                                />
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-end space-x-3 pt-4 border-t">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleGoBack}
                                disabled={isLoading}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="default"
                                size="sm"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <>
                                        <span className="animate-spin mr-2">⏳</span>
                                        Creating...
                                    </>
                                ) : (
                                    <>
                                        <UserPlus className="h-3 w-3 mr-2" />
                                        Create User
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>
        </IQPanelView>
    );
};

export default AddUserView;