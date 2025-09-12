'use client';

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { AskIQListView } from './views/AskIQListView';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';

export default function AskIQPage() {
  // Fetch all documents for Q&A context
  const { data: documentsData } = useFetchKnowledgeDocuments({
    page: 1,
    page_size: 100,
    // Removed status_filter to get all documents
  });

  const documentIds = documentsData?.documents?.map(doc => doc.id) || [];

  const views: IQPanelViewType[] = [
    {
      id: 'ask-docs',
      mainComponent: <AskIQListView />,
    },
  ];

  return (
    <IQPanelWrapper documentIds={documentIds}>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}