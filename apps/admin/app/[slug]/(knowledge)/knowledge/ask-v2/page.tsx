'use client';

import { Suspense, use } from 'react';
import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType, PlaybookSubNav, getPlaybookColors } from '@synteraiq/design-system';
import { AskV2View } from './views/AskV2View';
import { useRouter, usePathname, useParams } from 'next/navigation';
import { KNOWLEDGE_SIMPLE_SUBNAV_TABS } from '@/src/features/platform/playbooks/config/playbook-navigation-v2';

interface AskV2PageProps {
  params: Promise<{
    slug: string;
  }>;
}

function KnowledgeAskV2Content({ slug }: { slug: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('knowledge');

  const views: IQPanelViewType[] = [
    {
      id: 'ask-v2',
      mainComponent: (
        <>
          <PlaybookSubNav
            playbook={{
              name: 'AI Governed Knowledge',
              slug: 'knowledge',
              color: colors.hex,
            }}
            tabs={KNOWLEDGE_SIMPLE_SUBNAV_TABS}
            baseHref={prefix + '/knowledge'}
            currentPath={pathname}
            onNavigate={(path) => router.push(path)}
          />
          <AskV2View slug={slug} />
        </>
      ),
    },
  ];

  return <IQPanel views={views} />;
}

export default function AskV2Page({ params }: AskV2PageProps) {
  const { slug } = use(params);

  return (
    <IQPanelWrapper>
      <Suspense fallback={null}>
        <KnowledgeAskV2Content slug={slug} />
      </Suspense>
    </IQPanelWrapper>
  );
}
