'use client';

import { KnowledgeDocumentIQProvider } from '@/src/providers/KnowledgeDocumentIQContext';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType, PlaybookSubNav, getPlaybookColors } from '@synteraiq/design-system';
import { use } from 'react';
import { AskIQView } from './views/AskIQView';
import { useRouter, usePathname, useParams } from 'next/navigation';

interface AskIQPageProps {
  params: Promise<{
    slug: string;
  }>;
}

function KnowledgeAskContent({ slug }: { slug: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/account/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('knowledge');

  const views: IQPanelViewType[] = [
    {
      id: 'ask-documents',
      mainComponent: (
        <>
          <PlaybookSubNav
            playbook={{
              name: 'AI Governed Knowledge',
              slug: 'knowledge',
              color: colors.hex
            }}
            tabs={[
              { id: 'insights', label: 'AI Insights', route: '', description: 'Analytics dashboard' },
              { id: 'upload', label: 'Upload', route: '/upload', description: 'Upload documents' },
              { id: 'ask', label: 'Ask', route: '/ask', description: 'Ask questions' },
            ]}
            baseHref={prefix + '/knowledge'}
            currentPath={pathname}
            onNavigate={(path) => router.push(path)}
            onBack={() => router.push(`/${slug}/account`)}
          />
          <AskIQView slug={slug} />
        </>
      ),
    }
  ];

  return <IQPanel views={views} />;
}

export default function AskIQPage({ params }: AskIQPageProps) {
  const { slug } = use(params);

  return (
    <IQPanelWrapper>
      <KnowledgeDocumentIQProvider>
        <KnowledgeAskContent slug={slug} />
      </KnowledgeDocumentIQProvider>
    </IQPanelWrapper>
  );
}