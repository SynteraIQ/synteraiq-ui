'use client';

import { useRBAC } from '@/src/providers/RBACContext';
import { Badge, Card } from '@synteraiq/design-system';
import { Shield, Check, X } from 'lucide-react';

export function UserPermissionsSidebar() {
  const { selectedUser, permissions } = useRBAC();

  if (!selectedUser) {
    return (
      <div className="p-4 text-center text-sm text-muted-foreground">
        Select a user to view permissions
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
        <h3 className="font-medium">User Permissions</h3>
      </div>

      {/* Roles */}
      <Card className="p-3">
        <h4 className="text-xs font-medium text-muted-foreground mb-2">Assigned Roles</h4>
        <div className="flex flex-wrap gap-2">
          {selectedUser.roles.length > 0 ? (
            selectedUser.roles.map((role) => (
              <Badge key={role} variant="secondary" className="text-xs">
                {role}
              </Badge>
            ))
          ) : (
            <span className="text-xs text-muted-foreground">No roles assigned</span>
          )}
        </div>
      </Card>

      {/* Permissions by Resource */}
      <div className="space-y-3">
        <h4 className="text-xs font-medium text-muted-foreground">Effective Permissions</h4>
        {Object.entries(groupedPermissions).map(([resource, perms]) => (
          <Card key={resource} className="p-3">
            <h5 className="text-xs font-medium mb-2">{resource}</h5>
            <div className="space-y-1">
              {perms.map((perm) => {
                // Mock: Check if user has this permission
                const hasPermission = Math.random() > 0.5;
                return (
                  <div 
                    key={perm.id} 
                    className="flex items-center justify-between text-xs py-1"
                  >
                    <span className="text-muted-foreground">{perm.action}</span>
                    {hasPermission ? (
                      <Check className="h-3 w-3 text-green-600" />
                    ) : (
                      <X className="h-3 w-3 text-muted-foreground/50" />
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}