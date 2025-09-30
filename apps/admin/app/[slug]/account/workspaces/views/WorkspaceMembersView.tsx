'use client';

import { IQPanelView, HeaderV2, Button, Card } from '@synteraiq/design-system';
import { useRouter } from 'next/navigation';
import { Users, Edit, Plus } from 'lucide-react';

export default function WorkspaceMembersView({ accountSlug, workspaceSlug }: { accountSlug: string; workspaceSlug: string }) {
  const router = useRouter();

  const quickActions = [
    { id: 'invite-user', label: 'Invite User', onClick: () => router.push(`/${accountSlug}/account/users?workspace=${workspaceSlug}&action=invite`) },
    { id: 'back-workspace', label: 'Back to workspace', onClick: () => router.push(`/${accountSlug}/account/workspaces/${workspaceSlug}`) },
  ];

  return (
    <IQPanelView inputPlaceholder="Ask about members, roles, or invitations..." quickActions={quickActions}>
      <div className="px-4 py-2 space-y-3 max-w-6xl mx-auto">
        <HeaderV2 title="Workspace Members" subtitle={`Manage members for ${workspaceSlug}`} compact={true} />

        <div className="flex gap-2">
          <Button size="sm" onClick={() => router.push(`/${accountSlug}/account/users?workspace=${workspaceSlug}&action=invite`)}>
            <Plus className="h-4 w-4 mr-1" /> Invite User
          </Button>
          <Button size="sm" variant="outline" onClick={() => router.push(`/${accountSlug}/account/workspaces/${workspaceSlug}/settings`)}>
            <Edit className="h-4 w-4 mr-1" /> Settings
          </Button>
        </div>

        <Card className="p-4">
          <div className="text-sm text-muted-foreground">Members list coming soon.</div>
        </Card>
      </div>
    </IQPanelView>
  );
}
