'use client';

import { useRBAC } from '@/src/providers/RBACContext';
import { Card } from '@synteraiq/design-system';
import { Building, User, Users, Calendar } from 'lucide-react';

export function DepartmentDetailsSidebar() {
  const { selectedDepartment } = useRBAC();

  if (!selectedDepartment) {
    return (
      <div className="p-4 text-center text-sm text-muted-foreground">
        Select a department to view details
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Department Header */}
      <div className="flex items-start gap-3">
        <Building className="h-5 w-5 text-primary mt-0.5" />
        <div className="flex-1">
          <h3 className="font-medium">{selectedDepartment.name}</h3>
        </div>
      </div>

      {/* Description */}
      <Card className="p-3">
        <h4 className="text-xs font-medium text-muted-foreground mb-2">Description</h4>
        <p className="text-sm">{selectedDepartment.description}</p>
      </Card>

      {/* Department Info */}
      <Card className="p-3 space-y-2">
        <h4 className="text-xs font-medium text-muted-foreground">Department Information</h4>
        {selectedDepartment.manager_name && (
          <div className="flex items-center gap-2 text-sm">
            <User className="h-3 w-3 text-muted-foreground" />
            <span>Manager: {selectedDepartment.manager_name}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-sm">
          <Users className="h-3 w-3 text-muted-foreground" />
          <span>{selectedDepartment.user_count} team members</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Calendar className="h-3 w-3 text-muted-foreground" />
          <span>Created {new Date(selectedDepartment.created_at).toLocaleDateString()}</span>
        </div>
      </Card>
    </div>
  );
}