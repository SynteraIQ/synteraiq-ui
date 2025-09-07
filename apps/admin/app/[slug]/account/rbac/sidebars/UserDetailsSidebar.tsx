'use client';

import { useRBAC } from '@/src/providers/RBACContext';
import { Badge, Card } from '@synteraiq/design-system';
import { User, Mail, Building, Shield, Calendar, Clock } from 'lucide-react';

export function UserDetailsSidebar() {
  const { selectedUser } = useRBAC();

  if (!selectedUser) {
    return (
      <div className="p-4 text-center text-sm text-muted-foreground">
        Select a user to view details
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* User Avatar and Name */}
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
          <span className="text-lg font-medium text-primary">
            {selectedUser.first_name[0]}{selectedUser.last_name[0]}
          </span>
        </div>
        <div>
          <h3 className="font-medium">
            {selectedUser.first_name} {selectedUser.last_name}
          </h3>
          {selectedUser.is_active ? (
            <Badge variant="secondary" className="h-5 text-xs mt-1">Active</Badge>
          ) : (
            <Badge variant="outline" className="h-5 text-xs mt-1">Inactive</Badge>
          )}
        </div>
      </div>

      {/* Contact Information */}
      <Card className="p-3 space-y-2">
        <h4 className="text-xs font-medium text-muted-foreground">Contact Information</h4>
        <div className="flex items-center gap-2 text-sm">
          <Mail className="h-3 w-3 text-muted-foreground" />
          <span>{selectedUser.email}</span>
        </div>
      </Card>

      {/* Organization */}
      <Card className="p-3 space-y-2">
        <h4 className="text-xs font-medium text-muted-foreground">Organization</h4>
        {selectedUser.department_name && (
          <div className="flex items-center gap-2 text-sm">
            <Building className="h-3 w-3 text-muted-foreground" />
            <span>{selectedUser.department_name}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-sm">
          <Shield className="h-3 w-3 text-muted-foreground" />
          <span>{selectedUser.roles.join(', ') || 'No roles assigned'}</span>
        </div>
      </Card>

      {/* Activity */}
      <Card className="p-3 space-y-2">
        <h4 className="text-xs font-medium text-muted-foreground">Activity</h4>
        <div className="flex items-center gap-2 text-sm">
          <Calendar className="h-3 w-3 text-muted-foreground" />
          <span>Joined {new Date(selectedUser.created_at).toLocaleDateString()}</span>
        </div>
        {selectedUser.last_login && (
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-3 w-3 text-muted-foreground" />
            <span>Last login {new Date(selectedUser.last_login).toLocaleDateString()}</span>
          </div>
        )}
      </Card>
    </div>
  );
}