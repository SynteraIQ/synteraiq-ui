/**
 * BusinessRolesIQView Component
 * 
 * Linear-style list view for business roles (HOD, CFO, SPG, etc.)
 */

'use client';

import { useState, useMemo } from 'react';
import { LinearTable, type LinearTableColumn, Button, Badge } from '@synteraiq/design-system';
import { Plus, UserCheck } from 'lucide-react';
import { useFetchBusinessRoles } from '@/src/features/business-roles/api/useFetchBusinessRoles';
import type { BusinessRole } from '@/src/features/business-roles/model/types';

export const BusinessRolesIQView = () => {
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch business roles
  const { data: businessRoles = [], isLoading, error } = useFetchBusinessRoles();

  // Define columns
  const columns: LinearTableColumn<BusinessRole>[] = [
    {
      key: 'code',
      label: 'Code',
      render: (role: BusinessRole) => (
        <span className="font-mono text-sm font-semibold">{role.code}</span>
      ),
    },
    {
      key: 'name',
      label: 'Name',
      render: (role: BusinessRole) => (
        <div>
          <div className="font-medium text-sm">{role.name}</div>
          {role.description && (
            <div className="text-xs text-muted-foreground truncate max-w-md">
              {role.description}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'scope',
      label: 'Scope',
      render: (role: BusinessRole) => (
        <Badge variant="outline" className="text-xs capitalize">
          {role.scope}
        </Badge>
      ),
    },
    {
      key: 'category',
      label: 'Category',
      render: (role: BusinessRole) => (
        <span className="text-sm text-muted-foreground capitalize">
          {role.category || '—'}
        </span>
      ),
    },
    {
      key: 'playbook',
      label: 'Playbook',
      render: (role: BusinessRole) => (
        role.playbook ? (
          <Badge variant="outline" className="text-xs">
            {role.playbook.name}
          </Badge>
        ) : (
          <span className="text-xs text-muted-foreground italic">Global</span>
        )
      ),
    },
  ];

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-muted-foreground">Loading business roles...</div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-destructive">Failed to load business roles</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold">Business Roles</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage organizational roles for approval workflows
          </p>
        </div>
        <Button className="h-9 text-sm gap-2">
          <Plus className="h-4 w-4" />
          New Role
        </Button>
      </div>

      {/* Table */}
      <LinearTable
        data={businessRoles}
        columns={columns}
        searchFields={['code', 'name', 'description', 'category']}
      />
    </div>
  );
};


