'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, Card, Badge } from '@synteraiq/design-system';
import { Shield, Lock, Unlock } from 'lucide-react';
import type { Role } from '@synteraiq/compliance-iq';

interface ViewRolePermissionsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role: Role | null;
}

export function ViewRolePermissionsDialog({ open, onOpenChange, role }: ViewRolePermissionsDialogProps) {
  if (!role) return null;

  const permissions = role.permissions || [];

  const groupedPermissions: Record<string, string[]> = {};
  permissions.forEach((permission) => {
    const [module, action] = permission.split(':');
    if (action) {
      if (!groupedPermissions[module]) {
        groupedPermissions[module] = [];
      }
      groupedPermissions[module].push(action);
    } else {
      if (!groupedPermissions['general']) {
        groupedPermissions['general'] = [];
      }
      groupedPermissions['general'].push(permission);
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Role Permissions</DialogTitle>
          <DialogDescription>
            View permissions for {role.name} (read-only)
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">{role.name}</p>
              {role.slug && (
                <p className="text-xs text-muted-foreground font-mono">{role.slug}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Permissions ({permissions.length})
            </h4>
            {permissions.length > 0 ? (
              <div className="space-y-2">
                {Object.entries(groupedPermissions).map(([module, actions]) => (
                  <Card key={module} className="p-3">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Lock className="h-3 w-3 text-muted-foreground" />
                        <p className="text-xs font-medium capitalize">
                          {module.replace(/_/g, ' ')}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1 ml-5">
                        {actions.map((action, index) => (
                          <Badge
                            key={index}
                            variant="outline"
                            className="text-xs px-2 py-0.5"
                          >
                            {action.replace(/_/g, ' ')}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-4">
                <div className="flex flex-col items-center text-center">
                  <Unlock className="h-8 w-8 text-muted-foreground/30 mb-2" />
                  <p className="text-xs text-muted-foreground">
                    No permissions assigned
                  </p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
