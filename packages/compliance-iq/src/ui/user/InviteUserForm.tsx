import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Card, Description, Input, Label } from "@synteraiq/design-system";
import { Building, Mail, Send, User, Shield, Lock, Hash, RefreshCw, Info } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { useState } from "react";
import React from "react";
import type { Department, Workspace } from "../../client/types";
import { WorkspaceSelector } from "../workspaces/WorkspaceSelector";
import type { WorkspaceFormData } from "../workspaces/WorkspaceForm";
import { MultiSelector } from "@synteraiq/design-system";
import { RoleForm, type RoleFormData } from "../roles/RoleForm";
import { Textarea } from "@synteraiq/design-system";

// Simple inline department creation form
interface DepartmentCreateFormData {
    name: string;
    code: string;
    description?: string;
    parent_id?: string | null;
    manager_id?: string | null;
}

interface DepartmentCreateFormProps {
    onSubmit: (data: DepartmentCreateFormData) => void | Promise<void>;
    onCancel: () => void;
    isLoading?: boolean;
    departments: Department[];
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

// Zod schema for invite user form validation
export const inviteUserFormSchema = z.object({
    email: z
        .email()
        .min(1, "Email is required"),
    first_name: z
        .string()
        .min(1, "First name is required")
        .min(2, "First name must be at least 2 characters"),
    last_name: z
        .string()
        .min(1, "Last name is required"),
    roles: z
        .array(z.string())
        .min(1, "At least one role must be selected"),
    workspace_ids: z
        .array(z.string())
        .optional(),
    department_ids: z
        .array(z.string())
        .optional(),
    default_workspace_id: z
        .string()
        .optional(),
    password: z
        .string()
        .optional()
});

// Zod schema for add user form validation (with password)
export const addUserFormSchema = z.object({
    email: z
        .string()
        .min(1, "Email or User ID is required"),
    first_name: z
        .string()
        .min(1, "First name is required")
        .min(2, "First name must be at least 2 characters"),
    last_name: z
        .string()
        .min(1, "Last name is required"),
    roles: z
        .array(z.string())
        .min(1, "At least one role must be selected"),
    workspace_ids: z
        .array(z.string())
        .optional(),
    department_ids: z
        .array(z.string())
        .optional(),
    default_workspace_id: z
        .string()
        .optional(),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
               "Password must contain uppercase, lowercase, number, and special character")
});

// Schema for edit mode (email is readonly)
export const editUserFormSchema = z.object({
    email: z.string(), // No validation needed since it's readonly
    first_name: z
        .string()
        .min(1, "First name is required")
        .min(2, "First name must be at least 2 characters"),
    last_name: z
        .string()
        .min(1, "Last name is required"),
    roles: z
        .array(z.string())
        .min(1, "At least one role must be selected"),
    workspace_ids: z
        .array(z.string())
        .optional(),
    department_ids: z
        .array(z.string())
        .optional(),
    default_workspace_id: z
        .string()
        .optional()
});

// Export the inferred type from the schema
export type InviteUserFormData = z.infer<typeof inviteUserFormSchema>;

interface InviteUserFormProps {
    roles: string[];
    workspaces: Workspace[];
    departments: Department[];
    onSubmit: (formData: InviteUserFormData) => void;
    onCreateWorkspace?: (data: WorkspaceFormData) => Promise<Workspace | void>;
    onCreateRole?: (data: RoleFormData) => Promise<void>;
    onCreateDepartment?: (data: DepartmentCreateFormData) => Promise<void>;
    isLoading: boolean;
    isCreatingWorkspace?: boolean;
    isCreatingRole?: boolean;
    isCreatingDepartment?: boolean;
    backButton?: React.ReactNode;
    initialData?: InviteUserFormData;
    isEditMode?: boolean;
    isAddMode?: boolean; // New prop to distinguish between invite and add modes
}

