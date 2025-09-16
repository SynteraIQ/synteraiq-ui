import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Card, Checkbox, Description, Input, Label, Textarea } from "@synteraiq/design-system";
import { Shield } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

// Zod schema for role form validation
export const roleFormSchema = z.object({
    name: z
        .string()
        .min(1, "Role name is required")
        .min(2, "Role name must be at least 2 characters"),
    description: z
        .string()
        .optional(),
    permissions: z
        .array(z.string())
        .min(1, "At least one permission must be selected"),
    is_active: z
        .boolean(),
    is_system_role: z
        .boolean()
});

// Export the inferred type from the schema
export type RoleFormData = z.infer<typeof roleFormSchema>;

// Permission groups for easier management
export const PERMISSION_GROUPS = {
    'Account Management': [
        { id: 'account.create', label: 'Create accounts' },
        { id: 'account.read', label: 'View accounts' },
        { id: 'account.update', label: 'Update accounts' },
        { id: 'account.delete', label: 'Delete accounts' },
        { id: 'account.admin', label: 'Full account admin' }
    ],
    'User Management': [
        { id: 'user.create', label: 'Create users' },
        { id: 'user.read', label: 'View users' },
        { id: 'user.update', label: 'Update users' },
        { id: 'user.delete', label: 'Delete users' },
        { id: 'user.admin', label: 'Full user admin' }
    ],
    'Workspace': [
        { id: 'workspace.create', label: 'Create workspaces' },
        { id: 'workspace.read', label: 'View workspaces' },
        { id: 'workspace.update', label: 'Update workspaces' },
        { id: 'workspace.delete', label: 'Delete workspaces' },
        { id: 'workspace.admin', label: 'Full workspace admin' }
    ],
    'Finance & CapEx': [
        { id: 'capex.create', label: 'Create CapEx' },
        { id: 'capex.read', label: 'View CapEx' },
        { id: 'capex.update', label: 'Update CapEx' },
        { id: 'capex.delete', label: 'Delete CapEx' },
        { id: 'capex.approve', label: 'Approve CapEx' },
        { id: 'proposal.create', label: 'Create proposals' },
        { id: 'proposal.read', label: 'View proposals' },
        { id: 'proposal.update', label: 'Update proposals' },
        { id: 'proposal.delete', label: 'Delete proposals' },
        { id: 'proposal.approve', label: 'Approve proposals' }
    ],
    'Documents': [
        { id: 'doc.create', label: 'Create documents' },
        { id: 'doc.read', label: 'View documents' },
        { id: 'doc.update', label: 'Update documents' },
        { id: 'doc.delete', label: 'Delete documents' },
        { id: 'doc.ingest', label: 'Ingest documents' },
        { id: 'doc.publish', label: 'Publish documents' }
    ],
    'Knowledge': [
        { id: 'chat.ask', label: 'Use Ask feature' },
        { id: 'search.query', label: 'Search documents' },
        { id: 'admin.train', label: 'Train models' },
        { id: 'model.manage', label: 'Manage models' }
    ]
};

interface RoleFormProps {
    onSubmit: (formData: RoleFormData) => void | Promise<void>;
    isLoading: boolean;
    backButton?: React.ReactNode;
    initialData?: Partial<RoleFormData>;
    isEditMode?: boolean;
    isSystemRole?: boolean;
}

