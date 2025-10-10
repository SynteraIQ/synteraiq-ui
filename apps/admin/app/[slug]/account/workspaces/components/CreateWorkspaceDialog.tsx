'use client';

import { Card, CardContent } from '@synteraiq/design-system';
import { Alert, AlertDescription } from '@synteraiq/design-system';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@synteraiq/design-system/shadcn/dialog';
import { WorkspaceForm, type WorkspaceFormData, type IQModuleOption } from '@synteraiq/compliance-iq';
import { Building2 } from 'lucide-react';

interface CreateWorkspaceDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: WorkspaceFormData) => Promise<void>;
  availableModules: IQModuleOption[];
  enabledModules: string[];
  isLoading?: boolean;
  preSelectedModuleId?: string;
  errorMessage?: string;
}

export default function CreateWorkspaceDialog({
  open,
  onClose,
  onSubmit,
  availableModules,
  enabledModules,
  isLoading = false,
  preSelectedModuleId,
  errorMessage,
}: CreateWorkspaceDialogProps) {
  const handleSubmit = async (formData: WorkspaceFormData) => {
    await onSubmit(formData);
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-[650px] max-h-[85vh] overflow-y-auto p-0">
        <DialogHeader className="px-6 pt-6 pb-3">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-blue-600" />
            <DialogTitle className="text-lg">Create Workspace</DialogTitle>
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
                initialData={
                  preSelectedModuleId
                    ? {
                        iq_modules: [preSelectedModuleId],
                        name: '',
                        slug: '',
                        description: '',
                      }
                    : undefined
                }
                onSubmit={handleSubmit}
                onCancel={onClose}
                isLoading={isLoading}
                submitText="Create Workspace"
                iqModules={availableModules}
                isLoadingModules={false}
                modulesError={undefined}
                enabledModules={enabledModules}
              />
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}

