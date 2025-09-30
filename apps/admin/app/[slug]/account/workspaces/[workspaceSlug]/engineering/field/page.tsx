'use client';

import { Card, IQPanelView, Button } from '@synteraiq/design-system';
import { useRouter, useParams } from 'next/navigation';
import { MessageSquare, Upload } from 'lucide-react';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';

export default function WorkspaceFieldPage() {
  const router = useRouter();
  const { slug, workspaceSlug } = useParams() as { slug: string; workspaceSlug: string };

  const askHref = `/${slug}/engineering/field/ask?workspace=${workspaceSlug}`;
  const uploadHref = `/${slug}/engineering/field/upload?workspace=${workspaceSlug}`;

  const quickActions = [
    { id: 'field-upload', label: 'Upload (Ingest)', onClick: () => router.push(uploadHref) },
    { id: 'field-ask', label: 'Ask FieldIQ', onClick: () => router.push(askHref) }
  ];

  return (
    <IQPanelWrapper>
      <IQPanelView inputPlaceholder="Ask FieldIQ or upload field docs..." quickActions={quickActions}>
        <div className="px-4 py-2 space-y-3 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <Card className="p-3 flex items-start gap-3 cursor-pointer hover:shadow" onClick={() => router.push(uploadHref)}>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-muted/60">
              <Upload className="h-4 w-4" />
            </span>
            <div>
              <div className="text-sm font-medium">Upload (Ingest)</div>
              <div className="text-xs text-muted-foreground">Upload field documents for AI</div>
              <Button size="xs" variant="ghost" className="mt-2 px-2">Go</Button>
            </div>
          </Card>
          <Card className="p-3 flex items-start gap-3 cursor-pointer hover:shadow" onClick={() => router.push(askHref)}>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-muted/60">
              <MessageSquare className="h-4 w-4" />
            </span>
            <div>
              <div className="text-sm font-medium">Ask FieldIQ</div>
              <div className="text-xs text-muted-foreground">Troubleshooting, guidance, diagnostics</div>
              <Button size="xs" variant="ghost" className="mt-2 px-2">Go</Button>
            </div>
          </Card>
        </div>
        </div>
      </IQPanelView>
    </IQPanelWrapper>
  );
}
