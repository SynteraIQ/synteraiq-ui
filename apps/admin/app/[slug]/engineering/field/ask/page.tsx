'use client';

import { use } from 'react';
import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType, PlaybookSubNav, getPlaybookColors } from '@synteraiq/design-system';
import { KnowledgeDocumentIQProvider } from '@/src/features/platform/knowledge/providers/KnowledgeDocumentIQContext';
import { AskIQView } from '@/app/[slug]/(knowledge)/knowledge/ask/views/AskIQView';
import { useRouter, usePathname, useParams } from 'next/navigation';

interface FieldAskPageProps {
  params: Promise<{
    slug: string;
  }>;
}

function FieldAskContent({ slug }: { slug: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('field');

  const views: IQPanelViewType[] = [
    {
      id: 'field-ask',
      mainComponent: (
        <>
          <PlaybookSubNav
            playbook={{
              name: 'AI Field Engineer',
              slug: 'field',
              color: colors.hex
            }}
            tabs={[
              { id: 'insights', label: 'AI Insights', route: '', description: 'Analytics dashboard' },
              { id: 'upload', label: 'Upload', route: '/upload', description: 'Upload field documents' },
              { id: 'ask', label: 'Ask', route: '/ask', description: 'Ask about field operations' }
            ]}
            baseHref={prefix + '/engineering/field'}
            currentPath={pathname}
            onNavigate={(path) => router.push(path)}
          />
          <AskIQView slug={slug} />
        </>
      ),
    },
  ];

  return <IQPanel views={views} />;
}

export default function FieldAskPage({ params }: FieldAskPageProps) {
  const { slug } = use(params);

  return (
    <IQPanelWrapper>
      <KnowledgeDocumentIQProvider>
        <FieldAskContent slug={slug} />
      </KnowledgeDocumentIQProvider>
    </IQPanelWrapper>
  );
}


