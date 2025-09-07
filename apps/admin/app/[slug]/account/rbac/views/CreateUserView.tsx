'use client';

import { useState } from 'react';
import { Button, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Card, Header, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import { Save, UserPlus } from 'lucide-react';
import { useRBAC } from '@/src/providers/RBACContext';
import { useCreateUser } from '@/src/features/rbac/api/useCreateUser';

export function CreateUserView() {
  const { departments, roles } = useRBAC();
  const { updateActiveView } = useIqPanel();
  const createUser = useCreateUser();
  
  const [formData, setFormData] = useState({
    email: '',
    first_name: '',
    last_name: '',
    department_id: '',
    role_ids: [] as string[],
    send_invite: true,
  });

  const handleBack = () => {
    updateActiveView('users');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await createUser.mutateAsync(formData);
      handleBack();
    } catch (error) {
      console.error('Failed to create user:', error);
    }
  };

  return (
    <IQPanelView>
      <Header
        backButton
        onBack={handleBack}
        title="Add New User"
        description="Invite a team member to the workspace"
        icon={<UserPlus className="h-4 w-4 text-blue-600" />}
      />

      {/* Form */}
      <div className="flex-1 overflow-auto px-6 py-6">
        <form onSubmit={handleSubmit} className="max-w-2xl">
          <Card className="p-6">
            <div className="grid gap-4">
              {/* Name Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="first_name" className="text-xs">First Name</Label>
                  <Input
                    id="first_name"
                    value={formData.first_name}
                    onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                    className="h-9 mt-1"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="last_name" className="text-xs">Last Name</Label>
                  <Input
                    id="last_name"
                    value={formData.last_name}
                    onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                    className="h-9 mt-1"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <Label htmlFor="email" className="text-xs">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="h-9 mt-1"
                  placeholder="user@company.com"
                  required
                />
              </div>

              {/* Department */}
              <div>
                <Label htmlFor="department" className="text-xs">Department</Label>
                <Select
                  value={formData.department_id}
                  onValueChange={(value) => setFormData({ ...formData, department_id: value })}
                >
                  <SelectTrigger className="h-9 mt-1">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Role */}
              <div>
                <Label htmlFor="role" className="text-xs">Role</Label>
                <Select
                  value={formData.role_ids[0] || ''}
                  onValueChange={(value) => setFormData({ ...formData, role_ids: [value] })}
                >
                  <SelectTrigger className="h-9 mt-1">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => (
                      <SelectItem key={role.id} value={role.id}>
                        {role.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Send Invite Checkbox */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="send_invite"
                  checked={formData.send_invite}
                  onChange={(e) => setFormData({ ...formData, send_invite: e.target.checked })}
                  className="h-4 w-4"
                />
                <Label htmlFor="send_invite" className="text-xs font-normal cursor-pointer">
                  Send invitation email to user
                </Label>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 mt-6 pt-6 border-t">
              <Button variant="outline" onClick={handleBack} size="sm">
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={createUser.isPending}>
                <Save className="h-4 w-4 mr-1" />
                {createUser.isPending ? 'Creating...' : 'Create User'}
              </Button>
            </div>
          </Card>
        </form>
      </div>
    </IQPanelView>
  );
}