'use client';

import { IQPanelView, HeaderV2, Button, Card, Input, Label } from '@synteraiq/design-system';
import { useRouter } from 'next/navigation';
import { Settings, Users, Grid3x3, Shield } from 'lucide-react';

export default function WorkspaceSettingsView({ accountSlug, workspaceSlug }: { accountSlug: string; workspaceSlug: string }) {
  const router = useRouter();

  const quickActions = [
    { id: 'ws-users', label: 'Users', onClick: () => router.push(`/${accountSlug}/account/users?workspace=${workspaceSlug}`) },
    { id: 'ws-roles', label: 'Roles & Permissions', onClick: () => router.push(`/${accountSlug}/account/governance/roles?workspace=${workspaceSlug}`) },
    { id: 'ws-departments', label: 'Departments', onClick: () => router.push(`/${accountSlug}/account/workspaces/${workspaceSlug}/departments`) },
    { id: 'ws-landing', label: 'Back to workspace', onClick: () => router.push(`/${accountSlug}/account/workspaces/${workspaceSlug}`) },
  ];

  return (
    <IQPanelView inputPlaceholder="Update workspace settings..." quickActions={quickActions}>
      <div className="px-4 py-2 space-y-3 max-w-4xl mx-auto">
        <HeaderV2 title="Workspace Settings" subtitle={`Configure settings for ${workspaceSlug}`} compact={true} />

        <Card className="p-4 space-y-3">
          <div>
            <Label htmlFor="display_name">Display Name</Label>
            <Input id="display_name" placeholder="Workspace display name" className="mt-1" />
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Input id="description" placeholder="Short description" className="mt-1" />
          </div>
          <div className="flex gap-2">
            <Button size="sm">Save Changes</Button>
            <Button size="sm" variant="outline" onClick={() => router.push(`/${accountSlug}/account/workspaces/${workspaceSlug}`)}>Cancel</Button>
          </div>
        </Card>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <Card className="p-3 flex items-start gap-3">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-muted/60">
              <Users className="h-4 w-4" />
            </span>
            <div>
              <div className="text-sm font-medium">Users</div>
              <div className="text-xs text-muted-foreground">Invite and manage users</div>
              <Button size="xs" variant="ghost" className="mt-2 px-2" onClick={() => router.push(`/${accountSlug}/account/users?workspace=${workspaceSlug}`)}>Go</Button>
            </div>
          </Card>
          <Card className="p-3 flex items-start gap-3">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-muted/60">
              <Shield className="h-4 w-4" />
            </span>
            <div>
              <div className="text-sm font-medium">Roles & Permissions</div>
              <div className="text-xs text-muted-foreground">Manage roles and access</div>
              <Button size="xs" variant="ghost" className="mt-2 px-2" onClick={() => router.push(`/${accountSlug}/account/governance/roles?workspace=${workspaceSlug}`)}>Go</Button>
            </div>
          </Card>
          <Card className="p-3 flex items-start gap-3">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-muted/60">
              <Grid3x3 className="h-4 w-4" />
            </span>
            <div>
              <div className="text-sm font-medium">Departments</div>
              <div className="text-xs text-muted-foreground">Organize teams and access</div>
              <Button size="xs" variant="ghost" className="mt-2 px-2" onClick={() => router.push(`/${accountSlug}/account/workspaces/${workspaceSlug}/departments`)}>Go</Button>
            </div>
          </Card>
        </div>
      </div>
    </IQPanelView>
  );
}


