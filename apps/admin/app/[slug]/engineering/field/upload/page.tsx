'use client';

import { use } from 'react';
import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType, PlaybookSubNav, getPlaybookColors } from '@synteraiq/design-system';
import { KnowledgeDocumentIQProvider } from '@/src/features/platform/knowledge/providers/KnowledgeDocumentIQContext';
import { UploadIQView } from '@/app/[slug]/(knowledge)/knowledge/upload/views/UploadIQView';
import { useRouter, usePathname, useParams } from 'next/navigation';

interface FieldUploadPageProps {
  params: Promise<{
    slug: string;
  }>;
}

function FieldUploadContent({ slug }: { slug: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('field');

  const views: IQPanelViewType[] = [
    {
      id: 'field-upload',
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
          <UploadIQView slug={slug} context="field" basePath={`/${slug}/engineering/field`} />
        </>
      ),
    },
  ];

  return <IQPanel views={views} />;
}

export default function FieldUploadPage({ params }: FieldUploadPageProps) {
  const { slug } = use(params);

  return (
    <IQPanelWrapper>
      <KnowledgeDocumentIQProvider>
        <FieldUploadContent slug={slug} />
      </KnowledgeDocumentIQProvider>
    </IQPanelWrapper>
  );
}
