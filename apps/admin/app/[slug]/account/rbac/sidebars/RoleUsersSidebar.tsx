'use client';

import { useRBAC } from '@/src/providers/RBACContext';
import { Card, Badge } from '@synteraiq/design-system';
import { Users, Mail, Building } from 'lucide-react';

export function RoleUsersSidebar() {
  const { selectedRole, users } = useRBAC();

  if (!selectedRole) {
    return (
      <div className="p-4 text-center text-sm text-muted-foreground">
        Select a role to view assigned users
      </div>
    );
  }

  // Filter users who have this role
  const usersWithRole = users.filter(user => 
    user.roles.includes(selectedRole.name.toLowerCase().replace(' ', '_'))
  );

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Users className="h-4 w-4 text-primary" />
        <h3 className="font-medium">Users with this Role</h3>
      </div>

      {/* User Count */}
      <Card className="p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Total Users</span>
          <Badge variant="secondary" className="text-xs">
            {usersWithRole.length}
          </Badge>
        </div>
      </Card>

      {/* User List */}
      <div className="space-y-2">
        {usersWithRole.length === 0 ? (
          <div className="text-center py-4 text-xs text-muted-foreground">
            No users assigned to this role
          </div>
        ) : (
          usersWithRole.map((user) => (
            <Card key={user.id} className="p-3">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-xs font-medium text-primary">
                    {user.first_name[0]}{user.last_name[0]}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    {user.first_name} {user.last_name}
                  </p>
                  <div className="flex items-center gap-3 mt-0.5">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Mail className="h-3 w-3" />
                      {user.email}
                    </div>
                    {user.department_name && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Building className="h-3 w-3" />
                        {user.department_name}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}