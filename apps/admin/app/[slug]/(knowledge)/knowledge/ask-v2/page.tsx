'use client';

import { Suspense, use } from 'react';
import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import {
  IQPanel,
  IQPanelView,
  IQPanelViewType,
  PlaybookSubNav,
  getPlaybookColors,
} from '@synteraiq/design-system';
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
        <div className="flex h-full min-h-0 min-w-0 w-full flex-1 flex-col overflow-hidden">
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
          {/* Match Upload IQ: disable global IQ chat rail so Ask panel fills the main area */}
          <IQPanelView
            showChat={false}
            shouldShowSidebarHeader={false}
            isSidebarOpenByDefault={false}
            className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden p-0"
          >
            <AskV2View slug={slug} />
          </IQPanelView>
        </div>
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
