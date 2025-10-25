/**
 * RoleMappingsIQView Component
 * 
 * Shows all role assignments across the account:
 * - Platform Roles (Admin, Operator, SME)
 * - Business Roles (HOD, CFO, SPG)
 */

'use client';

import { useState, useMemo, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { LinearTable, type LinearTableColumn, Button, Badge, IQPanelView, type IQPanelSidebarTab, Card, Tabs, TabsList, TabsTrigger, TabsContent, AccessControlSubNav } from '@synteraiq/design-system';
import { UserCheck, Users, Building2, Briefcase, Shield, Info, Key } from 'lucide-react';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useFetchBusinessRoles } from '@/src/features/business-roles/api/useFetchBusinessRoles';
import { useFetchRoles } from '@/src/features/auth/api/useFetchRoles';
import { useFetchUsers } from '@/src/features/auth/api/useFetchUsers';
import type { BusinessRole } from '@/src/features/business-roles/model/types';
import type { Role, User } from '@synteraiq/compliance-iq';

// Business Role Mapping
interface BusinessRoleMapping {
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

// Platform Role Mapping (derived from user.roles)
interface PlatformRoleMapping {
  id: string;
  user_id: string;
  user: {
    full_name: string;
    email: string;
  };
  role_id: string;
  role: {
    name: string;
    description: string | null;
  };
  created_at: string;
}

export const RoleMappingsIQView = () => {
  const { slug } = useRequiredSlug();
  const router = useRouter();
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState<'platform' | 'business'>('platform');

  // Fetch business roles
  const { data: businessRoles = [], isLoading: isLoadingBusinessRoles, error: errorBusinessRoles } = useFetchBusinessRoles();
  
  // Fetch platform roles
  const { data: platformRoles = [], isLoading: isLoadingPlatformRoles, error: errorPlatformRoles } = useFetchRoles();
  
  // Fetch all users to build platform role mappings
  const { data: usersResponse, isLoading: isLoadingUsers } = useFetchUsers({ page_size: 100 });
  const allUsers = Array.isArray(usersResponse?.data) ? usersResponse.data : [];

  // Build platform role mappings from user.roles
  const platformRoleMappings: PlatformRoleMapping[] = useMemo(() => {
    const mappings: PlatformRoleMapping[] = [];
    
    allUsers.forEach((user: User) => {
      if (user.roles && Array.isArray(user.roles)) {
        user.roles.forEach((userRole: any) => {
          mappings.push({
            id: `${user.id}-${userRole.role_id}`,
            user_id: user.id,
            user: {
              full_name: user.full_name,
              email: user.email,
            },
            role_id: userRole.role_id,
            role: {
              name: userRole.role?.name || 'Unknown',
              description: userRole.role?.description || null,
            },
            created_at: userRole.assigned_at || user.created_at,
          });
        });
      }
    });
    
    return mappings;
  }, [allUsers]);

  // TODO: Replace with actual API call to fetch business role mappings
  const businessRoleMappings: BusinessRoleMapping[] = [];

  const isLoading = activeTab === 'platform' 
    ? (isLoadingPlatformRoles || isLoadingUsers)
    : isLoadingBusinessRoles;
  
  const error = activeTab === 'platform' 
    ? errorPlatformRoles 
    : errorBusinessRoles;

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
                    <div className="text-xs text-muted-foreground">Platform Roles</div>
                    <div className="text-lg font-semibold text-foreground mt-0.5">
                      {platformRoleMappings.length}
                    </div>
                  </div>
                  <Shield className="h-4 w-4 text-cyan-500" />
                </div>
              </Card>
              
              <Card className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground">Business Roles</div>
                    <div className="text-lg font-semibold text-foreground mt-0.5">
                      {businessRoleMappings.length}
                    </div>
                  </div>
                  <UserCheck className="h-4 w-4 text-teal-500" />
                </div>
              </Card>

              <Card className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground">Total Users</div>
                    <div className="text-lg font-semibold text-foreground mt-0.5">
                      {allUsers.length}
                    </div>
                  </div>
                  <Users className="h-4 w-4 text-indigo-500" />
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
  ], [platformRoleMappings, businessRoleMappings, allUsers, quickActions]);

  // Platform Role columns
  const platformColumns: LinearTableColumn<PlatformRoleMapping>[] = [
    {
      key: 'user',
      label: 'User',
      render: (mapping: PlatformRoleMapping) => (
        <div className="flex items-center gap-2.5">
          <div className="flex-shrink-0 w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center">
            <span className="text-xs font-semibold text-indigo-700">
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
      label: 'Platform Role',
      render: (mapping: PlatformRoleMapping) => (
        <div className="flex items-center gap-2">
          <div className="flex-shrink-0 w-5 h-5 rounded flex items-center justify-center bg-cyan-50">
            <Shield className="h-3 w-3 text-cyan-600" />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-sm truncate">{mapping.role.name}</p>
            {mapping.role.description && (
              <p className="text-xs text-muted-foreground/70 truncate">{mapping.role.description}</p>
            )}
          </div>
        </div>
      ),
    },
  ];

  // Business Role columns
  const businessColumns: LinearTableColumn<BusinessRoleMapping>[] = [
    {
      key: 'user',
      label: 'User',
      render: (mapping: BusinessRoleMapping) => (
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
      render: (mapping: BusinessRoleMapping) => (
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
      render: (mapping: BusinessRoleMapping) => (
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
      render: (mapping: BusinessRoleMapping) => (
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
    <>
      <AccessControlSubNav 
        slug={slug}
        currentPath={pathname}
        onNavigate={(href) => router.push(href)}
      />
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
              View all user assignments to platform roles and business roles
            </p>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'platform' | 'business')}>
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="platform" className="gap-2">
              <Shield className="h-3.5 w-3.5" />
              Platform Roles ({platformRoleMappings.length})
            </TabsTrigger>
            <TabsTrigger value="business" className="gap-2">
              <UserCheck className="h-3.5 w-3.5" />
              Business Roles ({businessRoleMappings.length})
            </TabsTrigger>
          </TabsList>

          {/* Platform Roles Tab */}
          <TabsContent value="platform" className="mt-4">
            {platformRoleMappings.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 border border-dashed rounded-lg">
                <Shield className="h-12 w-12 text-muted-foreground/40 mb-3" />
                <h3 className="text-base font-medium text-foreground mb-1">No Platform Role Assignments</h3>
                <p className="text-sm text-muted-foreground mb-4 text-center max-w-md">
                  Assign platform roles from the <strong>Users</strong> page by clicking the "Roles" button.
                </p>
              </div>
            ) : (
              <LinearTable
                data={platformRoleMappings}
                columns={platformColumns}
                searchFields={['user_id', 'role_id']}
              />
            )}
          </TabsContent>

          {/* Business Roles Tab */}
          <TabsContent value="business" className="mt-4">
            {businessRoleMappings.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 border border-dashed rounded-lg">
                <UserCheck className="h-12 w-12 text-muted-foreground/40 mb-3" />
                <h3 className="text-base font-medium text-foreground mb-1">No Business Role Assignments</h3>
                <p className="text-sm text-muted-foreground mb-4 text-center max-w-md">
                  Assign users to business roles from the <strong>Business Roles</strong> page by clicking the "Users" button.
                </p>
              </div>
            ) : (
              <LinearTable
                data={businessRoleMappings}
                columns={businessColumns}
                searchFields={['user_id', 'business_role_id']}
              />
            )}
          </TabsContent>
        </Tabs>
      </div>
      </IQPanelView>
    </>
  );
};

