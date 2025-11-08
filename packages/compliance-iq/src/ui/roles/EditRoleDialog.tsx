import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@synteraiq/design-system';
import { RoleForm, type RoleFormData, type DynamicPermissionGroup } from './RoleForm';
import type { Role } from '../../client/types';

interface EditRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role: Role | null;
  onSubmit: (data: RoleFormData) => void | Promise<void>;
  isLoading: boolean;
  dynamicPermissions?: DynamicPermissionGroup[];
  isLoadingPermissions?: boolean;
}

export function EditRoleDialog({
  open,
  onOpenChange,
  role,
  onSubmit,
  isLoading,
  dynamicPermissions,
  isLoadingPermissions
}: EditRoleDialogProps) {
  if (!role) return null;

  const initialData: Partial<RoleFormData> = {
    name: role.name,
    description: role.description || '',
    permissions: role.permissions || [],
    is_active: role.is_active ?? true,
    is_system_role: role.is_system_role ?? false
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Role</DialogTitle>
          <DialogDescription>
            Update role details and permissions for {role.name}
          </DialogDescription>
        </DialogHeader>

        {/* ✅ Key prop forces remount when role changes, resetting all state */}
        <RoleForm
          key={role.id}
          onSubmit={onSubmit}
          isLoading={isLoading}
          onCancel={() => onOpenChange(false)}
          initialData={initialData}
          isUpdateMode={true}
          dynamicPermissions={dynamicPermissions}
          isLoadingPermissions={isLoadingPermissions}
          compact
        />
      </DialogContent>
    </Dialog>
  );
}

