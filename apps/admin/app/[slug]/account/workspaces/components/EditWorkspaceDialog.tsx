'use client';

import { Card, CardContent } from '@synteraiq/design-system';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@synteraiq/design-system/shadcn/dialog';
import { WorkspaceForm, type WorkspaceFormData, type IQModuleOption } from '@synteraiq/compliance-iq';
import { Edit2 } from 'lucide-react';
import { Alert, AlertDescription } from '@synteraiq/design-system';

interface EditWorkspaceDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: WorkspaceFormData) => Promise<void>;
  availableModules: IQModuleOption[];
  enabledModules: string[];
  initialData: Partial<WorkspaceFormData> | undefined;
  isLoading?: boolean;
  errorMessage?: string;
}

export default function EditWorkspaceDialog({
  open,
  onClose,
  onSubmit,
  availableModules,
  enabledModules,
  initialData,
  isLoading = false,
  errorMessage,
}: EditWorkspaceDialogProps) {
  const handleSubmit = async (formData: WorkspaceFormData) => {
    await onSubmit(formData);
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-[650px] max-h-[85vh] overflow-y-auto p-0">
        <DialogHeader className="px-6 pt-6 pb-3">
          <div className="flex items-center gap-2">
            <Edit2 className="h-4 w-4 text-blue-600" />
            <DialogTitle className="text-lg">Edit Workspace</DialogTitle>
          </div>
        </DialogHeader>

        <div className="px-6 pb-6 space-y-3">
          {errorMessage ? (
            <Alert variant="destructive">
              <AlertDescription className="text-sm">
                {errorMessage}
              </AlertDescription>
            </Alert>
          ) : null}
          <Card className="p-4">
            <CardContent className="p-0">
              <WorkspaceForm
                compact
                initialData={initialData}
                onSubmit={handleSubmit}
                onCancel={onClose}
                isLoading={isLoading}
                submitText="Update Workspace"
                iqModules={availableModules}
                isLoadingModules={false}
                modulesError={undefined}
                enabledModules={enabledModules}
                isEditMode
              />
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}


