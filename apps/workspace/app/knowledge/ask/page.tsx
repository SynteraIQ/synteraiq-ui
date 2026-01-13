'use client';

import { use } from 'react';
import { IQPanel, IQPanelViewType, PlaybookSubNav, getPlaybookColors } from '@synteraiq/design-system';
import { useRouter, usePathname } from 'next/navigation';
import { KnowledgeDocumentIQProvider } from '@/src/features/platform/knowledge/providers/KnowledgeDocumentIQContext';
// Import from admin app's knowledge views
import { AskIQViewComponent } from '../../../../admin/app/[slug]/(knowledge)/knowledge/ask/views/AskIQView';

interface AskPageProps {
  params?: Promise<Record<string, never>>;
}

function KnowledgeAskContent() {
  const router = useRouter();
  const pathname = usePathname();
  const colors = getPlaybookColors('knowledge');

  const views: IQPanelViewType[] = [
    {
      id: 'ask-documents',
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
            {/* Workspace app doesn't use slugs - component routes are workspace-scoped */}
            <AskIQViewComponent slug="" />
          </div>
        </>
      ),
    }
  ];

  return <IQPanel views={views} />;
}

export default function AskPage({ params }: AskPageProps) {
  if (params) {
    use(params); // Consume params to satisfy Next.js
  }

  return (
    <KnowledgeDocumentIQProvider>
      <KnowledgeAskContent />
    </KnowledgeDocumentIQProvider>
  );
}

