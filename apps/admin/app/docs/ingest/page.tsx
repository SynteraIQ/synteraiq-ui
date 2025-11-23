'use client';

import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { DocsListView } from '../views/DocsListView';
import { useFetchKnowledgeDocuments } from '@/src/features/platform/knowledge/api/useFetchKnowledgeDocuments';

export default function IngestIQPage() {
  // Fetch documents to get their IDs for Q&A
  const { data: documentsData } = useFetchKnowledgeDocuments({
    page: 1,
    page_size: 100, // Get more documents for Q&A context
  });

  const documentIds = documentsData?.documents?.map(doc => doc.id) || [];

  const views: IQPanelViewType[] = [
    {
      id: 'ingest-docs',
      mainComponent: <DocsListView />,
    },
  ];

  return (
    <IQPanelWrapper documentIds={documentIds}>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}