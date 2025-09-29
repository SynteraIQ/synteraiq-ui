'use client';

import { KnowledgeDocumentIQProvider } from '@/src/providers/KnowledgeDocumentIQContext';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { use } from 'react';
import { AskIQView } from './views/AskIQView';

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
    }
  ];

  return (
    <IQPanelWrapper>
      <KnowledgeDocumentIQProvider>
        <IQPanel views={views} />
      </KnowledgeDocumentIQProvider>
    </IQPanelWrapper>
  );
}