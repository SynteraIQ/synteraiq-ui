'use client';

import { use } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Card,
  Button,
  IQPanel,
  IQPanelView,
  IQPanelViewType,
  getPlaybookColors,
} from '@synteraiq/design-system';
import { ClipboardCheck, Library, Upload } from 'lucide-react';
import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { KnowledgePlaybookSubNav } from '@/src/features/platform/knowledge/ui/KnowledgePlaybookSubNav/KnowledgePlaybookSubNav';

interface ReviewIQPageProps {
  params: Promise<{
    slug: string;
  }>;
}

function ReviewIQContent() {
  const router = useRouter();
  const params = useParams();
  const slug = params?.slug as string;
  const workspaceSlug = (params as { workspaceSlug?: string })?.workspaceSlug;
  const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('knowledge');

  return (
    <IQPanelView>
      <KnowledgePlaybookSubNav />

      <div className="px-4 py-6 max-w-3xl mx-auto space-y-6">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.hex}18` }}>
            <ClipboardCheck className="h-6 w-6" style={{ color: colors.hex }} />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground">Review</h1>
            <p className="text-sm text-muted-foreground mt-1">
              SME review and approval for knowledge documents is handled in the upload pipeline and
              document APIs. Use Library to open documents or Upload to see status and submit
              items for review when your workflow enables it.
            </p>
          </div>
        </div>

        <Card className="p-5 border-l-4" style={{ borderLeftColor: colors.hex }}>
          <p className="text-sm text-muted-foreground mb-4">
            Quick links for governance tasks:
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => router.push(`${prefix}/knowledge/documents-library`)}
            >
              <Library className="h-4 w-4" />
              Open library
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => router.push(`${prefix}/knowledge/upload`)}
            >
              <Upload className="h-4 w-4" />
              Upload & status
            </Button>
          </div>
        </Card>
      </div>
    </IQPanelView>
  );
}

export default function ReviewIQPage({ params }: ReviewIQPageProps) {
  use(params);

  const views: IQPanelViewType[] = [
    {
      id: 'knowledge-review',
      mainComponent: <ReviewIQContent />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}
