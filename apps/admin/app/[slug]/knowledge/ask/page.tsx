'use client';

import { use } from 'react';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { AskIQView } from './views/AskIQView';

interface AskIQPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function AskIQPage({ params }: AskIQPageProps) {
  const { slug } = use(params);

  // Fetch documents to get their IDs for Q&A context
  const { data: documentsData } = useFetchKnowledgeDocuments({
    page: 1,
    page_size: 100, // Get more documents for Q&A context
  });

  const documentIds = documentsData?.documents?.map(doc => doc.id) || [];
  const readyDocuments = documentsData?.documents?.filter(doc =>
    doc.status === 'ready' || doc.status === 'published' || doc.status === 'approved'
  ) || [];

  const views: IQPanelViewType[] = [
    {
      id: 'ask-iq',
      mainComponent: <AskIQView slug={slug} />,
    },
  ];

  return (
    <IQPanelWrapper
      documentIds={documentIds}
      knowledgeContext={{
        readyDocuments,
        documentCount: readyDocuments.length
      }}
      mode="knowledge-ask" // This tells IQPanelWrapper to use document Q&A endpoint
    >
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}