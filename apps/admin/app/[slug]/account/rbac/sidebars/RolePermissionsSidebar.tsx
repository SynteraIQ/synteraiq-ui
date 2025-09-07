'use client';

import { useRBAC } from '@/src/providers/RBACContext';
import { Card, Badge } from '@synteraiq/design-system';
import { Shield, Check } from 'lucide-react';

export function RolePermissionsSidebar() {
  const { selectedRole, permissions } = useRBAC();

  if (!selectedRole) {
    return (
      <div className="p-4 text-center text-sm text-muted-foreground">
        Select a role to view permissions
      </div>
    );
  }

  // Group permissions by resource
  const groupedPermissions = permissions.reduce((acc, perm) => {
    if (!acc[perm.resource]) {
      acc[perm.resource] = [];
    }
    acc[perm.resource].push(perm);
    return acc;
  }, {} as Record<string, typeof permissions>);

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Shield className="h-4 w-4 text-primary" />
        <h3 className="font-medium">Role Permissions</h3>
      </div>

      {/* Permission Summary */}
      <Card className="p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Total Permissions</span>
          <Badge variant="secondary" className="text-xs">
            {selectedRole.permissions.length}
          </Badge>
        </div>
      </Card>

      {/* Permissions by Resource */}
      <div className="space-y-3">
        <h4 className="text-xs font-medium text-muted-foreground">Permissions by Resource</h4>
        {Object.entries(groupedPermissions).map(([resource, perms]) => {
          const rolePermissions = perms.filter(p => 
            selectedRole.permissions.includes(p.id)
          );
          
          if (rolePermissions.length === 0) return null;

          return (
            <Card key={resource} className="p-3">
              <h5 className="text-xs font-medium mb-2 flex items-center justify-between">
                {resource}
                <Badge variant="outline" className="text-xs">
                  {rolePermissions.length}/{perms.length}
                </Badge>
              </h5>
              <div className="space-y-1">
                {rolePermissions.map((perm) => (
                  <div 
                    key={perm.id} 
                    className="flex items-center gap-2 text-xs py-1"
                  >
                    <Check className="h-3 w-3 text-green-600" />
                    <span>{perm.action}</span>
                    <span className="text-muted-foreground">- {perm.description}</span>
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}