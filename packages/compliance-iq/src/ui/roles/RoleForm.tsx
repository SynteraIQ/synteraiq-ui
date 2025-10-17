import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Card, Checkbox, Description, Input, Label, Textarea, Badge, cn } from "@synteraiq/design-system";
import { Shield, AlertCircle, ChevronDown, Search, X, Sparkles } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { useState, useEffect, useMemo } from "react";

// Real role templates with practical permissions
const ROLE_TEMPLATES: Record<string, { permissions: string[]; description: string }> = {
    'account admin': {
        permissions: [
            'account.read', 'account.update',
            'user.create', 'user.read', 'user.update', 'user.delete',
            'workspace.create', 'workspace.read', 'workspace.update', 'workspace.delete',
            'role.create', 'role.read', 'role.update', 'role.delete'
        ],
        description: 'Full access to manage accounts, users, business units, and roles'
    },
    'bu admin': {
        permissions: [
            'workspace.read', 'workspace.update',
            'user.read', 'user.update',
            'capex.proposal.read', 'capex.proposal.update',
            'doc.read', 'doc.create', 'doc.update'
        ],
        description: 'Manage business unit settings, users, and operations'
    },
    'capex proposal initiator': {
        permissions: [
            'capex.proposal.create', 'capex.proposal.read', 'capex.proposal.update', 'capex.proposal.submit',
            'doc.create', 'doc.read', 'doc.update'
        ],
        description: 'Create, view, and edit CapEx proposals with document upload'
    },
    'capex approver': {
        permissions: [
            'capex.proposal.read',
            'capex.approval.approve', 'capex.approval.reject', 
            'capex.approval.hold', 'capex.approval.release',
            'doc.read'
        ],
        description: 'Review and approve CapEx proposals with full approval workflow'
    },
    'capex admin': {
        permissions: [
            'capex.create', 'capex.read', 'capex.update', 'capex.delete',
            'capex.proposal.create', 'capex.proposal.read', 'capex.proposal.update', 'capex.proposal.delete',
            'capex.approval.approve', 'capex.approval.reject', 'capex.approval.hold', 'capex.approval.release',
            'doc.create', 'doc.read', 'doc.update', 'doc.delete'
        ],
        description: 'Full access to CapEx management including proposals, approvals, and documents'
    },
    'viewer': {
        permissions: [
            'account.read', 'user.read', 'workspace.read', 'role.read',
            'capex.proposal.read', 'doc.read'
        ],
        description: 'Read-only access across all modules'
    },
    'document manager': {
        permissions: [
            'doc.create', 'doc.read', 'doc.update', 'doc.delete',
            'doc.ingest', 'doc.publish',
            'chat.ask', 'search.query'
        ],
        description: 'Manage documents, ingestion, and knowledge base'
    }
};

// Function to get role template suggestion based on search query
const getRoleSuggestion = (query: string): { permissions: string[]; description: string; roleName: string } | null => {
    if (!query || query.length < 3) return null;
    
    const lowerQuery = query.toLowerCase();
    
    // Check for exact or partial matches
    for (const [roleName, template] of Object.entries(ROLE_TEMPLATES)) {
        if (lowerQuery.includes(roleName) || roleName.includes(lowerQuery)) {
            return {
                ...template,
                roleName
            };
        }
    }
    
    return null;
};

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

// Interface for dynamic permissions passed via props
export interface DynamicPermission {
  id: string;
  name: string;
  description?: string;
}

export interface DynamicPermissionGroup {
  group: string;
  group_key: string;
  description?: string;
  icon?: string;
  order: number;
  permissions: DynamicPermission[];
}

