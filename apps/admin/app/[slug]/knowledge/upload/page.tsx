'use client';

import { use } from 'react';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { KnowledgeDocumentIQProvider } from '@/src/providers/KnowledgeDocumentIQContext';
import { UploadIQView } from './views/UploadIQView';
import { DocumentManagementView } from '../views/DocumentManagementView';

interface UploadIQPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function UploadIQPage({ params }: UploadIQPageProps) {
  const { slug } = use(params);

  const views: IQPanelViewType[] = [
    {
      id: 'upload-documents',
      mainComponent: <UploadIQView slug={slug} />,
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