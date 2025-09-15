'use client';

import { use } from 'react';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { TrainIQView } from './TrainIQView';

interface TrainIQPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function TrainIQPage({ params }: TrainIQPageProps) {
  const { slug } = use(params);

  // Fetch documents to get their IDs for Q&A context
  const { data: documentsData } = useFetchKnowledgeDocuments({
    page: 1,
    page_size: 100, // Get more documents for Q&A context
  });

  const documentIds = documentsData?.documents?.map(doc => doc.id) || [];
  const readyDocuments = documentsData?.documents?.filter(doc => doc.status === 'ready') || [];

  const views: IQPanelViewType[] = [
    {
      id: 'train-iq',
      mainComponent: <TrainIQView slug={slug} />,
    },
  ];

  return (
    <IQPanelWrapper
      documentIds={documentIds}
      knowledgeContext={{
        readyDocuments,
        documentCount: readyDocuments.length
      }}
    >
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}