/**
 * RoleMappingsIQView Component
 * 
 * Shows all role assignments across the account:
 * - Platform Roles (Admin, Operator, SME)
 * - Business Roles (HOD, CFO, SPG)
 */

'use client';

import { useMemo, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { LinearTable, type LinearTableColumn, Badge, IQPanelView, AccessControlSubNav, cn, Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@synteraiq/design-system';
import { UserCheck, Users, Shield, Plus, ChevronDown } from 'lucide-react';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { useFetchUsers } from '@/src/features/auth/api/useFetchUsers';
import { useFetchRoles } from '@/src/features/auth/api/useFetchRoles';
import { useFetchBusinessRoles } from '@/src/features/business-roles/api/useFetchBusinessRoles';
import { UserRolesDialog } from '@/app/[slug]/users/views/UserRolesDialog';
import { AssignUsersDialog } from '@/src/features/business-roles/ui/AssignUsersDialog/AssignUsersDialog';
import type { User, Role } from '@synteraiq/compliance-iq';
import type { BusinessRole } from '@/src/features/business-roles/model/types';

// Business Role Mapping (for future API integration)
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

// Unified role assignment (both platform and business in one row)
interface UnifiedRoleAssignment {
  id: string;
  user_id: string;
  user: {
    full_name: string;
    email: string;
  };
  role_type: 'platform' | 'business';
  role_name: string;
  role_code?: string;
  scope?: string;
  context?: string;
  is_primary?: boolean;
  created_at: string;
}

export const RoleMappingsIQView = () => {
  const { slug } = useRequiredSlug();
  const router = useRouter();
  const pathname = usePathname();
  
  // Dialog states
  const [selectedUserForPlatformRoles, setSelectedUserForPlatformRoles] = useState<User | null>(null);
  const [selectedRoleForBusinessAssignment, setSelectedRoleForBusinessAssignment] = useState<BusinessRole | null>(null);

  // Fetch all data
  const { data: usersResponse, isLoading: isLoadingUsers, error } = useFetchUsers({ page_size: 100 });
  const allUsers = Array.isArray(usersResponse?.data) ? usersResponse.data : [];
  
  const { data: rolesResponse } = useFetchRoles({ page_size: 100 });
  const platformRoles = rolesResponse?.data || [];
  
  const { data: businessRoles = [] } = useFetchBusinessRoles();

  // TODO: Fetch business role mappings from API
  const businessRoleMappings: BusinessRoleMapping[] = [];

  // Build unified assignments from both platform and business roles
  const allAssignments: UnifiedRoleAssignment[] = useMemo(() => {
    const assignments: UnifiedRoleAssignment[] = [];
    
    // Add platform role assignments
    allUsers.forEach((user: User) => {
      if (user.roles && Array.isArray(user.roles)) {
        user.roles.forEach((userRole: any) => {
          assignments.push({
            id: `platform-${user.id}-${userRole.id || userRole.role_id}`,
            user_id: user.id,
            user: {
              full_name: user.full_name,
              email: user.email,
            },
            role_type: 'platform',
            role_name: userRole.name || userRole.role?.name || 'Unknown',
            role_code: userRole.code || userRole.role?.code,
            scope: 'account',
            created_at: userRole.assigned_at || user.created_at,
          });
        });
      }
    });

    // TODO: Add business role assignments when API is ready
    businessRoleMappings.forEach((mapping: BusinessRoleMapping) => {
      assignments.push({
        id: `business-${mapping.id}`,
        user_id: mapping.user_id,
        user: mapping.user,
        role_type: 'business',
        role_name: mapping.business_role.name,
        role_code: mapping.business_role.code,
        scope: mapping.business_role.scope,
        context: mapping.workspace?.name || mapping.department?.name || 'Global',
        is_primary: mapping.is_primary,
        created_at: mapping.created_at,
      });
    });
    
    return assignments;
  }, [allUsers, businessRoleMappings]);

  const isLoading = isLoadingUsers;

  // Unified columns showing both platform and business roles
  const columns: LinearTableColumn<UnifiedRoleAssignment>[] = [
    {
      key: 'user',
      label: 'User',
      render: (assignment: UnifiedRoleAssignment) => (
        <div className="flex items-center gap-2.5">
          <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center ${
            assignment.role_type === 'platform' ? 'bg-indigo-100' : 'bg-teal-100'
          }`}>
            <span className={`text-xs font-semibold ${
              assignment.role_type === 'platform' ? 'text-indigo-700' : 'text-teal-700'
            }`}>
              {assignment.user.full_name?.charAt(0).toUpperCase() || assignment.user.email.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-medium text-sm truncate">{assignment.user.full_name}</p>
            <p className="text-xs text-muted-foreground/70 truncate">{assignment.user.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      render: (assignment: UnifiedRoleAssignment) => (
        <div className="flex items-center gap-2">
          <div className={`flex-shrink-0 w-5 h-5 rounded flex items-center justify-center ${
            assignment.role_type === 'platform' ? 'bg-cyan-50' : 'bg-teal-50'
          }`}>
            {assignment.role_type === 'platform' ? (
              <Shield className="h-3 w-3 text-cyan-600" />
            ) : (
              <UserCheck className="h-3 w-3 text-teal-600" />
            )}
          </div>
          <div className="min-w-0">
            <p className="font-medium text-sm truncate">{assignment.role_name}</p>
            {assignment.role_code && (
              <p className="text-xs text-muted-foreground/70 font-mono truncate">{assignment.role_code}</p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Type',
      render: (assignment: UnifiedRoleAssignment) => (
        <Badge variant="outline" className={cn(
          'text-xs capitalize',
          assignment.role_type === 'platform' ? 'border-cyan-200 text-cyan-700 bg-cyan-50' : 'border-teal-200 text-teal-700 bg-teal-50'
        )}>
          {assignment.role_type === 'platform' ? 'Platform' : 'Business'}
        </Badge>
      ),
    },
    {
      key: 'scope',
      label: 'Scope',
      render: (assignment: UnifiedRoleAssignment) => (
        <div className="flex items-center gap-1">
          <Badge variant="outline" className="text-xs capitalize">
            {assignment.scope || '—'}
          </Badge>
          {assignment.is_primary && (
            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
              Primary
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: 'context',
      label: 'Context',
      render: (assignment: UnifiedRoleAssignment) => (
        <span className="text-sm text-foreground/80 truncate">
          {assignment.context || '—'}
        </span>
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
      <IQPanelView>
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">Role Assignments</h2>
              <p className="text-sm text-muted-foreground mt-1">
                View all user assignments across platform and business roles
              </p>
            </div>
            
            {/* Assign Actions */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="h-9 text-sm gap-2">
                  <Plus className="h-4 w-4" />
                  Assign Role
                  <ChevronDown className="h-3.5 w-3.5 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                  Assign Platform Role
                </div>
                {platformRoles.length === 0 ? (
                  <div className="px-2 py-2 text-xs text-muted-foreground italic">
                    No platform roles available
                  </div>
                ) : (
                  platformRoles.slice(0, 5).map((role: Role) => (
                    <DropdownMenuItem
                      key={role.id}
                      onClick={() => {
                        // Open user selector for this platform role
                        // For now, just show message
                        console.log('Assign platform role:', role.name);
                      }}
                      className="text-xs cursor-pointer"
                    >
                      <Shield className="h-3 w-3 mr-2 text-cyan-600" />
                      {role.name}
                    </DropdownMenuItem>
                  ))
                )}
                
                <div className="border-t my-1" />
                
                <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                  Assign Business Role
                </div>
                {businessRoles.length === 0 ? (
                  <div className="px-2 py-2 text-xs text-muted-foreground italic">
                    No business roles available
                  </div>
                ) : (
                  businessRoles.slice(0, 5).map((role: BusinessRole) => (
                    <DropdownMenuItem
                      key={role.id}
                      onClick={() => setSelectedRoleForBusinessAssignment(role)}
                      className="text-xs cursor-pointer"
                    >
                      <UserCheck className="h-3 w-3 mr-2 text-teal-600" />
                      {role.name}
                    </DropdownMenuItem>
                  ))
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Unified Table */}
          {allAssignments.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 border border-dashed rounded-lg">
              <Users className="h-12 w-12 text-muted-foreground/40 mb-3" />
              <h3 className="text-base font-medium text-foreground mb-1">No Role Assignments Yet</h3>
              <p className="text-sm text-muted-foreground mb-4 text-center max-w-md">
                Assign platform roles from <strong>Platform Roles</strong> → Users, or business roles from <strong>Business Roles</strong> → Users.
              </p>
            </div>
          ) : (
            <LinearTable
              data={allAssignments}
              columns={columns}
              searchFields={['user_id', 'role_name', 'role_code']}
            />
          )}
        </div>
      </IQPanelView>

      {/* Platform Role Assignment Dialog */}
      {selectedUserForPlatformRoles && (
        <UserRolesDialog
          user={selectedUserForPlatformRoles}
          isOpen={!!selectedUserForPlatformRoles}
          onClose={() => setSelectedUserForPlatformRoles(null)}
        />
      )}

      {/* Business Role Assignment Dialog */}
      <AssignUsersDialog
        role={selectedRoleForBusinessAssignment}
        isOpen={!!selectedRoleForBusinessAssignment}
        onClose={() => setSelectedRoleForBusinessAssignment(null)}
      />
    </>
  );
};

