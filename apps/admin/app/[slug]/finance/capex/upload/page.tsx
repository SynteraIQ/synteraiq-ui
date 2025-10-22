'use client';

import { use } from 'react';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType, PlaybookSubNav, getPlaybookColors } from '@synteraiq/design-system';
import { KnowledgeDocumentIQProvider } from '@/src/providers/KnowledgeDocumentIQContext';
import { UploadIQView } from '@/app/[slug]/knowledge/upload/views/UploadIQView';
import { useRouter, usePathname, useParams } from 'next/navigation';

interface CapExUploadPageProps {
  params: Promise<{
    slug: string;
  }>;
}

function CapExUploadContent({ slug }: { slug: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('capex');

  const views: IQPanelViewType[] = [
    {
      id: 'capex-upload',
      mainComponent: (
        <>
          <PlaybookSubNav
            playbook={{
              name: 'AI CapEx Assistant',
              slug: 'capex',
              color: colors.hex
            }}
            tabs={[
              { id: 'insights', label: 'AI Insights', route: '', description: 'Analytics dashboard' },
              { id: 'aop', label: 'AOP Upload', route: '/aop', description: 'Upload annual operating plan' },
              { id: 'projects', label: 'Projects', route: '/projects', description: 'Track projects' },
              { id: 'proposals', label: 'Proposals', route: '/proposals', description: 'Manage proposals' },
              { id: 'approvals', label: 'Approvals', route: '/approvals', description: 'Review approvals' },
              { id: 'upload', label: 'Upload', route: '/upload', description: 'Upload CapEx documents' },
              { id: 'ask', label: 'Ask', route: '/ask', description: 'Ask about CapEx' },
              { id: 'workflow', label: 'Workflow', route: '/workflow', description: 'Manage workflow' }

            ]}
            baseHref={prefix + '/finance/capex'}
            currentPath={pathname}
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

