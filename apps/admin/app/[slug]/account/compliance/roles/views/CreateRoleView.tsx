'use client';

import { useState, useMemo } from 'react';
import {
    IQPanelView,
    Header,
    Button,
    Card,
    Input,
    Label,
    Textarea,
    Checkbox,
    useIqPanel
} from '@synteraiq/design-system';
import {
    Shield,
    ArrowLeft,
    Edit2
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useFetchRoles } from '@/src/features/auth/api/useFetchRoles';
import { useMutateCreateRole } from '@/src/features/auth/api/useMutateCreateRole';
import { toast } from 'sonner';
import type { Role } from '@synteraiq/compliance-iq';

interface CreateRoleViewProps {
    accountSlug: string;
}

// Permission groups for easier management
const PERMISSION_GROUPS = {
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

export const CreateRoleView = ({ accountSlug }: CreateRoleViewProps) => {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const { updateActiveView, viewProps } = useIqPanel();

    // Get roleId from viewProps for edit mode
    const editRoleId = viewProps?.roleId;
    const isEditMode = !!editRoleId;

    // Fetch role data if in edit mode
    const { data: rolesResponse } = useFetchRoles();
    const editRole = useMemo(() => {
        if (!isEditMode || !editRoleId) return null;
        const roles = rolesResponse?.data || [];
        return roles.find(r => r.id === editRoleId) || null;
    }, [isEditMode, editRoleId, rolesResponse]);

    // Form state
    const [name, setName] = useState(editRole?.name || '');
    const [description, setDescription] = useState(editRole?.description || '');
    const [selectedPermissions, setSelectedPermissions] = useState<string[]>(
        editRole?.permissions || []
    );
    const [isLoading, setIsLoading] = useState(false);

    const mutateCreateRole = useMutateCreateRole();

    const handleGoBack = () => {
        updateActiveView('roles-list');
    };

    const handlePermissionToggle = (permissionId: string) => {
        setSelectedPermissions(prev => {
            if (prev.includes(permissionId)) {
                return prev.filter(p => p !== permissionId);
            }
            return [...prev, permissionId];
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validation
        if (!name.trim()) {
            toast.error('Role name is required');
            return;
        }

        if (selectedPermissions.length === 0) {
            toast.error('Please select at least one permission');
            return;
        }

        setIsLoading(true);
        try {
            const roleData = {
                name: name.trim(),
                description: description.trim(),
                permissions: selectedPermissions,
                is_system_role: false,
                is_active: true
            };

            if (isEditMode && editRoleId) {
                // TODO: Implement update when API is ready
                toast.error('Role update not yet implemented');
            } else {
                await mutateCreateRole.mutateAsync(roleData);
                toast.success('Role created successfully');
                updateActiveView('roles-list');
            }
        } catch (error) {
            console.error('Failed to submit:', error);
            toast.error(isEditMode ? 'Failed to update role' : 'Failed to create role');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <IQPanelView
            inputPlaceholder="Ask about role permissions, access levels..."
        >
            <Header
                backButton
                onBack={handleGoBack}
                title={isEditMode ? "Edit Role" : "Create Role"}
                description={isEditMode
                    ? `Update role information for ${editRole?.name || 'role'}`
                    : `Create a new role for ${accountSlug}`}
                icon={isEditMode
                    ? <Edit2 className="h-4 w-4 text-blue-600" />
                    : <Shield className="h-4 w-4 text-blue-600" />}
            />

            <div className="px-4 py-1 max-w-3xl mx-auto">
                <form onSubmit={handleSubmit} className="space-y-4">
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
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="e.g., Finance Manager"
                                    disabled={isLoading || (isEditMode && editRole?.is_system_role)}
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <Label htmlFor="description" className="text-xs">
                                    Description
                                </Label>
                                <Textarea
                                    id="description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Brief description of this role's responsibilities"
                                    disabled={isLoading}
                                    className="mt-1 min-h-[60px]"
                                />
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

                        <div className="space-y-4">
                            {Object.entries(PERMISSION_GROUPS).map(([group, permissions]) => (
                                <div key={group}>
                                    <h4 className="text-xs font-medium mb-2 text-muted-foreground">
                                        {group}
                                    </h4>
                                    <div className="space-y-2 ml-4">
                                        {permissions.map(permission => (
                                            <label
                                                key={permission.id}
                                                className="flex items-center space-x-2 cursor-pointer"
                                            >
                                                <Checkbox
                                                    checked={selectedPermissions.includes(permission.id)}
                                                    onCheckedChange={() => handlePermissionToggle(permission.id)}
                                                    disabled={isLoading || (isEditMode && editRole?.is_system_role)}
                                                />
                                                <span className="text-xs">{permission.label}</span>
                                                <span className="text-xs text-muted-foreground">
                                                    ({permission.id})
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-3 pt-3 border-t">
                            <p className="text-xs text-muted-foreground">
                                Selected: {selectedPermissions.length} permission(s)
                            </p>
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
                            disabled={isLoading || (isEditMode && editRole?.is_system_role)}
                        >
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
                </form>

                {/* Info Card */}
                <Card className="p-4 mt-4 bg-muted/30">
                    <h3 className="text-xs font-semibold mb-2 text-muted-foreground">
                        {isEditMode ? "Update Information" : "What happens next?"}
                    </h3>
                    <ul className="space-y-1 text-xs text-muted-foreground">
                        {isEditMode ? (
                            <>
                                <li>• Role permissions will be updated immediately</li>
                                <li>• Users with this role will get the new permissions on next login</li>
                                <li>• System roles cannot be modified</li>
                            </>
                        ) : (
                            <>
                                <li>• The role will be created with the selected permissions</li>
                                <li>• You can assign this role to users immediately</li>
                                <li>• Permissions can be modified later as needed</li>
                            </>
                        )}
                    </ul>
                </Card>

                {/* Warning for system roles */}
                {isEditMode && editRole?.is_system_role && (
                    <Card className="p-4 mt-4 bg-yellow-50 border-yellow-200">
                        <div className="flex items-start gap-2">
                            <Shield className="h-4 w-4 text-yellow-600 mt-0.5" />
                            <div>
                                <p className="text-xs font-medium text-yellow-900">System Role</p>
                                <p className="text-xs text-yellow-700 mt-1">
                                    This is a system role and cannot be modified. System roles are managed by the platform.
                                </p>
                            </div>
                        </div>
                    </Card>
                )}
            </div>
        </IQPanelView>
    );
};