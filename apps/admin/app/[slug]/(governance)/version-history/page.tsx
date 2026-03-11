'use client';

import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { VersionHistoryView } from './views/VersionHistoryView';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';

export default function VersionHistoryPage() {
  const { user } = useAuth();
  useRequiredSlug();

  if (!user) {
    return null;
  }

  const views: IQPanelViewType[] = [
    {
      id: 'version-history',
      mainComponent: <VersionHistoryView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}