export const InviteUserForm = ({
    roles,
    workspaces,
    departments,
    onSubmit,
    onCreateWorkspace,
    onCreateRole,
    onCreateDepartment,
    isLoading,
    isCreatingWorkspace = false,
    isCreatingRole = false,
    isCreatingDepartment = false,
    backButton,
    initialData,
    isEditMode,
    isAddMode = false
}: InviteUserFormProps) => {
    const [showRoleForm, setShowRoleForm] = useState(false);
    const [showDepartmentForm, setShowDepartmentForm] = useState(false);
    // Add mode: track whether admin is entering an email or an employee/user ID
    const [identifierType, setIdentifierType] = useState<'email' | 'userid'>('email');
    // Add mode: track whether admin wants to set a password or auto-generate
    const [setPassword, setSetPassword] = useState(true);

    const {
        control,
        register,
        handleSubmit,
        formState: { errors, isValid, isDirty },
        reset,
        setValue,
        watch
    } = useForm<InviteUserFormData>({
        resolver: zodResolver(
            isEditMode ? editUserFormSchema : 
            isAddMode ? addUserFormSchema : 
            inviteUserFormSchema
        ),
        mode: "onChange",
        defaultValues: {
            email: initialData?.email || "",
            first_name: initialData?.first_name || "",
            last_name: initialData?.last_name || "",
            roles: initialData?.roles || [],
            workspace_ids: initialData?.workspace_ids || [],
            department_ids: initialData?.department_ids || [],
            default_workspace_id: initialData?.default_workspace_id
        }
    });

    // Reset form when initialData changes (for edit mode)
    React.useEffect(() => {
        if (initialData) {
            reset({
                email: initialData.email || "",
                first_name: initialData.first_name || "",
                last_name: initialData.last_name || "",
                roles: initialData.roles || [],
                workspace_ids: initialData.workspace_ids || [],
                department_ids: initialData.department_ids || [],
                default_workspace_id: initialData.default_workspace_id
            });
        }
    }, [initialData, reset]);

    const onSubmitForm = (data: InviteUserFormData) => {
        onSubmit(data);
        // Only reset the user data, keeping other selections
        setValue('email', '');
        setValue('first_name', '');
        setValue('last_name', '');
    };

    async function handleCreateWorkspace(data: WorkspaceFormData): Promise<void> {
        if (!onCreateWorkspace) return;
        await onCreateWorkspace(data);
    }

    return (
        <Card className="p-6">
            <h3 className="text-sm font-semibold mb-4">
                {isEditMode ? "Edit User" : isAddMode ? "Add User" : "Invite User"}
            </h3>
            <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
                {/* Identifier Field */}
                <div>
                    {isAddMode ? (
                        <>
                            {/* Toggle: Email vs User ID */}
                            <Label className="text-xs flex items-center mb-2">
                                Identifier *
                            </Label>
                            <div className="flex gap-2 mb-2">
                                <button
                                    type="button"
                                    onClick={() => { setIdentifierType('email'); setValue('email', ''); }}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium border transition-colors ${
                                        identifierType === 'email'
                                            ? 'bg-primary text-primary-foreground border-primary'
                                            : 'bg-background text-muted-foreground border-border hover:border-primary/50'
                                    }`}
                                >
                                    <Mail className="h-3 w-3" />
                                    Email Address
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { setIdentifierType('userid'); setValue('email', ''); }}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium border transition-colors ${
                                        identifierType === 'userid'
                                            ? 'bg-primary text-primary-foreground border-primary'
                                            : 'bg-background text-muted-foreground border-border hover:border-primary/50'
                                    }`}
                                >
                                    <Hash className="h-3 w-3" />
                                    Employee / User ID
                                </button>
                            </div>

                            {/* Input based on type */}
                            <div className="relative">
                                <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
                                    {identifierType === 'email'
                                        ? <Mail className="h-3.5 w-3.5" />
                                        : <Hash className="h-3.5 w-3.5" />
                                    }
                                </div>
                                <Input
                                    id="email"
                                    type="text"
                                    {...register("email")}
                                    placeholder={identifierType === 'email' ? "emp001@gmrgroup.in" : "EMP12345 or SAMAccountName"}
                                    className={`h-9 pl-8 ${errors.email ? "border-destructive" : ""}`}
                                />
                            </div>

                            {/* Contextual hint */}
                            {identifierType === 'userid' ? (
                                <div className="mt-1.5 flex items-start gap-1.5 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5">
                                    <RefreshCw className="h-3 w-3 text-amber-600 mt-0.5 shrink-0" />
                                    <p className="text-xs text-amber-800">
                                        The employee ID will be resolved to an email address via the corporate directory (LDAP) when the user is created.
                                    </p>
                                </div>
                            ) : (
                                <Description className="mt-1 text-muted-foreground">
                                    The user will receive an email to set up their account.
                                </Description>
                            )}
                        </>
                    ) : (
                        <>
                            <Label htmlFor="email" className="text-xs flex items-center mb-1.5">
                                <Mail className="h-3 w-3 mr-1" />
                                Email Address{isEditMode ? "" : " *"}
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                {...register("email")}
                                placeholder="user@example.com"
                                className={`h-9 ${errors.email ? "border-destructive" : ""} ${isEditMode ? "bg-muted cursor-not-allowed" : ""}`}
                                readOnly={isEditMode}
                                disabled={isEditMode}
                            />
                        </>
                    )}
                    {errors.email && (
                        <Description error>{errors.email.message}</Description>
                    )}
                </div>

                {/* Name Fields */}
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <Label htmlFor="first_name" className="text-xs flex items-center mb-1.5">
                            <User className="h-3 w-3 mr-1" />
                            First Name *
                        </Label>
                        <Input
                            id="first_name"
                            type="text"
                            {...register("first_name")}
                            placeholder="Enter first name"
                            className={`h-9 ${errors.first_name ? "border-destructive" : ""}`}
                        />
                        {errors.first_name && (
                            <Description error>{errors.first_name.message}</Description>
                        )}
                    </div>
                    <div>
                        <Label htmlFor="last_name" className="text-xs mb-1.5">
                            Last Name *
                        </Label>
                        <Input
                            id="last_name"
                            type="text"
                            {...register("last_name")}
                            placeholder="Enter last name"
                            className={`h-9 ${errors.last_name ? "border-destructive" : ""}`}
                        />
                        {errors.last_name && (
                            <Description error>{errors.last_name.message}</Description>
                        )}
                    </div>
                </div>

                {/* Password Field - Only for Add Mode */}
                {isAddMode && (
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <Label htmlFor="password" className="text-xs flex items-center">
                                <Lock className="h-3 w-3 mr-1" />
                                Password {setPassword ? "*" : ""}
                            </Label>
                            <button
                                type="button"
                                onClick={() => {
                                    setSetPassword(!setPassword);
                                    if (setPassword) setValue('password', undefined as any);
                                }}
                                className="text-xs text-primary hover:underline flex items-center gap-1"
                            >
                                <RefreshCw className="h-3 w-3" />
                                {setPassword ? "Auto-generate instead" : "Set password manually"}
                            </button>
                        </div>
                        {setPassword ? (
                            <>
                                <Input
                                    id="password"
                                    type="password"
                                    {...register("password")}
                                    placeholder="Min 8 chars, upper, lower, number & special"
                                    className={`h-9 ${errors.password ? "border-destructive" : ""}`}
                                />
                                {errors.password && (
                                    <Description error>{errors.password.message}</Description>
                                )}
                            </>
                        ) : (
                            <div className="flex items-center gap-1.5 bg-blue-50 border border-blue-200 rounded px-2.5 py-2">
                                <Info className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                                <p className="text-xs text-blue-800">
                                    A secure temporary password will be auto-generated. The user should change it on first login.
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* Roles Field */}
                <div>
                    <Controller
                        name="roles"
                        control={control}
                        render={({ field }) => (
                            <>
                                <MultiSelector
                                    options={roles.map(role => ({ value: role, label: role }))}
                                    value={field.value}
                                    onChange={field.onChange}
                                    label="Roles *"
                                    placeholder="Select roles"
                                    icon={<Shield className="h-3 w-3 mr-1" />}
                                    required
                                    allowCreate={!!onCreateRole}
                                    onCreateClick={() => setShowRoleForm(true)}
                                    createLabel="Create New Role"
                                    isCreating={isCreatingRole}
                                    createForm={
                                        showRoleForm ? (
                                            <RoleForm
                                                onSubmit={async (data) => {
                                                    if (onCreateRole) {
                                                        await onCreateRole(data);
                                                        setShowRoleForm(false);
                                                    }
                                                }}
                                                isLoading={isCreatingRole}
                                                backButton={
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => setShowRoleForm(false)}
                                                        disabled={isCreatingRole}
                                                    >
                                                        Cancel
                                                    </Button>
                                                }
                                            />
                                        ) : null
                                    }
                                />
                                {errors.roles && (
                                    <Description error>{errors.roles.message}</Description>
                                )}
                            </>
                        )}
                    />
                </div>

                {/* Departments Field */}
                <div>
                    <Controller
                        name="department_ids"
                        control={control}
                        render={({ field }) => (
                            <>
                                <MultiSelector
                                    options={departments.map(department => ({
                                        value: department.id,
                                        label: department.name
                                    }))}
                                    value={field.value ?? []}
                                    onChange={field.onChange}
                                    label="Departments (Optional)"
                                    placeholder="Select departments (optional)"
                                    icon={<Building className="h-3 w-3 mr-1" />}
                                    allowCreate={!!onCreateDepartment}
                                    onCreateClick={() => setShowDepartmentForm(true)}
                                    createLabel="Create New Department"
                                    isCreating={isCreatingDepartment}
                                    createForm={
                                        showDepartmentForm ? (
                                            <DepartmentCreateForm
                                                onSubmit={async (data) => {
                                                    if (onCreateDepartment) {
                                                        await onCreateDepartment(data);
                                                        setShowDepartmentForm(false);
                                                    }
                                                }}
                                                onCancel={() => setShowDepartmentForm(false)}
                                                isLoading={isCreatingDepartment}
                                                departments={departments}
                                            />
                                        ) : null
                                    }
                                />
                                {errors.department_ids && (
                                    <Description error>{errors.department_ids.message}</Description>
                                )}
                            </>
                        )}
                    />
                </div>

                {/* Workspace Field */}
                <div>
                    <Controller
                        name="workspace_ids"
                        control={control}
                        render={({ field }) => (
                            <>
                                <WorkspaceSelector
                                    multiple
                                    workspaces={workspaces}
                                    value={field.value || []}
                                    onChange={field.onChange}
                                    onCreateWorkspace={handleCreateWorkspace}
                                    allowCreate={!!onCreateWorkspace}
                                    isCreating={isCreatingWorkspace}
                                />
                                {errors.workspace_ids && (
                                    <Description error>{errors.workspace_ids.message}</Description>
                                )}
                            </>
                        )}
                    />
                </div>

                {/* Default Workspace (optional, constrained to selected workspace_ids) */}
                <div>
                    <Label htmlFor="default_workspace_id" className="text-xs mb-1.5">
                        Default Workspace (Optional)
                    </Label>
                    <select
                        id="default_workspace_id"
                        className={`h-9 w-full border rounded px-2 text-sm ${errors.default_workspace_id ? "border-destructive" : ""}`}
                        {...register("default_workspace_id")}
                    >
                        <option value="">None</option>
                        {(watch("workspace_ids") || []).map((wid) => {
                            const ws = workspaces.find(w => w.id === wid);
                            return (
                                <option key={wid} value={wid}>
                                    {ws ? ws.name : wid}
                                </option>
                            );
                        })}
                    </select>
                    {errors.default_workspace_id && (
                        <Description error>{errors.default_workspace_id.message}</Description>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    {backButton}
                    <Button
                        type="submit"
                        size="sm"
                        variant="default"
                        className="text-xs"
                        disabled={isLoading}
                    >
                        <Send className="h-3 w-3 mr-1" />
                        {isLoading ? 
                            (isEditMode ? "Saving..." : isAddMode ? "Creating..." : "Sending...") : 
                            isEditMode ? "Save Changes" : isAddMode ? "Create User" : "Send Invitation"
                        }
                    </Button>
                </div>

            </form>
        </Card>
    );
};