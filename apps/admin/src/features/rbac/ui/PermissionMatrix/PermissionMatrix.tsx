'use client';

import React, { useState, useEffect } from 'react';
import {
  Button,
  Card,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Badge,
  cn
} from '@synteraiq/design-system';
import {
  Save,
  RefreshCw,
  AlertTriangle,
  Shield,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Settings,
  Info
} from 'lucide-react';
import { useFetchRoles } from '../../api/useFetchRoles';
import { useUpdateRolePermissions } from '../../api/useMutateRole';
import { Role, ModuleType, ActionType, ROLE_TEMPLATES } from '../../model/types';

interface PermissionMatrixProps {
  className?: string;
}

// Permission definitions based on RBAC matrix
const PERMISSION_MODULES: Array<{
  module: ModuleType;
  label: string;
  description: string;
  actions: Array<{
    action: ActionType;
    label: string;
    description: string;
    requiresSpecialAccess?: boolean;
  }>;
}> = [
  {
    module: 'aop_management',
    label: 'AOP Management',
    description: 'Annual Operating Plan management and oversight',
    actions: [
      { action: 'read', label: 'View', description: 'View AOP data and reports' },
      { action: 'create', label: 'Create', description: 'Create new AOP entries' },
      { action: 'update', label: 'Edit', description: 'Modify existing AOP data' },
      { action: 'delete', label: 'Delete', description: 'Remove AOP entries' },
      { action: 'upload', label: 'Upload', description: 'Upload AOP files and data' },
      { action: 'export', label: 'Export', description: 'Export AOP reports' },
      { action: 'view_audit_trail', label: 'Audit Trail', description: 'View change history', requiresSpecialAccess: true }
    ]
  },
  {
    module: 'proposal_management',
    label: 'Proposal Management',
    description: 'Capital expenditure proposal creation and management',
    actions: [
      { action: 'read', label: 'View', description: 'View proposals' },
      { action: 'create', label: 'Create', description: 'Create new proposals' },
      { action: 'update', label: 'Edit', description: 'Modify proposals' },
      { action: 'delete', label: 'Delete', description: 'Delete proposals' },
      { action: 'submit', label: 'Submit', description: 'Submit proposals for approval' },
      { action: 'upload', label: 'Upload', description: 'Upload proposal attachments' },
      { action: 'export', label: 'Export', description: 'Export proposal data' },
      { action: 'view_audit_trail', label: 'Audit Trail', description: 'View proposal history', requiresSpecialAccess: true }
    ]
  },
  {
    module: 'approval_management',
    label: 'Approval Management',
    description: 'Proposal approval workflow and decisions',
    actions: [
      { action: 'read', label: 'View', description: 'View approval requests' },
      { action: 'approve', label: 'Approve', description: 'Approve proposals' },
      { action: 'reject', label: 'Reject', description: 'Reject proposals' },
      { action: 'hold', label: 'Hold', description: 'Put proposals on hold' },
      { action: 'view_audit_trail', label: 'Audit Trail', description: 'View approval history', requiresSpecialAccess: true }
    ]
  },
  {
    module: 'workflow_management',
    label: 'Workflow Management',
    description: 'Workflow configuration and monitoring',
    actions: [
      { action: 'read', label: 'View', description: 'View workflow status' },
      { action: 'view_audit_trail', label: 'Audit Trail', description: 'View workflow logs', requiresSpecialAccess: true }
    ]
  },
  {
    module: 'user_management',
    label: 'User Management',
    description: 'User account and access management',
    actions: [
      { action: 'read', label: 'View', description: 'View user accounts' },
      { action: 'create', label: 'Create', description: 'Create new users' },
      { action: 'update', label: 'Edit', description: 'Modify user accounts' },
      { action: 'delete', label: 'Delete', description: 'Remove user accounts' }
    ]
  }
];