export const RoleForm = ({
    onSubmit,
    isLoading,
    backButton,
    initialData,
    isEditMode = false,
    isSystemRole = false
}: RoleFormProps) => {

    const {
        control,
        register,
        handleSubmit,
        formState: { errors, isValid },
        watch
    } = useForm<RoleFormData>({
        resolver: zodResolver(roleFormSchema),
        mode: "onChange",
        defaultValues: {
            name: initialData?.name || "",
            description: initialData?.description || "",
            permissions: initialData?.permissions || [],
            is_active: initialData?.is_active ?? true,
            is_system_role: initialData?.is_system_role ?? false
        }
    });

    const selectedPermissions = watch("permissions");

    const onSubmitForm = handleSubmit(async (data) => {
        await onSubmit(data);
    });

    const handlePermissionToggle = (permissionId: string, field: any) => {
        const currentPermissions = field.value || [];
        if (currentPermissions.includes(permissionId)) {
            field.onChange(currentPermissions.filter((p: string) => p !== permissionId));
        } else {
            field.onChange([...currentPermissions, permissionId]);
        }
    };

    const handleGroupSelectAll = (groupPermissions: Array<{ id: string, label: string }>, field: any) => {
        const currentPermissions = field.value || [];
        const groupPermissionIds = groupPermissions.map(p => p.id);
        const allSelected = groupPermissionIds.every(id => currentPermissions.includes(id));

        if (allSelected) {
            // Deselect all permissions from this group
            field.onChange(currentPermissions.filter((p: string) => !groupPermissionIds.includes(p)));
        } else {
            // Select all permissions from this group
            const newPermissions = [...currentPermissions];
            groupPermissionIds.forEach(id => {
                if (!newPermissions.includes(id)) {
                    newPermissions.push(id);
                }
            });
            field.onChange(newPermissions);
        }
    };

    const isGroupFullySelected = (groupPermissions: Array<{ id: string, label: string }>, selectedPermissions: string[]) => {
        return groupPermissions.every(p => selectedPermissions.includes(p.id));
    };

    const isGroupPartiallySelected = (groupPermissions: Array<{ id: string, label: string }>, selectedPermissions: string[]) => {
        const selectedCount = groupPermissions.filter(p => selectedPermissions.includes(p.id)).length;
        return selectedCount > 0 && selectedCount < groupPermissions.length;
    };

    return (
        <form onSubmit={onSubmitForm} className="space-y-4">
            {/* Basic Information */}
            <Card className="p-4">
                <h3 className="text-sm font-semibold mb-3">Role Information</h3>
                <div className="space-y-3">
                    <div>
                        <Label htmlFor="name" className="text-xs">
                            Role Name <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="name"
                            {...register("name")}
                            placeholder="e.g., Finance Manager"
                            disabled={isLoading || isSystemRole}
                            className="mt-1"
                        />
                        {errors.name && (
                            <Description error>{errors.name.message}</Description>
                        )}
                    </div>

                    <div>
                        <Label htmlFor="description" className="text-xs">
                            Description
                        </Label>
                        <Textarea
                            id="description"
                            {...register("description")}
                            placeholder="Brief description of this role's responsibilities"
                            disabled={isLoading}
                            className="mt-1 min-h-[60px]"
                        />
                        {errors.description && (
                            <Description error>{errors.description.message}</Description>
                        )}
                    </div>
                </div>
            </Card>

            {/* Permissions */}
            <Card className="p-4">
                <h3 className="text-sm font-semibold mb-3">
                    Permissions <span className="text-destructive">*</span>
                </h3>
                <p className="text-xs text-muted-foreground mb-3">
                    Select the permissions this role should have
                </p>

                <Controller
                    name="permissions"
                    control={control}
                    render={({ field }) => (
                        <div className="space-y-4">
                            {Object.entries(PERMISSION_GROUPS).map(([group, permissions]) => {
                                const currentPermissions = field.value || [];
                                const isFullySelected = isGroupFullySelected(permissions, currentPermissions);
                                const isPartiallySelected = isGroupPartiallySelected(permissions, currentPermissions);

                                return (
                                    <div key={group} className="border rounded-md p-3">
                                        <div className="flex items-center justify-between mb-2">
                                            <h4 className="text-xs font-medium text-muted-foreground">
                                                {group}
                                            </h4>
                                            <label className="flex items-center space-x-2 cursor-pointer">
                                                <Checkbox
                                                    checked={isFullySelected}
                                                    onCheckedChange={() => handleGroupSelectAll(permissions, field)}
                                                    disabled={isLoading || isSystemRole}
                                                />
                                                <span className="text-xs font-medium">Select All</span>
                                            </label>
                                        </div>
                                        <div className="space-y-2 ml-4">
                                            {permissions.map(permission => (
                                                <label
                                                    key={permission.id}
                                                    className="flex items-center space-x-2 cursor-pointer"
                                                >
                                                    <Checkbox
                                                        checked={currentPermissions.includes(permission.id)}
                                                        onCheckedChange={() => handlePermissionToggle(permission.id, field)}
                                                        disabled={isLoading || isSystemRole}
                                                    />
                                                    <span className="text-xs">{permission.label}</span>
                                                    <span className="text-xs text-muted-foreground">
                                                        ({permission.id})
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                />
                {errors.permissions && (
                    <Description error className="mt-2">{errors.permissions.message}</Description>
                )}

                <div className="mt-3 pt-3 border-t">
                    <p className="text-xs text-muted-foreground">
                        Selected: {selectedPermissions?.length || 0} permission(s)
                    </p>
                </div>
            </Card>

            {/* Actions */}
            <div className="flex items-center gap-2 justify-end">
                {backButton}
                <Button
                    type="submit"
                    size="sm"
                    disabled={isLoading || !isValid || isSystemRole}
                >
                    <Shield className="h-3 w-3 mr-1" />
                    {isLoading ? (
                        <>
                            <div className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                            {isEditMode ? 'Updating...' : 'Creating...'}
                        </>
                    ) : (
                        <>{isEditMode ? 'Update Role' : 'Create Role'}</>
                    )}
                </Button>
            </div>

            {/* Warning for system roles */}
            {isSystemRole && (
                <Card className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800">
                    <div className="flex items-start gap-2">
                        <Shield className="h-4 w-4 text-yellow-600 dark:text-yellow-500 mt-0.5" />
                        <div>
                            <p className="text-xs font-medium text-yellow-900 dark:text-yellow-400">System Role</p>
                            <p className="text-xs text-yellow-700 dark:text-yellow-500 mt-1">
                                This is a system role and cannot be modified. System roles are managed by the platform.
                            </p>
                        </div>
                    </div>
                </Card>
            )}
        </form>
    );
};