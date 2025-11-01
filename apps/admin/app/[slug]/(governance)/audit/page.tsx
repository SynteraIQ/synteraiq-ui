'use client';

import { IQPanelWrapper } from '@/src/shared/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { AuditListView } from './views/AuditListView';
import { useAuth } from '@/src/shared/providers/AuthContext';
import { useRequiredSlug } from '@/src/shared/providers/SlugContext';

export default function AccountAuditPage() {
  const { user } = useAuth();
  const { slug: accountSlug } = useRequiredSlug();

  if (!user) {
    return null;
  }

  const userName = user?.first_name || user?.email?.split('@')[0] || 'User';
  const userRole = (user?.roles?.[0] as 'operator' | 'sme' | 'admin') || 'operator';

  const views: IQPanelViewType[] = [
    {
      id: 'audit-list',
      mainComponent: (
        <AuditListView
          userName={userName}
          userRole={userRole}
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