// Legacy permission groups - will be removed once dynamic permissions are confirmed working
// @deprecated - Use dynamicPermissions prop instead
export const PERMISSION_GROUPS = {
    'Account Management': [
        { id: 'account.create', label: 'Create accounts' },
        { id: 'account.read', label: 'View accounts' },
        { id: 'account.update', label: 'Update accounts' },
        { id: 'account.delete', label: 'Delete accounts' },
    ],
    'User Management': [
        { id: 'user.create', label: 'Create users' },
        { id: 'user.read', label: 'View users' },
        { id: 'user.update', label: 'Update users' },
        { id: 'user.delete', label: 'Delete users' },
    ],
    'Workspace': [
        { id: 'workspace.create', label: 'Create workspaces' },
        { id: 'workspace.read', label: 'View workspaces' },
        { id: 'workspace.update', label: 'Update workspaces' },
        { id: 'workspace.delete', label: 'Delete workspaces' },
    ],
    'Finance & CapEx': [
        { id: 'capex.create', label: 'Create CapEx' },
        { id: 'capex.read', label: 'View CapEx' },
        { id: 'capex.update', label: 'Update CapEx' },
        { id: 'capex.delete', label: 'Delete CapEx' },
        { id: 'capex.approve', label: 'Approve CapEx' },
        { id: 'capex.proposal.create', label: 'Create proposals' },
        { id: 'capex.proposal.read', label: 'View proposals' },
        { id: 'capex.proposal.update', label: 'Update proposals' },
        { id: 'capex.proposal.delete', label: 'Delete proposals' },
        { id: 'capex.approval.approve', label: 'Approve proposals' },
        { id: 'capex.approval.reject', label: 'Reject proposals' },
        { id: 'capex.approval.hold', label: 'Hold proposals' },
        { id: 'capex.approval.release', label: 'Release proposals' },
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
        { id: 'model.train', label: 'Train models' },
    ]
};

interface RoleFormProps {
    onSubmit: (formData: RoleFormData) => void | Promise<void>;
    onCancel?: () => void;
    isLoading: boolean;
    backButton?: React.ReactNode;
    initialData?: Partial<RoleFormData>;
    isUpdateMode?: boolean;
    isSystemRole?: boolean;
    dynamicPermissions?: DynamicPermissionGroup[];
    isLoadingPermissions?: boolean;
    permissionsError?: string;
    compact?: boolean;
}

