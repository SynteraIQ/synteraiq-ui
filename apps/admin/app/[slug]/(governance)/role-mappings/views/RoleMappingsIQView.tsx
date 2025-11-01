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
import { LinearTable, type LinearTableColumn, Badge, IQPanelView, cn, Button, AddButton, AccessControlSubNav } from '@synteraiq/design-system';
import { UserCheck, Users, Shield } from 'lucide-react';
import { useRequiredSlug } from '@/src/shared/providers/SlugContext';
import { useFetchUsers } from '@/src/features/shared/auth/api/useFetchUsers';
import { useFetchRoles } from '@/src/features/shared/auth/api/useFetchRoles';
import { useFetchBusinessRoles } from '@/src/features/shared/business-roles/api/useFetchBusinessRoles';
import { AssignRoleDialog } from './AssignRoleDialog';
import type { User, Role } from '@synteraiq/compliance-iq';
import type { BusinessRole } from '@/src/features/shared/business-roles/model/types';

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
  const [assignDialogType, setAssignDialogType] = useState<'platform' | 'business' | null>(null);

  // Quick actions for chat
  const quickActions = useMemo(() => [
    {
      id: 'assign-platform-role',
      label: '🛡️ Assign Platform Role',
      description: 'Assign a system role to a user',
      onClick: () => setAssignDialogType('platform'),
    },
    {
      id: 'assign-business-role',
      label: '👥 Assign Business Role',
      description: 'Assign an organizational role to a user',
      onClick: () => setAssignDialogType('business'),
    },
    {
      id: 'explain-role-types',
      label: '💡 Explain Role Types',
      description: 'Understand platform vs business roles',
      onClick: () => console.log('Explain role types'),
    },
    {
      id: 'role-assignment-best-practices',
      label: '📋 Assignment Best Practices',
      description: 'Learn how to effectively assign roles',
      onClick: () => console.log('Best practices'),
    },
  ], []);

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
      <IQPanelView
        quickActions={quickActions}
        inputPlaceholder="Ask about role assignments, permissions, or user access..."
      >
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
            <div className="flex items-center gap-2">
              <AddButton 
                variant="outline"
                onClick={() => setAssignDialogType('platform')}
              >
                Assign Platform Role
              </AddButton>
              <AddButton 
                onClick={() => setAssignDialogType('business')}
              >
                Assign Business Role
              </AddButton>
            </div>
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

      {/* Unified Assignment Dialog */}
      {assignDialogType && (
        <AssignRoleDialog
          roleType={assignDialogType}
          isOpen={!!assignDialogType}
          onClose={() => setAssignDialogType(null)}
        />
      )}
    </>
  );
};

