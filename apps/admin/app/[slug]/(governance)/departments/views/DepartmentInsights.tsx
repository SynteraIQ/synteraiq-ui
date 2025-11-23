'use client';

import React from 'react';
import { Card } from '@synteraiq/design-system';
import { Building2, TreePine, Folder, Users } from 'lucide-react';
import { useFetchDepartments } from '@/src/features/platform/departments/api/useFetchDepartments';

export const DepartmentInsights = () => {
    const { data: departmentsResponse } = useFetchDepartments();
    const departments = departmentsResponse?.items || [];

    return (
        <div className="p-4 space-y-4">
            {/* Summary Stats */}
            <div className="space-y-2">
                <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Summary</h4>

                <Card className="p-3">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <Building2 className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1">
                            <p className="text-xs text-muted-foreground">Total Departments</p>
                            <p className="text-lg font-semibold">{departments.length}</p>
                        </div>
                    </div>
                </Card>

                <Card className="p-3">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-500/10">
                            <TreePine className="h-4 w-4 text-blue-500" />
                        </div>
                        <div className="flex-1">
                            <p className="text-xs text-muted-foreground">Top Level</p>
                            <p className="text-lg font-semibold">
                                {departments.filter(d => !d.parent_id).length}
                            </p>
                        </div>
                    </div>
                </Card>

                <Card className="p-3">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-green-500/10">
                            <Folder className="h-4 w-4 text-green-500" />
                        </div>
                        <div className="flex-1">
                            <p className="text-xs text-muted-foreground">Sub-departments</p>
                            <p className="text-lg font-semibold">
                                {departments.filter(d => d.parent_id).length}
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
                            <p className="text-xs text-muted-foreground">Total Employees</p>
                            <p className="text-lg font-semibold">
                                {departments.reduce((sum, d) => sum + (d.employee_count || 0), 0)}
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
                        <span className="text-xs text-muted-foreground">Active Departments</span>
                        <span className="text-xs font-medium">
                            {departments.filter(d => d.is_active).length}
                        </span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Avg. employees per dept</span>
                        <span className="text-xs font-medium">
                            {departments.length > 0
                                ? Math.round(departments.reduce((sum, d) => sum + (d.employee_count || 0), 0) / departments.length)
                                : '0'
                            }
                        </span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Departments with budget</span>
                        <span className="text-xs font-medium">
                            {departments.filter(d => d.annual_budget).length}
                        </span>
                    </div>
                </Card>
            </div>
        </div>
    );
};