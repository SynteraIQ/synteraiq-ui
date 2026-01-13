'use client';

import { use } from 'react';
import { IQPanel, IQPanelViewType, PlaybookSubNav, getPlaybookColors } from '@synteraiq/design-system';
import { useRouter, usePathname } from 'next/navigation';
import { KnowledgeDocumentIQProvider } from '@/src/features/platform/knowledge/providers/KnowledgeDocumentIQContext';
import { KnowledgeDocumentUpload } from '@/src/features/platform/knowledge/ui/KnowledgeDocumentUpload/KnowledgeDocumentUpload';

interface UploadPageProps {
  params?: Promise<Record<string, never>>;
}

function KnowledgeUploadContent() {
  const router = useRouter();
  const pathname = usePathname();
  const colors = getPlaybookColors('knowledge');

  const views: IQPanelViewType[] = [
    {
      id: 'upload-documents',
      mainComponent: (
        <>
          <PlaybookSubNav
            playbook={{
              name: 'Knowledge Assistant',
              slug: 'knowledge',
              color: colors.hex
            }}
            tabs={[
              { id: 'insights', label: 'Knowledge Base', route: '', description: 'View all documents' },
              { id: 'upload', label: 'Upload', route: '/upload', description: 'Upload documents' },
              { id: 'ask', label: 'Ask', route: '/ask', description: 'Ask questions' },
            ]}
            baseHref="/knowledge"
            currentPath={pathname}
            onNavigate={(path) => router.push(path)}
          />
          <div className="p-6">
            <KnowledgeDocumentUpload />
          </div>
        </>
      ),
    },
  ];

  return <IQPanel views={views} />;
}

export default function UploadPage({ params }: UploadPageProps) {
  if (params) {
    use(params); // Consume params to satisfy Next.js
  }

  return (
    <KnowledgeDocumentIQProvider>
      <KnowledgeUploadContent />
    </KnowledgeDocumentIQProvider>
  );
}

