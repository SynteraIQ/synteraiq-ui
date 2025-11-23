'use client';

import React from 'react';
import { Card, Badge, Button, ScrollArea, Separator } from '@synteraiq/design-system';
import {
    Shield,
    Users,
    Key,
    Calendar,
    User,
    Edit2,
    Copy,
    Trash2,
    Check,
    X,
    Lock,
    Unlock
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useRolesIQ } from '@/src/features/platform/permissions/providers/RolesIQContext';
import { usePermissions } from '@/src/features/platform/compliance/hooks/use-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';

export const RoleDetails = () => {
    const {
        selectedRole,
        handleEditRole,
        handleDuplicateRole,
        handleDeleteRole,
    } = useRolesIQ();

    const { WithPermissions, hasPermissions } = usePermissions()

    if (!selectedRole) {
        return (
            <div className="p-4 flex flex-col items-center justify-center h-full text-center">
                <Shield className="h-12 w-12 text-muted-foreground/30 mb-3" />
                <p className="text-sm font-medium text-muted-foreground">No role selected</p>
                <p className="text-xs text-muted-foreground mt-1">
                    Select a role from the table to view its details
                </p>
            </div>
        );
    }

    return (
        <ScrollArea className="h-full">
            <div className="p-4 space-y-4">
                {/* Role Header */}
                <div className="space-y-3">
                    <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <Shield className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className="text-base font-semibold truncate">{selectedRole.name}</h3>
                            <p className="text-xs text-muted-foreground mt-1">
                                {selectedRole.slug}
                            </p>
                        </div>
                        <Badge
                            variant={selectedRole.is_system_role ? "outline" : "secondary"}
                            className="text-xs"
                        >
                            {selectedRole.is_system_role ? 'System' : 'Custom'}
                        </Badge>
                    </div>

                    {selectedRole.description && (
                        <p className="text-sm text-muted-foreground">
                            {selectedRole.description}
                        </p>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                        <WithPermissions requiredPermissions={PERMISSIONS.ROLE.CREATE}>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDuplicateRole(selectedRole)}
                                className="flex-1"
                            >
                                <Copy className="h-3 w-3 mr-1" />
                                Duplicate
                            </Button>
                        </WithPermissions>

                        <WithPermissions requiredPermissions={PERMISSIONS.ROLE.UPDATE}>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditRole(selectedRole)}
                                className="flex-1"
                            >
                                <Edit2 className="h-3 w-3 mr-1" />
                                Edit
                            </Button>
                        </WithPermissions>
                        {/* <WithPermissions requiredPermissions={PERMISSIONS.ROLE.DELETE}>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeleteRole(selectedRole)}
                                className="flex-1 text-destructive hover:text-destructive"
                            >
                                <Trash2 className="h-3 w-3 mr-1" />
                                Delete
                            </Button>
                        </WithPermissions> */}
                    </div>
                </div>

                <Separator />



                {/* Metadata */}
                <div className="space-y-2">
                    <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Information
                    </h4>
                    {/* Role Stats */}
                    <div className="grid gap-3">


                        <Card className="p-3">
                            <div className="flex items-center gap-2">
                                <Key className="h-4 w-4 text-muted-foreground" />
                                <div>
                                    <p className="text-xs text-muted-foreground">Permissions</p>
                                    <p className="text-sm font-semibold">
                                        {selectedRole.permissions?.length || 0}
                                    </p>
                                </div>
                            </div>
                        </Card>
                        <Card className="p-3 space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-muted-foreground">Created</span>
                                <span className="text-xs font-medium">
                                    {selectedRole.created_at
                                        ? formatDistanceToNow(new Date(selectedRole.created_at), { addSuffix: true })
                                        : 'Unknown'}
                                </span>
                            </div>
                            {selectedRole.updated_at && (
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-muted-foreground">Last Updated</span>
                                    <span className="text-xs font-medium">
                                        {formatDistanceToNow(new Date(selectedRole.updated_at), { addSuffix: true })}
                                    </span>
                                </div>
                            )}

                        </Card>
                    </div>
                </div>

                {/* Permissions Section */}
                <div className="space-y-2">
                    <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Permissions ({selectedRole.permissions?.length || 0})
                    </h4>

                    {selectedRole.permissions && selectedRole.permissions.length > 0 ? (
                        <div className="space-y-2">
                            {/* Group permissions by category if they have a pattern like module:action */}
                            {(() => {
                                const groupedPermissions: Record<string, string[]> = {};

                                selectedRole.permissions.forEach(permission => {
                                    const [module, action] = permission.split(':');
                                    if (action) {
                                        if (!groupedPermissions[module]) {
                                            groupedPermissions[module] = [];
                                        }
                                        groupedPermissions[module].push(action);
                                    } else {
                                        if (!groupedPermissions['general']) {
                                            groupedPermissions['general'] = [];
                                        }
                                        groupedPermissions['general'].push(permission);
                                    }
                                });

                                return Object.entries(groupedPermissions).map(([module, actions]) => (
                                    <Card key={module} className="p-3">
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2">
                                                <Lock className="h-3 w-3 text-muted-foreground" />
                                                <p className="text-xs font-medium capitalize">
                                                    {module.replace(/_/g, ' ')}
                                                </p>
                                            </div>
                                            <div className="flex flex-wrap gap-1 ml-5">
                                                {actions.map((action, index) => (
                                                    <Badge
                                                        key={index}
                                                        variant="outline"
                                                        className="text-xs px-2 py-0.5"
                                                    >
                                                        {action.replace(/_/g, ' ')}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                    </Card>
                                ));
                            })()}
                        </div>
                    ) : (
                        <Card className="p-4">
                            <div className="flex flex-col items-center text-center">
                                <Unlock className="h-8 w-8 text-muted-foreground/30 mb-2" />
                                <p className="text-xs text-muted-foreground">
                                    No permissions assigned
                                </p>
                            </div>
                        </Card>
                    )}
                </div>

                {/* Access Notice for non-admins */}
                {!hasPermissions(PERMISSIONS.ROLE.CREATE) && (
                    <Card className="p-3 bg-muted/50">
                        <div className="flex items-start gap-2">
                            <Shield className="h-4 w-4 text-muted-foreground mt-0.5" />
                            <div>
                                <p className="text-xs font-medium">View Only</p>
                                <p className="text-xs text-muted-foreground mt-1">
                                    You can view role details but cannot make changes.
                                    Contact an admin to request modifications.
                                </p>
                            </div>
                        </div>
                    </Card>
                )}
            </div>
        </ScrollArea>
    );
};