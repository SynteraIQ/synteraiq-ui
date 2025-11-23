'use client';

import { Suspense } from 'react';
import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { RolesListView } from './views/RolesListView';

function RolesPageContent() {
  const { user } = useAuth();
  const { slug } = useRequiredSlug();

  const userName = user?.first_name || user?.email?.split('@')[0] || 'User';
  const userRole = (user?.roles?.[0] as 'operator' | 'sme' | 'admin') || 'operator';

  const views: IQPanelViewType[] = [
    {
      id: 'platform-roles',
      mainComponent: (
        <RolesListView
          userName={userName}
          userRole={userRole}
          accountSlug={slug}
        />
      ),
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}

export default function PlatformRolesPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-muted-foreground">Loading...</div>
      </div>
    }>
      <RolesPageContent />
    </Suspense>
  );
}