export function PermissionMatrix({ className }: PermissionMatrixProps) {
  const [hasChanges, setHasChanges] = useState(false);
  const [permissionMatrix, setPermissionMatrix] = useState<Record<string, Record<string, boolean>>>({});
  const [selectedView, setSelectedView] = useState<'matrix' | 'summary'>('matrix');

  // Simple checkbox component
  const Checkbox = ({ checked, onCheckedChange, disabled }: { 
    checked: boolean; 
    onCheckedChange: (checked: boolean) => void;
    disabled?: boolean;
  }) => (
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onCheckedChange(e.target.checked)}
      disabled={disabled}
      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary disabled:opacity-50"
    />
  );

  // API hooks
  const { data: roles, isLoading: rolesLoading, error: rolesError } = useFetchRoles({
    include_permissions: true
  });
  const updatePermissionsMutation = useUpdateRolePermissions();

  // Initialize permission matrix from roles data
  useEffect(() => {
    if (roles) {
      const matrix: Record<string, Record<string, boolean>> = {};
      
      roles.forEach(role => {
        const roleKey = role.id;
        matrix[roleKey] = {};
        
        // Initialize all permissions to false
        PERMISSION_MODULES.forEach(module => {
          module.actions.forEach(action => {
            const permKey = `${module.module}.${action.action}`;
            matrix[roleKey][permKey] = false;
          });
        });
        
        // Set actual permissions from role data (mock implementation)
        // In real implementation, this would come from role.permissions
        const mockPermissions = getMockPermissionsForRole(role.name);
        Object.keys(mockPermissions).forEach(permKey => {
          matrix[roleKey][permKey] = mockPermissions[permKey];
        });
      });
      
      setPermissionMatrix(matrix);
    }
  }, [roles]);

  // Mock permission data based on RBAC matrix - replace with actual role.permissions in real implementation
  const getMockPermissionsForRole = (roleName: string): Record<string, boolean> => {
    const permissionMap: Record<string, Record<string, boolean>> = {
      'SPG Team/Assistant Admin': {
        'aop_management.read': true,
        'aop_management.create': true,
        'aop_management.update': true,
        'aop_management.delete': true,
        'aop_management.upload': true,
        'aop_management.export': true,
        'aop_management.view_audit_trail': true,
        'proposal_management.read': true,
        'proposal_management.create': true,
        'proposal_management.update': true,
        'proposal_management.delete': true,
        'proposal_management.upload': true,
        'proposal_management.export': true,
        'proposal_management.view_audit_trail': true,
        'user_management.read': true,
        'user_management.create': true,
        'user_management.update': true,
        'user_management.delete': true
      },
      'Initiator (Department)': {
        'aop_management.read': true,
        'proposal_management.read': true,
        'proposal_management.create': true,
        'proposal_management.update': true,
        'proposal_management.submit': true,
        'proposal_management.upload': true,
        'approval_management.read': true
      },
      'GM/VP/EVP': {
        'aop_management.read': true,
        'proposal_management.read': true,
        'approval_management.read': true,
        'approval_management.approve': true,
        'approval_management.reject': true,
        'approval_management.hold': true
      },
      'Deputy CEO': {
        'aop_management.read': true,
        'proposal_management.read': true,
        'approval_management.read': true,
        'approval_management.approve': true,
        'approval_management.reject': true,
        'approval_management.hold': true,
        'workflow_management.read': true,
        'workflow_management.view_audit_trail': true
      },
      'CEO': {
        'aop_management.read': true,
        'proposal_management.read': true,
        'approval_management.read': true,
        'approval_management.approve': true,
        'approval_management.reject': true,
        'approval_management.hold': true,
        'workflow_management.read': true,
        'workflow_management.view_audit_trail': true
      },
      'System Admin (IT)': {
        'aop_management.read': true,
        'aop_management.view_audit_trail': true,
        'proposal_management.read': true,
        'proposal_management.view_audit_trail': true,
        'approval_management.read': true,
        'approval_management.view_audit_trail': true,
        'workflow_management.read': true,
        'workflow_management.view_audit_trail': true,
        'user_management.read': true,
        'user_management.create': true,
        'user_management.update': true,
        'user_management.delete': true
      }
    };
    
    return permissionMap[roleName] || {};
  };

  const handlePermissionChange = (roleId: string, permissionKey: string, value: boolean) => {
    setPermissionMatrix(prev => ({
      ...prev,
      [roleId]: {
        ...prev[roleId],
        [permissionKey]: value
      }
    }));
    setHasChanges(true);
  };

  const handleSaveChanges = async () => {
    if (!roles) return;
    
    try {
      // Save changes for each role
      for (const role of roles) {
        const rolePermissions = permissionMatrix[role.id];
        if (rolePermissions) {
          // Convert permission matrix to role permissions format
          const permissions = Object.entries(rolePermissions)
            .filter(([_, hasPermission]) => hasPermission)
            .map(([permKey]) => {
              const [module, action] = permKey.split('.');
              return {
                id: `${role.id}-${permKey}`,
                module: module as ModuleType,
                resource: 'default',
                action: action as ActionType,
                access_level: 'full' as const,
                description: `${action} access for ${module}`
              };
            });

          await updatePermissionsMutation.mutateAsync({
            role_id: role.id,
            permissions,
            reason: 'Permission matrix update'
          });
        }
      }
      
      setHasChanges(false);
    } catch (error) {
      console.error('Failed to save permissions:', error);
    }
  };

  const getPermissionCount = (roleId: string) => {
    const rolePermissions = permissionMatrix[roleId] || {};
    return Object.values(rolePermissions).filter(Boolean).length;
  };

  const getRoleColor = (role: Role) => {
    const colors = {
      'executive': 'border-l-purple-500',
      'management': 'border-l-blue-500',
      'operational': 'border-l-green-500',
      'admin': 'border-l-orange-500'
    };
    return colors[role.category];
  };

  if (rolesError) {
    return (
      <div className="p-6 text-center">
        <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Failed to Load Permission Matrix</h3>
        <p className="text-muted-foreground">There was an error loading the permission data.</p>
      </div>
    );
  }

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Permission Matrix</h2>
          <p className="text-sm text-muted-foreground">
            Configure role-based access permissions across all modules
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Select value={selectedView} onValueChange={(value: string) => setSelectedView(value as 'matrix' | 'summary')}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="matrix">Matrix View</SelectItem>
              <SelectItem value="summary">Summary View</SelectItem>
            </SelectContent>
          </Select>
          
          {hasChanges && (
            <Button
              onClick={handleSaveChanges}
              disabled={updatePermissionsMutation.isPending}
              className="gap-2"
            >
              <Save className="h-4 w-4" />
              {updatePermissionsMutation.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          )}
        </div>
      </div>

      {/* Matrix View */}
      {selectedView === 'matrix' && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px]">
              <thead className="border-b bg-muted/50">
                <tr>
                  <th className="text-left p-4 font-semibold min-w-[200px] sticky left-0 bg-muted/50">
                    Permission
                  </th>
                  {roles?.map((role) => (
                    <th key={role.id} className="text-center p-4 font-semibold min-w-[120px]">
                      <div className="space-y-1">
                        <div className="flex items-center justify-center gap-1">
                          <Shield className="h-3 w-3" />
                          <span className="text-xs">{role.name}</span>
                        </div>
                        <Badge className={cn('text-xs', getRoleColor(role))}>
                          {getPermissionCount(role.id)} permissions
                        </Badge>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              
              <tbody>
                {PERMISSION_MODULES.map((module) => (
                  <React.Fragment key={module.module}>
                    {/* Module Header */}
                    <tr className="bg-muted/30">
                      <td colSpan={(roles?.length || 0) + 1} className="p-3 font-medium">
                        <div className="flex items-center gap-2">
                          <Settings className="h-4 w-4 text-muted-foreground" />
                          <span>{module.label}</span>
                          <span className="text-xs text-muted-foreground">
                            - {module.description}
                          </span>
                        </div>
                      </td>
                    </tr>
                    
                    {/* Permission Rows */}
                    {module.actions.map((action) => {
                      const permissionKey = `${module.module}.${action.action}`;
                      
                      return (
                        <tr key={permissionKey} className="border-b hover:bg-muted/20 transition-colors">
                          <td className="p-4 sticky left-0 bg-background">
                            <div className="flex items-center gap-2">
                              {action.requiresSpecialAccess ? (
                                <Lock className="h-3 w-3 text-amber-500" />
                              ) : (
                                <Unlock className="h-3 w-3 text-muted-foreground" />
                              )}
                              <div>
                                <div className="font-medium text-sm">{action.label}</div>
                                <div className="text-xs text-muted-foreground">
                                  {action.description}
                                </div>
                              </div>
                            </div>
                          </td>
                          
                          {roles?.map((role) => (
                            <td key={role.id} className="p-4 text-center">
                              <Checkbox
                                checked={permissionMatrix[role.id]?.[permissionKey] || false}
                                onCheckedChange={(checked) => 
                                  handlePermissionChange(role.id, permissionKey, checked as boolean)
                                }
                                disabled={rolesLoading || updatePermissionsMutation.isPending}
                              />
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Summary View */}
      {selectedView === 'summary' && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {roles?.map((role) => (
            <Card key={role.id} className={cn('p-6 border-l-4', getRoleColor(role))}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-muted-foreground" />
                  <h3 className="font-semibold">{role.name}</h3>
                </div>
                <Badge variant="outline">{getPermissionCount(role.id)} permissions</Badge>
              </div>
              
              <div className="space-y-3">
                {PERMISSION_MODULES.map((module) => {
                  const modulePermissions = module.actions.filter(action => 
                    permissionMatrix[role.id]?.[`${module.module}.${action.action}`]
                  );
                  
                  if (modulePermissions.length === 0) return null;
                  
                  return (
                    <div key={module.module} className="space-y-1">
                      <h4 className="text-sm font-medium text-muted-foreground">
                        {module.label}
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {modulePermissions.map((action) => (
                          <Badge 
                            key={action.action} 
                            variant="secondary" 
                            className="text-xs"
                          >
                            {action.label}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Permission Guidelines */}
      <Card className="p-4 bg-muted/30">
        <div className="flex items-start gap-2">
          <Info className="h-4 w-4 text-muted-foreground mt-0.5" />
          <div>
            <h4 className="text-sm font-medium mb-2">Permission Guidelines</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-muted-foreground">
              <div>
                <span className="font-medium">AOP Management:</span> Annual Operating Plan data and file management
              </div>
              <div>
                <span className="font-medium">Proposal Management:</span> CAPEX proposal creation and submission
              </div>
              <div>
                <span className="font-medium">Approval Management:</span> Proposal approval workflow actions
              </div>
              <div>
                <span className="font-medium">Workflow Management:</span> System workflow monitoring
              </div>
              <div>
                <span className="font-medium">User Management:</span> User account and access administration
              </div>
              <div className="flex items-center gap-1">
                <Lock className="h-3 w-3 text-amber-500" />
                <span className="font-medium">Special Access:</span> Requires elevated privileges
              </div>
            </div>
          </div>
        </div>
      </Card>

      {hasChanges && (
        <div className="fixed bottom-6 right-6 bg-background border rounded-lg shadow-lg p-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <span className="text-sm font-medium">You have unsaved changes</span>
            <Button
              size="sm"
              onClick={handleSaveChanges}
              disabled={updatePermissionsMutation.isPending}
              className="gap-2"
            >
              <Save className="h-3 w-3" />
              {updatePermissionsMutation.isPending ? 'Saving...' : 'Save Now'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}