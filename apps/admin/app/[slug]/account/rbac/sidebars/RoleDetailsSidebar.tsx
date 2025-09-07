'use client';

import { useRBAC } from '@/src/providers/RBACContext';
import { Badge, Card } from '@synteraiq/design-system';
import { Shield, Lock, Calendar, Users } from 'lucide-react';

export function RoleDetailsSidebar() {
  const { selectedRole } = useRBAC();

  if (!selectedRole) {
    return (
      <div className="p-4 text-center text-sm text-muted-foreground">
        Select a role to view details
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Role Header */}
      <div className="flex items-start gap-3">
        <Shield className="h-5 w-5 text-primary mt-0.5" />
        <div className="flex-1">
          <h3 className="font-medium">{selectedRole.name}</h3>
          {selectedRole.is_system && (
            <Badge variant="secondary" className="h-5 text-xs mt-1">
              <Lock className="h-3 w-3 mr-1" />
              System Role
            </Badge>
          )}
        </div>
      </div>

      {/* Description */}
      <Card className="p-3">
        <h4 className="text-xs font-medium text-muted-foreground mb-2">Description</h4>
        <p className="text-sm">{selectedRole.description}</p>
      </Card>

      {/* Statistics */}
      <Card className="p-3 space-y-2">
        <h4 className="text-xs font-medium text-muted-foreground">Statistics</h4>
        <div className="flex items-center gap-2 text-sm">
          <Users className="h-3 w-3 text-muted-foreground" />
          <span>{selectedRole.user_count} users assigned</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Shield className="h-3 w-3 text-muted-foreground" />
          <span>{selectedRole.permissions.length} permissions</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Calendar className="h-3 w-3 text-muted-foreground" />
          <span>Created {new Date(selectedRole.created_at).toLocaleDateString()}</span>
        </div>
      </Card>

      {/* System Role Warning */}
      {selectedRole.is_system && (
        <Card className="p-3 bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800">
          <div className="flex items-start gap-2">
            <Lock className="h-4 w-4 text-amber-600 mt-0.5" />
            <div className="text-xs">
              <p className="font-medium text-amber-900 dark:text-amber-100">System Role</p>
              <p className="text-amber-700 dark:text-amber-300 mt-1">
                This is a system-defined role and cannot be modified or deleted.
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}