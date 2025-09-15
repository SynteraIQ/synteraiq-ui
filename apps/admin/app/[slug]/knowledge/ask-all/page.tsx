'use client';

import { use } from 'react';
import { useSearchParams } from 'next/navigation';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { AskAllView } from './views/AskAllView';

interface AskAllPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function AskAllPage({ params }: AskAllPageProps) {
  const { slug } = use(params);
  const searchParams = useSearchParams();
  const question = searchParams.get('q') || '';
  const selectedDocs = searchParams.get('docs')?.split(',').filter(Boolean) || [];

  // Fetch documents to get their IDs for Q&A context
  const { data: documentsData } = useFetchKnowledgeDocuments({
    page: 1,
    page_size: 100,
  });

  // Filter documents based on selection or use all ready documents
  const readyDocuments = documentsData?.documents?.filter(doc => {
    const isReady = doc.status === 'ready' || doc.status === 'published' || doc.status === 'approved';
    if (selectedDocs.length > 0) {
      return isReady && selectedDocs.includes(doc.id);
    }
    return isReady;
  }) || [];

  const documentIds = readyDocuments.map(doc => doc.id);

  const views: IQPanelViewType[] = [
    {
      id: 'ask-all',
      mainComponent: <AskAllView slug={slug} question={question} documents={readyDocuments} />,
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