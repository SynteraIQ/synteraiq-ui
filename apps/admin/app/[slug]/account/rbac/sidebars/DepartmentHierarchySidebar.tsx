'use client';

import { useRBAC } from '@/src/providers/RBACContext';
import { Card } from '@synteraiq/design-system';
import { Building, ChevronRight } from 'lucide-react';

export function DepartmentHierarchySidebar() {
  const { selectedDepartment, departments } = useRBAC();

  if (!selectedDepartment) {
    return (
      <div className="p-4 text-center text-sm text-muted-foreground">
        Select a department to view hierarchy
      </div>
    );
  }

  // Find parent and children
  const parent = departments.find(d => d.id === selectedDepartment.parent_id);
  const children = departments.filter(d => d.parent_id === selectedDepartment.id);
  const siblings = departments.filter(d => 
    d.parent_id === selectedDepartment.parent_id && d.id !== selectedDepartment.id
  );

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Building className="h-4 w-4 text-primary" />
        <h3 className="font-medium">Department Hierarchy</h3>
      </div>

      {/* Parent Department */}
      {parent && (
        <div>
          <h4 className="text-xs font-medium text-muted-foreground mb-2">Parent Department</h4>
          <Card className="p-3">
            <div className="flex items-center gap-2">
              <Building className="h-3 w-3 text-muted-foreground" />
              <span className="text-sm">{parent.name}</span>
            </div>
          </Card>
        </div>
      )}

      {/* Current Department */}
      <div>
        <h4 className="text-xs font-medium text-muted-foreground mb-2">Current Department</h4>
        <Card className="p-3 bg-primary/5 border-primary/20">
          <div className="flex items-center gap-2">
            <Building className="h-3 w-3 text-primary" />
            <span className="text-sm font-medium">{selectedDepartment.name}</span>
          </div>
        </Card>
      </div>

      {/* Child Departments */}
      {children.length > 0 && (
        <div>
          <h4 className="text-xs font-medium text-muted-foreground mb-2">Sub-departments</h4>
          <div className="space-y-2">
            {children.map(child => (
              <Card key={child.id} className="p-3">
                <div className="flex items-center gap-2">
                  <ChevronRight className="h-3 w-3 text-muted-foreground" />
                  <Building className="h-3 w-3 text-muted-foreground" />
                  <span className="text-sm">{child.name}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Sibling Departments */}
      {siblings.length > 0 && (
        <div>
          <h4 className="text-xs font-medium text-muted-foreground mb-2">Sibling Departments</h4>
          <div className="space-y-2">
            {siblings.map(sibling => (
              <Card key={sibling.id} className="p-3">
                <div className="flex items-center gap-2">
                  <Building className="h-3 w-3 text-muted-foreground" />
                  <span className="text-sm">{sibling.name}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}