export const RoleForm = ({
    onSubmit,
    onCancel,
    isLoading,
    backButton,
    initialData,
    isUpdateMode = false,
    isSystemRole = false,
    dynamicPermissions,
    isLoadingPermissions = false,
    permissionsError,
    compact = false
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
    const [permissionGroups, setPermissionGroups] = useState<Record<string, Array<{ id: string; label: string; description?: string }>>>({});
    const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());
    const [searchQuery, setSearchQuery] = useState("");
    const [aiSuggestion, setAiSuggestion] = useState<{ permissions: string[]; description: string; roleName: string } | null>(null);

    // Transform dynamic permissions or use legacy permissions
    useEffect(() => {
        if (dynamicPermissions && dynamicPermissions.length > 0) {
            const transformed: Record<string, Array<{ id: string; label: string; description?: string }>> = {};

            // Sort by order field if available
            const sortedGroups = [...dynamicPermissions].sort((a, b) => (a.order || 999) - (b.order || 999));

            sortedGroups.forEach(group => {
                transformed[group.group] = group.permissions
                    .filter(permission => {
                        // Skip if permission doesn't have an ID
                        if (!permission.id) {
                            console.warn('Permission missing ID:', permission);
                            return false;
                        }
                        return true;
                    })
                    .map(permission => ({
                        id: permission.id,
                        label: permission.name || permission.id,
                        description: permission.description
                    }));
            });

            setPermissionGroups(transformed);
            
            // Collapse all groups by default on initial load
            const allGroupNames = new Set(Object.keys(transformed));
            setCollapsedGroups(allGroupNames);
        } else if (!isLoadingPermissions && !dynamicPermissions) {
            // Fall back to legacy permissions if dynamic permissions not provided
            setPermissionGroups(PERMISSION_GROUPS);
            
            // Collapse all groups by default
            const allGroupNames = new Set(Object.keys(PERMISSION_GROUPS));
            setCollapsedGroups(allGroupNames);
        }
    }, [dynamicPermissions, isLoadingPermissions]);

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
            const newPermissions = currentPermissions.filter((p: string) => !groupPermissionIds.includes(p));
            field.onChange(newPermissions);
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

    const toggleGroup = (groupName: string) => {
        const newCollapsed = new Set(collapsedGroups);
        if (newCollapsed.has(groupName)) {
            newCollapsed.delete(groupName);
        } else {
            newCollapsed.add(groupName);
        }
        setCollapsedGroups(newCollapsed);
    };

    // Check for role template suggestions when search query changes
    useEffect(() => {
        if (searchQuery && searchQuery.length >= 3) {
            const suggestion = getRoleSuggestion(searchQuery);
            setAiSuggestion(suggestion);
        } else {
            setAiSuggestion(null);
        }
    }, [searchQuery]);

    // Apply role template suggestion
    const applyAISuggestion = (field: any) => {
        if (!aiSuggestion) return;

        const currentPermissions = field.value || [];
        const newPermissions = [...currentPermissions];
        const expandedGroups = new Set<string>();

        // Add all suggested permissions
        aiSuggestion.permissions.forEach(suggestedPerm => {
            if (!newPermissions.includes(suggestedPerm)) {
                newPermissions.push(suggestedPerm);
                
                // Find which group this permission belongs to and mark for expansion
                Object.entries(permissionGroups).forEach(([group, permissions]) => {
                    if (permissions.some(p => p.id === suggestedPerm)) {
                        expandedGroups.add(group);
                    }
                });
            }
        });

        // Expand all groups that contain suggested permissions
        const newCollapsed = new Set(collapsedGroups);
        expandedGroups.forEach(group => {
            newCollapsed.delete(group);
        });
        setCollapsedGroups(newCollapsed);

        field.onChange(newPermissions);
        setSearchQuery(''); // Clear search
        setAiSuggestion(null); // Hide suggestion after applying
    };

    // Filter permissions based on search
    const filteredPermissionGroups = useMemo(() => {
        if (!searchQuery.trim()) return permissionGroups;

        const query = searchQuery.toLowerCase();
        const filtered: Record<string, Array<{ id: string; label: string; description?: string }>> = {};

        Object.entries(permissionGroups).forEach(([group, permissions]) => {
            const matchingPermissions = permissions.filter(perm => 
                perm.label.toLowerCase().includes(query) ||
                perm.id.toLowerCase().includes(query) ||
                perm.description?.toLowerCase().includes(query)
            );

            if (matchingPermissions.length > 0) {
                filtered[group] = matchingPermissions;
            }
        });

        return filtered;
    }, [permissionGroups, searchQuery]);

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
                <div className="flex items-center justify-between mb-3">
                    <div>
                        <h3 className="text-sm font-semibold">
                            Permissions <span className="text-destructive">*</span>
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            Select the permissions this role should have
                        </p>
                    </div>
                </div>

                {/* AI-Powered Search Bar */}
                <div className="relative mb-3">
                    <Sparkles className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-blue-500" />
                    <Input
                        type="text"
                        placeholder="Ask AI: account admin, capex approver, bu admin..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 pr-9 h-9"
                        disabled={isLoading}
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>

                {/* AI Role Template Suggestion */}
                {aiSuggestion && (
                    <div className="mb-4 animate-in slide-in-from-top-2 fade-in duration-300">
                        <Card className="p-3 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30 border-blue-200 dark:border-blue-900">
                            <div className="flex items-start gap-3">
                                <div className="p-1.5 rounded-md bg-blue-100 dark:bg-blue-900/50 flex-shrink-0">
                                    <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <p className="text-xs font-semibold text-blue-900 dark:text-blue-300 capitalize">
                                            {aiSuggestion.roleName}
                                        </p>
                                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
                                            {aiSuggestion.permissions.length} permissions
                                        </Badge>
                                    </div>
                                    <p className="text-xs text-blue-700 dark:text-blue-400">
                                        {aiSuggestion.description}
                                    </p>
                                </div>
                                <Controller
                                    name="permissions"
                                    control={control}
                                    render={({ field }) => (
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="default"
                                            onClick={() => applyAISuggestion(field)}
                                            className="h-7 text-xs bg-blue-600 hover:bg-blue-700 flex-shrink-0"
                                        >
                                            <Sparkles className="h-3 w-3 mr-1" />
                                            Apply
                                        </Button>
                                    )}
                                />
                            </div>
                        </Card>
                    </div>
                )}

                {isLoadingPermissions ? (
                    <div className="flex items-center justify-center py-8">
                        <div className="text-center">
                            <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                            <p className="text-xs text-muted-foreground">Loading permissions...</p>
                        </div>
                    </div>
                ) : permissionsError ? (
                    <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                        <AlertCircle className="h-4 w-4 text-destructive flex-shrink-0" />
                        <p className="text-xs text-destructive">{permissionsError}</p>
                    </div>
                ) : (
                <Controller
                    name="permissions"
                    control={control}
                    render={({ field }) => (
                        <div className="space-y-3">
                            {Object.keys(filteredPermissionGroups).length === 0 ? (
                                <div className="text-center py-8">
                                    <p className="text-sm text-muted-foreground">No permissions found matching "{searchQuery}"</p>
                                </div>
                            ) : (
                                Object.entries(filteredPermissionGroups).map(([group, permissions], groupIndex) => {
                                    const currentPermissions = field.value || [];
                                    const isFullySelected = isGroupFullySelected(permissions, currentPermissions);
                                    const isPartiallySelected = isGroupPartiallySelected(permissions, currentPermissions);
                                    const selectedCount = permissions.filter(p => currentPermissions.includes(p.id)).length;
                                    const isCollapsed = collapsedGroups.has(group);

                                    return (
                                        <div key={`group-${groupIndex}-${group}`} className="border rounded-lg overflow-hidden transition-all duration-200">
                                            {/* Group Header - Clickable to expand/collapse */}
                                            <div
                                                onClick={() => toggleGroup(group)}
                                                className="w-full flex items-center justify-between p-3 bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer"
                                            >
                                                <div className="flex items-center gap-2 flex-1">
                                                    <ChevronDown className={cn(
                                                        "h-4 w-4 text-muted-foreground transition-transform duration-200",
                                                        isCollapsed && "-rotate-90"
                                                    )} />
                                                    <h4 className="text-xs font-semibold">
                                                        {group}
                                                    </h4>
                                                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-5">
                                                        {selectedCount}/{permissions.length}
                                                    </Badge>
                                                    {isPartiallySelected && (
                                                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 border-primary text-primary">
                                                            Partial
                                                        </Badge>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                                    <Checkbox
                                                        checked={isFullySelected}
                                                        onCheckedChange={() => handleGroupSelectAll(permissions, field)}
                                                        disabled={isLoading || isSystemRole}
                                                        id={`select-all-${group}`}
                                                    />
                                                    <label
                                                        htmlFor={`select-all-${group}`}
                                                        className="text-xs font-medium cursor-pointer select-none"
                                                    >
                                                        Select All
                                                    </label>
                                                </div>
                                            </div>

                                            {/* Collapsible Permissions List */}
                                            {!isCollapsed && (
                                                <div className="space-y-1 p-3 pt-2 animate-in slide-in-from-top-2 fade-in duration-200">
                                            {permissions && permissions.length > 0 ? (
                                                permissions.map((permission, index) => (
                                                <div
                                                    key={`${group}-${permission.id}-${index}`}
                                                    className="group"
                                                >
                                                    <div className="flex items-start space-x-2 py-1">
                                                        <Checkbox
                                                            checked={currentPermissions.includes(permission.id)}
                                                            onCheckedChange={(checked) => {
                                                                // Prevent event bubbling and handle toggle directly
                                                                handlePermissionToggle(permission.id, field);
                                                            }}
                                                            disabled={isLoading || isSystemRole}
                                                            className="mt-0.5"
                                                            onClick={(e) => e.stopPropagation()}
                                                            id={`perm-${group}-${permission.id}`}
                                                        />
                                                        <label
                                                            htmlFor={`perm-${group}-${permission.id}`}
                                                            className="flex-1 space-y-0.5 cursor-pointer"
                                                        >
                                                            <div className="flex items-center gap-2 flex-wrap">
                                                                <span className="text-xs font-medium">{permission.label}</span>
                                                                <code className="text-[10px] text-muted-foreground bg-muted px-1 py-0.5 rounded">
                                                                    {permission.id}
                                                                </code>
                                                            </div>
                                                            {permission.description && (
                                                                <p className="text-[10px] text-muted-foreground pl-0">
                                                                    {permission.description}
                                                                </p>
                                                            )}
                                                        </label>
                                                    </div>
                                                </div>
                                                ))
                                            ) : (
                                                <p className="text-xs text-muted-foreground text-center py-2">No permissions available</p>
                                            )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    )}
                />
                )}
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
                {onCancel && (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onCancel}
                        disabled={isLoading}
                    >
                        Cancel
                    </Button>
                )}
                <Button
                    type="submit"
                    size="sm"
                    disabled={isLoading || !isValid || isSystemRole}
                >
                    {isLoading ? (
                        <>
                            <div className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                            {isUpdateMode ? 'Updating...' : 'Creating...'}
                        </>
                    ) : (
                        <>
                            <Shield className="h-3 w-3 mr-1" />
                            {isUpdateMode ? 'Update Role' : 'Create Role'}
                        </>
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