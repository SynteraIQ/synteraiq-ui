'use client';

import { HeaderV2, IQPanelView, useIqPanel, Card, Badge } from '@synteraiq/design-system';
import { MessageCircle, FileText, Clock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { formatDistanceToNow } from 'date-fns';
import React, { useEffect } from 'react';

interface AskAllViewProps {
  slug: string;
  question: string;
  documents: any[];
}

export function AskAllView({ slug, question, documents }: AskAllViewProps) {
  const router = useRouter();
  const { smartGoBack, navigateToBreadcrumb } = useSmartNavigation();
  const { handleActionExecution, SidebarButton } = useIqPanel();

  // Custom breadcrumbs
  const breadcrumbs = React.useMemo(() => {
    const accountName = slug
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

    return [
      {
        label: accountName,
        path: `/${slug}`,
        isClickable: true
      },
      {
        label: 'Knowledge',
        path: `/${slug}/knowledge`,
        isClickable: true
      },
      {
        label: 'Ask',
        path: `/${slug}/knowledge/ask`,
        isClickable: true
      },
      {
        label: 'Q&A Session',
        path: `/${slug}/knowledge/ask-all`,
        isClickable: false
      }
    ];
  }, [slug]);

  // Auto-send the question when component mounts
  useEffect(() => {
    if (question) {
      // Create context with document information
      const context = documents.length > 0
        ? `Analyzing ${documents.length} documents: ${documents.map(d => d.title).join(', ')}. Question: ${question}`
        : `Question: ${question}`;

      // Trigger the chat with the question
      setTimeout(() => {
        handleActionExecution({
          id: 'initial-question',
          label: 'Initial question',
          userPrompt: context
        });
      }, 500);
    }
  }, [question, documents, handleActionExecution]);

  return (
    <IQPanelView
      quickActions={[]}
      inputPlaceholder={`Ask anything about your ${documents.length} document${documents.length !== 1 ? 's' : ''}...`}
    >
      <HeaderV2
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
        rightElements={<SidebarButton />}
      />

      <div className="px-4 py-1">
        {/* Session Header */}
        <div className="text-center mb-4">
          <div className="flex items-center justify-center gap-2 mb-2">
            <MessageCircle className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-semibold text-foreground">Q&A Session</h1>
          </div>
          <p className="text-xs text-muted-foreground">
            Analyzing {documents.length} document{documents.length !== 1 ? 's' : ''} for your questions
          </p>
        </div>

        {/* Documents Being Analyzed */}
        <Card className="p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium">Documents in Context</h3>
            <Badge variant="secondary" className="text-xs">
              {documents.length} document{documents.length !== 1 ? 's' : ''}
            </Badge>
          </div>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {documents.map((doc) => (
              <div key={doc.id} className="flex items-center gap-2 p-2 rounded-md bg-muted/50">
                <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{doc.title}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>Updated {formatDistanceToNow(new Date(doc.updated_at), { addSuffix: true })}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Initial Question Display */}
        {question && (
          <Card className="p-4 bg-primary/5 border-primary/20">
            <div className="flex items-start gap-2">
              <MessageCircle className="h-4 w-4 text-primary mt-0.5" />
              <div>
                <p className="text-xs font-medium text-primary mb-1">Your Question:</p>
                <p className="text-sm">{question}</p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </IQPanelView>
  );
}