'use client';

import { useRBAC } from '@/src/providers/RBACContext';
import { Card, Badge } from '@synteraiq/design-system';
import { Users, Mail } from 'lucide-react';

export function DepartmentUsersSidebar() {
  const { selectedDepartment, users } = useRBAC();

  if (!selectedDepartment) {
    return (
      <div className="p-4 text-center text-sm text-muted-foreground">
        Select a department to view members
      </div>
    );
  }

  // Filter users in this department
  const departmentUsers = users.filter(user => 
    user.department_id === selectedDepartment.id
  );

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Users className="h-4 w-4 text-primary" />
        <h3 className="font-medium">Department Members</h3>
      </div>

      {/* Member Count */}
      <Card className="p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Total Members</span>
          <Badge variant="secondary" className="text-xs">
            {departmentUsers.length}
          </Badge>
        </div>
      </Card>

      {/* Members List */}
      <div className="space-y-2">
        {departmentUsers.length === 0 ? (
          <div className="text-center py-4 text-xs text-muted-foreground">
            No members in this department
          </div>
        ) : (
          departmentUsers.map((user) => (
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
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                    <Mail className="h-3 w-3" />
                    {user.email}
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