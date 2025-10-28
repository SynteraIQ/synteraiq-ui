'use client';

import { use } from 'react';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType, PlaybookSubNavWithDropdown, getPlaybookColors } from '@synteraiq/design-system';
import { KnowledgeDocumentIQProvider } from '@/src/providers/KnowledgeDocumentIQContext';
import { AskIQView } from '@/app/[slug]/knowledge/ask/views/AskIQView';
import { useRouter, usePathname, useParams, useSearchParams } from 'next/navigation';
import { CAPEX_SUBMENU_TABS_V2 } from '@/src/config/playbook-navigation-v2';

interface CapExAskPageProps {
  params: Promise<{
    slug: string;
  }>;
}

function CapExAskContent({ slug }: { slug: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams();
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('capex');

  const views: IQPanelViewType[] = [
    {
      id: 'capex-ask',
      mainComponent: (
        <>
          <PlaybookSubNavWithDropdown
            playbook={{
              name: 'AI CapEx Assistant',
              slug: 'capex',
              color: colors.hex
            }}
            tabs={CAPEX_SUBMENU_TABS_V2}
            baseHref={prefix + '/finance/capex'}
            currentPath={pathname}
            queryParams={searchParams}
            onNavigate={(path) => router.push(path)}
          />
          <AskIQView slug={slug} />
        </>
      ),
    },
  ];

  return <IQPanel views={views} />;
}

export default function CapExAskPage({ params }: CapExAskPageProps) {
  const { slug } = use(params);

  return (
    <IQPanelWrapper>
      <KnowledgeDocumentIQProvider>
        <CapExAskContent slug={slug} />
      </KnowledgeDocumentIQProvider>
    </IQPanelWrapper>
  );
}

