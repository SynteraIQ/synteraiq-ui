'use client';

import { useState, useEffect } from 'react';
import { Button, Input, Label, Textarea, Card, Badge, Header, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import { Save, Shield } from 'lucide-react';
import { useRBAC } from '@/src/providers/RBACContext';
import { useCreateRole } from '@/src/features/rbac/api/useCreateRole';
import { useFetchPermissions } from '@/src/features/rbac/api/useFetchPermissions';

// Group permissions by resource for better organization
const groupPermissionsByResource = (permissions: any[]) => {
  const grouped: Record<string, any[]> = {};
  permissions.forEach(permission => {
    if (!grouped[permission.resource]) {
      grouped[permission.resource] = [];
    }
    grouped[permission.resource].push(permission);
  });
  return grouped;
};

export function CreateRoleView() {
  const { setPermissions } = useRBAC();
  const { updateActiveView } = useIqPanel();
  const createRole = useCreateRole();
  const { data: fetchedPermissions } = useFetchPermissions();
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permission_ids: [] as string[],
  });

  useEffect(() => {
    if (fetchedPermissions) {
      setPermissions(fetchedPermissions);
    }
  }, [fetchedPermissions, setPermissions]);

  const handleBack = () => {
    updateActiveView('roles');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await createRole.mutateAsync(formData);
      handleBack();
    } catch (error) {
      console.error('Failed to create role:', error);
    }
  };

  const togglePermission = (permissionId: string) => {
    setFormData(prev => ({
      ...prev,
      permission_ids: prev.permission_ids.includes(permissionId)
        ? prev.permission_ids.filter(id => id !== permissionId)
        : [...prev.permission_ids, permissionId]
    }));
  };

  const groupedPermissions = groupPermissionsByResource(fetchedPermissions || []);

  return (
    <IQPanelView>
      <Header
        backButton
        onBack={handleBack}
        title="Create New Role"
        description="Define permissions and access levels"
        icon={<Shield className="h-4 w-4 text-blue-600" />}
      />

      {/* Form */}
      <div className="flex-1 overflow-auto px-6 py-6">
        <form onSubmit={handleSubmit} className="max-w-3xl">
          <div className="space-y-6">
            {/* Basic Info */}
            <Card className="p-6">
              <h3 className="text-sm font-medium mb-4">Role Information</h3>
              <div className="grid gap-4">
                <div>
                  <Label htmlFor="name" className="text-xs">Role Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="h-9 mt-1"
                    placeholder="e.g., Project Manager"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description" className="text-xs">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="mt-1 min-h-[80px]"
                    placeholder="Describe the role's responsibilities..."
                    required
                  />
                </div>
              </div>
            </Card>

            {/* Permissions */}
            <Card className="p-6">
              <h3 className="text-sm font-medium mb-4">Permissions</h3>
              <div className="space-y-4">
                {Object.entries(groupedPermissions).map(([resource, permissions]) => (
                  <div key={resource} className="border rounded-lg p-4">
                    <h4 className="text-xs font-medium mb-3 flex items-center gap-2">
                      <Shield className="h-3 w-3" />
                      {resource}
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {permissions.map((permission: any) => (
                        <label
                          key={permission.id}
                          className="flex items-center gap-2 cursor-pointer hover:bg-muted/50 p-2 rounded"
                        >
                          <input
                            type="checkbox"
                            checked={formData.permission_ids.includes(permission.id)}
                            onChange={() => togglePermission(permission.id)}
                            className="h-4 w-4"
                          />
                          <div className="flex-1">
                            <div className="text-xs font-medium">{permission.action}</div>
                            <div className="text-xs text-muted-foreground">{permission.name}</div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Actions */}
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={handleBack} size="sm">
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={createRole.isPending}>
                <Save className="h-4 w-4 mr-1" />
                {createRole.isPending ? 'Creating...' : 'Create Role'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </IQPanelView>
  );
}