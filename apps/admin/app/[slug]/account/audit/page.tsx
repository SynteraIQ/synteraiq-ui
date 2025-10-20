'use client';

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { AuditListView } from './views/AuditListView';
import { useAuth } from '@/src/providers/AuthContext';
import { useRequiredSlug } from '@/src/providers/SlugContext';

export default function AccountAuditPage() {
  const { user } = useAuth();
  const { slug: accountSlug } = useRequiredSlug();

  if (!user) {
    return null;
  }

  const views: IQPanelViewType[] = [
    {
      id: 'audit-list',
      mainComponent: (
        <AuditListView
          userName={user.name || user.email}
          userRole={user.roles?.[0] as any || 'operator'}
          accountSlug={accountSlug}
        />
      )
    }
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}
