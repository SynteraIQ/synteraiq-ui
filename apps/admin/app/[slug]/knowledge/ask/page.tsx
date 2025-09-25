'use client';

import { use } from 'react';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { KnowledgeDocumentIQProvider } from '@/src/providers/KnowledgeDocumentIQContext';
import { AskIQView } from './views/AskIQView';
import { DocumentManagementView } from '../views/DocumentManagementView';

interface AskIQPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function AskIQPage({ params }: AskIQPageProps) {
  const { slug } = use(params);

  const views: IQPanelViewType[] = [
    {
      id: 'ask-documents',
      mainComponent: <AskIQView slug={slug} />,
    },
    {
      id: 'document-management',
      mainComponent: <DocumentManagementView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <KnowledgeDocumentIQProvider>
        <IQPanel views={views} />
      </KnowledgeDocumentIQProvider>
    </IQPanelWrapper>
  );
}