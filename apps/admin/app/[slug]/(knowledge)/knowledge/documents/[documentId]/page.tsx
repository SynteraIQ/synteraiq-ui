'use client';

import { use } from 'react';
import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelView, IQPanelViewType } from '@synteraiq/design-system';
import { KnowledgePlaybookSubNav } from '@/src/features/platform/knowledge/ui/KnowledgePlaybookSubNav/KnowledgePlaybookSubNav';
import { DocumentDetailView } from '../../views/DocumentDetailView';

interface DocumentDetailPageProps {
  params: Promise<{
    slug: string;
    documentId: string;
  }>;
}

function DocumentDetailContent({ slug, documentId }: { slug: string; documentId: string }) {
  return (
    <IQPanelView showChat={false} className="flex h-full min-h-0 flex-col">
      <KnowledgePlaybookSubNav />
      <div className="min-h-0 flex-1 flex flex-col overflow-hidden">
        <DocumentDetailView documentId={documentId} slug={slug} />
      </div>
    </IQPanelView>
  );
}

export default function KnowledgeDocumentDetailPage({ params }: DocumentDetailPageProps) {
  const { slug, documentId } = use(params);

  const views: IQPanelViewType[] = [
    {
      id: 'knowledge-document-detail',
      mainComponent: <DocumentDetailContent slug={slug} documentId={documentId} />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}
