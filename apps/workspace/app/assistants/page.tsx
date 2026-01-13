'use client';

import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { PlaybooksList } from '@/src/features/playbooks/components/PlaybooksList';

export default function AssistantsPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'assistants-list',
      mainComponent: <PlaybooksList />,
    },
  ];

  return <IQPanel views={views} />;
}

