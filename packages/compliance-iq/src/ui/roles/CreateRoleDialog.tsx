import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@synteraiq/design-system';
import { RoleForm, type RoleFormData, type DynamicPermissionGroup } from './RoleForm';

interface CreateRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: RoleFormData) => void | Promise<void>;
  isLoading: boolean;
  dynamicPermissions?: DynamicPermissionGroup[];
  isLoadingPermissions?: boolean;
}

export function CreateRoleDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading,
  dynamicPermissions,
  isLoadingPermissions
}: CreateRoleDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Role</DialogTitle>
          <DialogDescription>
            Define a new role with specific permissions for your organization
          </DialogDescription>
        </DialogHeader>
        
        <RoleForm
          onSubmit={onSubmit}
          isLoading={isLoading}
          onCancel={() => onOpenChange(false)}
          dynamicPermissions={dynamicPermissions}
          isLoadingPermissions={isLoadingPermissions}
          compact
        />
      </DialogContent>
    </Dialog>
  );
}

