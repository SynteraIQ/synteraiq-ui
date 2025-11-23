'use client';

import React from 'react';
import { Card } from '@synteraiq/design-system';
import { Shield, Users, Edit2, UserCheck } from 'lucide-react';
import { useRolesIQ } from '@/src/features/platform/permissions/providers/RolesIQContext';

export const RoleInsights = () => {
    const { roles } = useRolesIQ();
    return (
        <div className="p-4 space-y-4">
            {/* Summary Stats */}
            <div className="space-y-2">
                <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Summary</h4>

                <Card className="p-3">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <Shield className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1">
                            <p className="text-xs text-muted-foreground">Total Roles</p>
                            <p className="text-lg font-semibold">{roles.length}</p>
                        </div>
                    </div>
                </Card>

                <Card className="p-3">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-500/10">
                            <UserCheck className="h-4 w-4 text-blue-500" />
                        </div>
                        <div className="flex-1">
                            <p className="text-xs text-muted-foreground">System Roles</p>
                            <p className="text-lg font-semibold">
                                {roles.filter(r => r.is_system_role).length}
                            </p>
                        </div>
                    </div>
                </Card>

                <Card className="p-3">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-green-500/10">
                            <Edit2 className="h-4 w-4 text-green-500" />
                        </div>
                        <div className="flex-1">
                            <p className="text-xs text-muted-foreground">Custom Roles</p>
                            <p className="text-lg font-semibold">
                                {roles.filter(r => !r.is_system_role).length}
                            </p>
                        </div>
                    </div>
                </Card>

                <Card className="p-3">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-purple-500/10">
                            <Users className="h-4 w-4 text-purple-500" />
                        </div>
                        <div className="flex-1">
                            <p className="text-xs text-muted-foreground">Total Users</p>
                            <p className="text-lg font-semibold">
                                {roles.reduce((sum, r) => sum + (r.user_count || 0), 0)}
                            </p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Quick Stats */}
            <div className="space-y-2">
                <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Quick Stats</h4>

                <Card className="p-3 space-y-2">
                    <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Avg. permissions per role</span>
                        <span className="text-xs font-medium">
                            {roles.length > 0
                                ? (roles.reduce((sum, r) => sum + (r.permissions?.length || 0), 0) / roles.length).toFixed(1)
                                : '0'
                            }
                        </span>
                    </div>

                </Card>
            </div>
        </div>
    );
};