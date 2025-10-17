/**
 * ComplianceIQ
 *
 */

// Export client
export { ComplianceIQClient } from './src/client/client';

// Export ui
export { WorkspaceSelector } from './src/ui/workspaces/WorkspaceSelector';
export { WorkspaceForm } from './src/ui/workspaces/WorkspaceForm';
export type { WorkspaceFormData } from './src/ui/workspaces/WorkspaceForm';
export { InviteUserForm } from './src/ui/user/InviteUserForm';
export { UserRoleForm } from './src/ui/user/UserRoleForm';
export { RoleForm } from './src/ui/roles/RoleForm';

// Export user dialogs
export { AddUserDialog } from './src/ui/user/AddUserDialog';
export { InviteUserDialog } from './src/ui/user/InviteUserDialog';
export { EditUserDialog } from './src/ui/user/EditUserDialog';
export type { AddUserFormData } from './src/ui/user/AddUserDialog';
export type { InviteUserFormData as InviteUserDialogData } from './src/ui/user/InviteUserDialog';
export type { EditUserFormData } from './src/ui/user/EditUserDialog';
export type { RoleFormData, DynamicPermissionGroup, DynamicPermission } from './src/ui/roles/RoleForm';
export { PERMISSION_GROUPS } from './src/ui/roles/RoleForm';
export { DeleteRoleDialog } from './src/ui/roles/DeleteRoleDialog';
export { CreateRoleDialog } from './src/ui/roles/CreateRoleDialog';
export { EditRoleDialog } from './src/ui/roles/EditRoleDialog';

export * from './src/client/types';

// Export utils
export {
  hasRequiredPermissions,
  type PermissionRequirement
} from './src/utils/permission-utils';

// Export constants
export { PERMISSIONS } from './src/constants/permissions';
export type { Permission } from './src/constants/permissions';