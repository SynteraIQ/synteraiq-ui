'use client';

import { IQPanelView, HeaderV2, Button, Card } from '@synteraiq/design-system';
import { useRouter } from 'next/navigation';
import { Grid3x3, Plus } from 'lucide-react';

export default function WorkspaceDepartmentsView({ accountSlug, workspaceSlug }: { accountSlug: string; workspaceSlug: string }) {
  const router = useRouter();

  const quickActions = [
    { id: 'add-department', label: 'Add Department', onClick: () => router.push(`/${accountSlug}/account/departments?action=create&workspace=${workspaceSlug}`) },
    { id: 'back-workspace', label: 'Back to workspace', onClick: () => router.push(`/${accountSlug}/account/workspaces/${workspaceSlug}`) },
  ];

  return (
    <IQPanelView inputPlaceholder="Ask about workspace departments..." quickActions={quickActions}>
      <div className="px-4 py-2 space-y-3 max-w-6xl mx-auto">
        <HeaderV2 title="Workspace Departments" subtitle={`Departments in ${workspaceSlug}`} compact={true} />

        <div className="flex gap-2">
          <Button size="sm" onClick={() => router.push(`/${accountSlug}/account/departments?action=create&workspace=${workspaceSlug}`)}>
            <Plus className="h-4 w-4 mr-1" /> Add Department
          </Button>
        </div>

        <Card className="p-4">
          <div className="text-sm text-muted-foreground">Departments list coming soon.</div>
        </Card>
      </div>
    </IQPanelView>
  );
}
