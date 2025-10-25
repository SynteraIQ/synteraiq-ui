/**
 * RoleMappingsIQView Component
 * 
 * Shows all user-to-business-role assignments across the account
 */

'use client';

import { useState, useMemo, useCallback } from 'react';
import { LinearTable, type LinearTableColumn, Button, Badge, IQPanelView, type IQPanelSidebarTab, Card } from '@synteraiq/design-system';
import { UserCheck, Users, Building2, Briefcase, Shield, Info } from 'lucide-react';
import { useFetchBusinessRoles } from '@/src/features/business-roles/api/useFetchBusinessRoles';
import type { BusinessRole } from '@/src/features/business-roles/model/types';

// Mock data for role mappings - will be replaced with real API
interface RoleMapping {
  id: string;
  business_role_id: string;
  business_role: {
    code: string;
    name: string;
    scope: string;
  };
  user_id: string;
  user: {
    full_name: string;
    email: string;
  };
  workspace?: {
    name: string;
  } | null;
  department?: {
    name: string;
  } | null;
  is_primary: boolean;
  created_at: string;
}

export const RoleMappingsIQView = () => {
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch business roles to show stats
  const { data: businessRoles = [], isLoading, error } = useFetchBusinessRoles();

  // TODO: Replace with actual API call to fetch all role mappings
  // For now, showing empty state
  const roleMappings: RoleMapping[] = [];

  // Quick actions for chat
  const quickActions = useMemo(() => [
    {
      id: 'view-by-role',
      label: 'View by Role',
      description: 'See all assignments grouped by business role',
      onClick: () => {} // Will be handled by chat
    },
    {
      id: 'view-by-user',
      label: 'View by User',
      description: 'See all roles assigned to each user',
      onClick: () => {} // Will be handled by chat
    },
    {
      id: 'assignment-guide',
      label: 'Assignment Guide',
      description: 'Learn best practices for role assignments',
      onClick: () => {} // Will be handled by chat
    }
  ], []);

  // Sidebar tabs with stats
  const sidebarTabs: IQPanelSidebarTab[] = useMemo(() => [
    {
      id: 'stats',
      label: 'Statistics',
      component: (
        <div className="p-4 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Assignment Statistics</h3>
            <div className="space-y-3">
              <Card className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground">Total Mappings</div>
                    <div className="text-lg font-semibold text-foreground mt-0.5">
                      {roleMappings.length}
                    </div>
                  </div>
                  <UserCheck className="h-4 w-4 text-primary" />
                </div>
              </Card>
              
              <Card className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground">Business Roles</div>
                    <div className="text-lg font-semibold text-foreground mt-0.5">
                      {businessRoles.length}
                    </div>
                  </div>
                  <Briefcase className="h-4 w-4 text-blue-500" />
                </div>
              </Card>

              <Card className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground">Primary Assignments</div>
                    <div className="text-lg font-semibold text-foreground mt-0.5">
                      {roleMappings.filter(m => m.is_primary).length}
                    </div>
                  </div>
                  <Shield className="h-4 w-4 text-teal-500" />
                </div>
              </Card>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'quick-actions',
      label: 'Quick Actions',
      component: (
        <div className="p-4 space-y-3">
          <h3 className="text-sm font-semibold text-foreground mb-3">Quick Actions</h3>
          <div className="space-y-2">
            {quickActions.map((action) => (
              <Button
                key={action.id}
                variant="ghost"
                className="w-full justify-start h-auto p-3 text-left"
                onClick={action.onClick}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-0.5">
                    {action.id === 'view-by-role' && <Briefcase className="h-4 w-4 text-blue-500" />}
                    {action.id === 'view-by-user' && <Users className="h-4 w-4 text-green-500" />}
                    {action.id === 'assignment-guide' && <Info className="h-4 w-4 text-purple-500" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-foreground">{action.label}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{action.description}</div>
                  </div>
                </div>
              </Button>
            ))}
          </div>
        </div>
      ),
    },
  ], [roleMappings, businessRoles, quickActions]);

  // Define columns
  const columns: LinearTableColumn<RoleMapping>[] = [
    {
      key: 'user',
      label: 'User',
      render: (mapping: RoleMapping) => (
        <div className="flex items-center gap-2.5">
          <div className="flex-shrink-0 w-7 h-7 rounded-full bg-teal-100 flex items-center justify-center">
            <span className="text-xs font-semibold text-teal-700">
              {mapping.user.full_name?.charAt(0).toUpperCase() || mapping.user.email.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-medium text-sm truncate">{mapping.user.full_name}</p>
            <p className="text-xs text-muted-foreground/70 truncate">{mapping.user.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Business Role',
      render: (mapping: RoleMapping) => (
        <div className="flex items-center gap-2">
          <div className="flex-shrink-0 w-5 h-5 rounded flex items-center justify-center bg-teal-50">
            <UserCheck className="h-3 w-3 text-teal-600" />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-sm truncate">{mapping.business_role.name}</p>
            <p className="text-xs text-muted-foreground/70 font-mono truncate">{mapping.business_role.code}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'scope',
      label: 'Scope',
      render: (mapping: RoleMapping) => (
        <div className="space-y-1">
          <Badge variant="outline" className="text-xs capitalize">
            {mapping.business_role.scope}
          </Badge>
          {mapping.is_primary && (
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 ml-1">
              Primary
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: 'context',
      label: 'Context',
      render: (mapping: RoleMapping) => (
        <div className="text-sm text-foreground/80 space-y-0.5">
          {mapping.workspace && (
            <div className="flex items-center gap-1.5">
              <Building2 className="h-3 w-3 text-muted-foreground" />
              <span className="truncate">{mapping.workspace.name}</span>
            </div>
          )}
          {mapping.department && (
            <div className="flex items-center gap-1.5">
              <Briefcase className="h-3 w-3 text-muted-foreground" />
              <span className="truncate">{mapping.department.name}</span>
            </div>
          )}
          {!mapping.workspace && !mapping.department && (
            <span className="text-xs text-muted-foreground italic">Global</span>
          )}
        </div>
      ),
    },
  ];

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-muted-foreground">Loading role mappings...</div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-destructive">Failed to load role mappings</div>
      </div>
    );
  }

  return (
    <IQPanelView
      quickActions={quickActions}
      sidebarTabs={sidebarTabs}
      isSidebarOpenByDefault={false}
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold">Role Assignments</h2>
            <p className="text-sm text-muted-foreground mt-1">
              View all user assignments to business roles
            </p>
          </div>
        </div>

        {/* Empty State or Table */}
        {roleMappings.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 border border-dashed rounded-lg">
            <UserCheck className="h-12 w-12 text-muted-foreground/40 mb-3" />
            <h3 className="text-base font-medium text-foreground mb-1">No Role Assignments Yet</h3>
            <p className="text-sm text-muted-foreground mb-4 text-center max-w-md">
              Assign users to business roles from the <strong>Business Roles</strong> page by clicking the "Users" button.
            </p>
          </div>
        ) : (
          <LinearTable
            data={roleMappings}
            columns={columns}
            searchFields={['user.full_name', 'user.email', 'business_role.name', 'business_role.code']}
          />
        )}
      </div>
    </IQPanelView>
  );
};

