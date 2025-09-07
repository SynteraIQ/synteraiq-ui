'use client';

import { useState } from 'react';
import { Button, Input, Label, Textarea, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Card, Header, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import { Save, Building } from 'lucide-react';
import { useRBAC } from '@/src/providers/RBACContext';
import { useCreateDepartment } from '@/src/features/rbac/api/useCreateDepartment';

export function CreateDepartmentView() {
  const { departments, users } = useRBAC();
  const { updateActiveView } = useIqPanel();
  const createDepartment = useCreateDepartment();
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    parent_id: '',
    manager_id: '',
  });

  const handleBack = () => {
    updateActiveView('departments');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await createDepartment.mutateAsync(formData);
      handleBack();
    } catch (error) {
      console.error('Failed to create department:', error);
    }
  };

  return (
    <IQPanelView>
      <Header
        backButton
        onBack={handleBack}
        title="Create Department"
        description="Set up a new organizational unit"
        icon={<Building className="h-4 w-4 text-blue-600" />}
      />

      {/* Form */}
      <div className="flex-1 overflow-auto px-6 py-6">
        <form onSubmit={handleSubmit} className="max-w-2xl">
          <Card className="p-6">
            <div className="grid gap-4">
              {/* Department Name */}
              <div>
                <Label htmlFor="name" className="text-xs">Department Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="h-9 mt-1"
                  placeholder="e.g., Engineering, Sales, Marketing"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <Label htmlFor="description" className="text-xs">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="mt-1 min-h-[80px]"
                  placeholder="Describe the department's role and responsibilities..."
                  required
                />
              </div>

              {/* Parent Department */}
              <div>
                <Label htmlFor="parent" className="text-xs">Parent Department (Optional)</Label>
                <Select
                  value={formData.parent_id}
                  onValueChange={(value) => setFormData({ ...formData, parent_id: value })}
                >
                  <SelectTrigger className="h-9 mt-1">
                    <SelectValue placeholder="Select parent department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None (Top Level)</SelectItem>
                    {departments.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  Create a sub-department under an existing one
                </p>
              </div>

              {/* Department Manager */}
              <div>
                <Label htmlFor="manager" className="text-xs">Department Manager (Optional)</Label>
                <Select
                  value={formData.manager_id}
                  onValueChange={(value) => setFormData({ ...formData, manager_id: value })}
                >
                  <SelectTrigger className="h-9 mt-1">
                    <SelectValue placeholder="Select manager" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">No manager assigned</SelectItem>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.first_name} {user.last_name} ({user.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 mt-6 pt-6 border-t">
              <Button variant="outline" onClick={handleBack} size="sm">
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={createDepartment.isPending}>
                <Save className="h-4 w-4 mr-1" />
                {createDepartment.isPending ? 'Creating...' : 'Create Department'}
              </Button>
            </div>
          </Card>
        </form>
      </div>
    </IQPanelView>
  );
}