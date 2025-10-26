'use client';

import { use } from 'react';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType, PlaybookSubNavWithDropdown, getPlaybookColors } from '@synteraiq/design-system';
import { KnowledgeDocumentIQProvider } from '@/src/providers/KnowledgeDocumentIQContext';
import { UploadIQView } from '@/app/[slug]/knowledge/upload/views/UploadIQView';
import { CAPEX_SUBMENU_TABS_V2 } from '@/src/config/playbook-navigation-v2';
import { useRouter, usePathname, useParams, useSearchParams } from 'next/navigation';

interface CapExUploadPageProps {
  params: Promise<{
    slug: string;
  }>;
}

function CapExUploadContent({ slug }: { slug: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams();
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('capex');

  const views: IQPanelViewType[] = [
    {
      id: 'capex-upload',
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
          <UploadIQView slug={slug} context="capex" basePath={`/${slug}/finance/capex`} />
        </>
      ),
    },
  ];

  return <IQPanel views={views} />;
}

export default function CapExUploadPage({ params }: CapExUploadPageProps) {
  const { slug } = use(params);

  return (
    <IQPanelWrapper>
      <KnowledgeDocumentIQProvider>
        <CapExUploadContent slug={slug} />
      </KnowledgeDocumentIQProvider>
    </IQPanelWrapper>
  );
}

