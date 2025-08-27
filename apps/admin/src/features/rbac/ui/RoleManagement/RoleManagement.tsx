'use client';

import React, { useState } from 'react';
import { 
  Button,
  Card,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Badge,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Textarea,
  cn
} from '@synteraiq/design-system';
import { 
  UserPlus, 
  Edit, 
  Trash2, 
  Copy, 
  Shield, 
  Users,
  Search,
  MoreHorizontal,
  AlertTriangle
} from 'lucide-react';
import { useFetchRoles } from '../../api/useFetchRoles';
import { useCreateRole, useUpdateRole, useDeleteRole, useCloneRole } from '../../api/useMutateRole';
import { Role, CreateRoleRequest, ROLE_TEMPLATES } from '../../model/types';

interface RoleManagementProps {
  className?: string;
}

export function RoleManagement({ className }: RoleManagementProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Role['category'] | 'all'>('all');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  
  // Form state
  const [formData, setFormData] = useState<CreateRoleRequest>({
    name: '',
    description: '',
    category: 'operational',
    permissions: [],
    hierarchy_level: 4
  });

  // API hooks
  const { data: roles, isLoading: rolesLoading, error: rolesError } = useFetchRoles({
    category: selectedCategory === 'all' ? undefined : selectedCategory,
    include_user_count: true
  });
  
  const createRoleMutation = useCreateRole();
  const updateRoleMutation = useUpdateRole();
  const deleteRoleMutation = useDeleteRole();
  const cloneRoleMutation = useCloneRole();

  // Filter roles based on search query
  const filteredRoles = roles?.filter(role => 
    role.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    role.description.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const handleCreateRole = async () => {
    try {
      await createRoleMutation.mutateAsync(formData);
      setShowCreateDialog(false);
      resetForm();
    } catch (error) {
      console.error('Failed to create role:', error);
    }
  };

  const handleUpdateRole = async () => {
    if (!selectedRole) return;
    
    try {
      await updateRoleMutation.mutateAsync({
        id: selectedRole.id,
        ...formData
      });
      setShowEditDialog(false);
      setSelectedRole(null);
      resetForm();
    } catch (error) {
      console.error('Failed to update role:', error);
    }
  };

  const handleDeleteRole = async () => {
    if (!selectedRole) return;
    
    try {
      await deleteRoleMutation.mutateAsync(selectedRole.id);
      setShowDeleteDialog(false);
      setSelectedRole(null);
    } catch (error) {
      console.error('Failed to delete role:', error);
    }
  };

  const handleCloneRole = async (role: Role) => {
    try {
      await cloneRoleMutation.mutateAsync({
        role_id: role.id,
        new_name: `${role.name} (Copy)`,
        new_description: `Cloned from ${role.name}`
      });
    } catch (error) {
      console.error('Failed to clone role:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      category: 'operational',
      permissions: [],
      hierarchy_level: 4
    });
  };

  const openEditDialog = (role: Role) => {
    setSelectedRole(role);
    setFormData({
      name: role.name,
      description: role.description,
      category: role.category,
      permissions: role.permissions,
      hierarchy_level: role.hierarchy_level
    });
    setShowEditDialog(true);
  };

  const openDeleteDialog = (role: Role) => {
    setSelectedRole(role);
    setShowDeleteDialog(true);
  };

  const getCategoryColor = (category: Role['category']) => {
    const colors = {
      'executive': 'bg-purple-100 text-purple-700 dark:bg-purple-950/20 dark:text-purple-400',
      'management': 'bg-blue-100 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400',
      'operational': 'bg-green-100 text-green-700 dark:bg-green-950/20 dark:text-green-400',
      'admin': 'bg-orange-100 text-orange-700 dark:bg-orange-950/20 dark:text-orange-400'
    };
    return colors[category];
  };

  const getHierarchyLabel = (level: number) => {
    const labels = {
      1: 'Level 1 (Highest)',
      2: 'Level 2',
      3: 'Level 3',
      4: 'Level 4',
      5: 'Level 5 (Lowest)'
    };
    return labels[level as keyof typeof labels] || `Level ${level}`;
  };

  if (rolesError) {
    return (
      <div className="p-6 text-center">
        <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Failed to Load Roles</h3>
        <p className="text-muted-foreground">There was an error loading the roles data.</p>
      </div>
    );
  }

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Role Management</h2>
          <p className="text-sm text-muted-foreground">
            Manage roles and their permissions across the organization
          </p>
        </div>
        
        <Button
          onClick={() => setShowCreateDialog(true)}
          className="gap-2"
          disabled={createRoleMutation.isPending}
        >
          <UserPlus className="h-4 w-4" />
          Add Role
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search roles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        
        <Select value={selectedCategory} onValueChange={(value: string) => setSelectedCategory(value as Role['category'] | 'all')}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="executive">Executive</SelectItem>
            <SelectItem value="management">Management</SelectItem>
            <SelectItem value="operational">Operational</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Roles Grid */}
      {rolesLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="p-6 animate-pulse">
              <div className="h-4 bg-muted rounded mb-2" />
              <div className="h-3 bg-muted rounded w-2/3 mb-4" />
              <div className="flex gap-2 mb-4">
                <div className="h-6 bg-muted rounded w-16" />
                <div className="h-6 bg-muted rounded w-12" />
              </div>
              <div className="h-3 bg-muted rounded" />
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredRoles.map((role) => (
            <Card key={role.id} className="p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="h-4 w-4 text-muted-foreground" />
                    <h3 className="font-semibold">{role.name}</h3>
                    {role.is_system_role && (
                      <Badge variant="outline" className="text-xs">
                        System
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {role.description}
                  </p>
                </div>
                
                <div className="flex items-center gap-1 ml-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCloneRole(role)}
                    disabled={cloneRoleMutation.isPending}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEditDialog(role)}
                    disabled={updateRoleMutation.isPending}
                  >
                    <Edit className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openDeleteDialog(role)}
                    disabled={deleteRoleMutation.isPending || role.is_system_role}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Badge className={getCategoryColor(role.category)}>
                    {role.category}
                  </Badge>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Users className="h-3 w-3" />
                    {role.user_count} users
                  </div>
                </div>
                
                <div className="text-xs text-muted-foreground">
                  {getHierarchyLabel(role.hierarchy_level)}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {filteredRoles.length === 0 && !rolesLoading && (
        <div className="text-center py-12">
          <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Roles Found</h3>
          <p className="text-muted-foreground mb-4">
            {searchQuery || selectedCategory !== 'all' 
              ? 'No roles match your current filters.' 
              : 'Start by creating your first role.'
            }
          </p>
          {!searchQuery && selectedCategory === 'all' && (
            <Button onClick={() => setShowCreateDialog(true)} className="gap-2">
              <UserPlus className="h-4 w-4" />
              Create First Role
            </Button>
          )}
        </div>
      )}

      {/* Create Role Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Role</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Role Name</label>
              <Input
                placeholder="Enter role name..."
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Description</label>
              <Textarea
                placeholder="Describe the role's purpose..."
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Category</label>
                <Select 
                  value={formData.category} 
                  onValueChange={(value: string) => 
                    setFormData(prev => ({ ...prev, category: value as Role['category'] }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="executive">Executive</SelectItem>
                    <SelectItem value="management">Management</SelectItem>
                    <SelectItem value="operational">Operational</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">Hierarchy Level</label>
                <Select 
                  value={String(formData.hierarchy_level)} 
                  onValueChange={(value) => 
                    setFormData(prev => ({ ...prev, hierarchy_level: Number(value) }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Level 1 (Highest)</SelectItem>
                    <SelectItem value="2">Level 2</SelectItem>
                    <SelectItem value="3">Level 3</SelectItem>
                    <SelectItem value="4">Level 4</SelectItem>
                    <SelectItem value="5">Level 5 (Lowest)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleCreateRole}
              disabled={!formData.name || !formData.description || createRoleMutation.isPending}
            >
              {createRoleMutation.isPending ? 'Creating...' : 'Create Role'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Role Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Role</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Role Name</label>
              <Input
                placeholder="Enter role name..."
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Description</label>
              <Textarea
                placeholder="Describe the role's purpose..."
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Category</label>
                <Select 
                  value={formData.category} 
                  onValueChange={(value: string) => 
                    setFormData(prev => ({ ...prev, category: value as Role['category'] }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="executive">Executive</SelectItem>
                    <SelectItem value="management">Management</SelectItem>
                    <SelectItem value="operational">Operational</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">Hierarchy Level</label>
                <Select 
                  value={String(formData.hierarchy_level)} 
                  onValueChange={(value) => 
                    setFormData(prev => ({ ...prev, hierarchy_level: Number(value) }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Level 1 (Highest)</SelectItem>
                    <SelectItem value="2">Level 2</SelectItem>
                    <SelectItem value="3">Level 3</SelectItem>
                    <SelectItem value="4">Level 4</SelectItem>
                    <SelectItem value="5">Level 5 (Lowest)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleUpdateRole}
              disabled={!formData.name || !formData.description || updateRoleMutation.isPending}
            >
              {updateRoleMutation.isPending ? 'Updating...' : 'Update Role'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Role Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Role</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <p className="text-muted-foreground">
              Are you sure you want to delete the role "<strong>{selectedRole?.name}</strong>"? 
              This action cannot be undone.
            </p>
            
            {selectedRole && selectedRole.user_count > 0 && (
              <div className="p-3 bg-destructive/10 rounded-lg border border-destructive/20">
                <p className="text-sm text-destructive font-medium">
                  ⚠️ This role is assigned to {selectedRole.user_count} user(s)
                </p>
                <p className="text-xs text-destructive/80 mt-1">
                  Users with this role will lose their permissions. Consider reassigning them first.
                </p>
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive"
              onClick={handleDeleteRole}
              disabled={deleteRoleMutation.isPending}
            >
              {deleteRoleMutation.isPending ? 'Deleting...' : 'Delete Role'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}