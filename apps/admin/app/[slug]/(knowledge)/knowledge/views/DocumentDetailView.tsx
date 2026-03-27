'use client';

import { HeaderV2, Card, Button, Skeleton } from '@synteraiq/design-system';
import { Download, ExternalLink } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSmartNavigation } from '@/src/features/platform/common/hooks/useSmartNavigation';
import { useIsMobile } from '@/src/features/platform/common/hooks/useIsMobile';
import React, { useState, useEffect } from 'react';
import { DocumentViewer } from '../ask-v2/components/DocumentViewer';
import { DocumentAIChat } from '../ask-v2/components/DocumentAIChat';
import { DocumentKnowledgeGraph } from '../ask-v2/components/DocumentKnowledgeGraph';
import { authStorage } from '@/src/features/platform/auth/utils/auth-storage';
import { env } from "@/src/features/platform/common/config/env";

interface DocumentDetails {
  id: string;
  title: string;
  summary?: string;
  type: string;
  status: string;
  tags: string[];
  attributes: Record<string, any>;
  created_at: string;
  updated_at: string;
  file_size?: string;
  page_count?: number;
  file_url?: string;
  thumbnail_url?: string;
  metadata?: Record<string, any>;
}

interface DocumentDetailViewProps {
  documentId: string;
  slug: string;
}

export function DocumentDetailView({ documentId, slug }: DocumentDetailViewProps) {
  const router = useRouter();
  const { smartGoBack, navigateToBreadcrumb } = useSmartNavigation();

  // Document state management
  const [document, setDocument] = useState<DocumentDetails | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [docError, setDocError] = useState<Error | null>(null);
  const [currentPdfPage, setCurrentPdfPage] = useState<number>(1);
  const [highlightText, setHighlightText] = useState<string>('');
  const [leftPanel, setLeftPanel] = useState<'chat' | 'graph'>('chat');
  /** Below lg: single column; switch between PDF and chat/graph */
  const [compactMain, setCompactMain] = useState<'document' | 'tools'>('tools');
  const isCompactLayout = useIsMobile(1024);

  // Download file function
  const downloadFile = async () => {
    if (!documentId) return;

    const baseUrl = env.API_URL;
    const apiUrl = `${baseUrl}/knowledge/documents/${documentId}/file?format=pdf`;
    const token = authStorage.getAccessToken();

    if (!token) {
      setDocError(new Error('Please sign in to download documents'));
      return;
    }

    try {
      const response = await fetch(apiUrl, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to download file');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      // Create a temporary link and trigger download
      const a = window.document.createElement('a');
      a.href = url;
      a.download = typedDocument?.title || `document-${documentId}`;
      window.document.body.appendChild(a);
      a.click();
      window.document.body.removeChild(a);

      // Clean up the blob URL
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download file:', err);
      setDocError(new Error('Failed to download file'));
    }
  };

  // Open in new tab function
  const openInNewTab = async () => {
    if (!documentId) return;

    const baseUrl = env.API_URL;
    const apiUrl = `${baseUrl}/knowledge/documents/${documentId}/file?format=pdf`;
    const token = authStorage.getAccessToken();

    if (!token) {
      setDocError(new Error('Please sign in to view documents'));
      return;
    }

    try {
      const response = await fetch(apiUrl, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to open file');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      // Open in new tab
      window.open(url, '_blank');

      // Clean up after a delay
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err) {
      console.error('Failed to open file:', err);
      setDocError(new Error('Failed to open file'));
    }
  };

  // Manual data fetching
  useEffect(() => {
    if (!documentId) return;

    console.log('Starting manual fetch for documentId:', documentId);

    const baseUrl = env.API_URL;
    const apiUrl = `${baseUrl}/knowledge/documents/${documentId}`;

    console.log('Fetching from URL:', apiUrl);

    setIsLoading(true);

    // Get auth token
    const token = authStorage.getAccessToken();

    const headers: HeadersInit = {
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    fetch(apiUrl, {
      method: 'GET',
      headers,
      mode: 'cors'
    })
      .then(response => {
        console.log('Fetch response received:', response.status, response.ok);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        return response.json();
      })
      .then(data => {
        console.log('Document data received:', data);

        // Map the response to our DocumentDetails interface
        const documentDetails: DocumentDetails = {
          id: data.id || data.doc_id || documentId,
          title: data.title || data.filename || `Document ${documentId}`,
          summary: data.summary || data.description || '',
          type: data.type || 'document',
          status: data.status || 'ready',
          tags: data.tags || [],
          attributes: data.attributes || {},
          created_at: data.created_at || new Date().toISOString(),
          updated_at: data.updated_at || new Date().toISOString(),
          file_size: data.file_size,
          page_count: data.page_count,
          file_url: data.file_url,
          thumbnail_url: data.thumbnail_url,
          metadata: data.metadata
        };

        setDocument(documentDetails);
        setIsLoading(false);
        console.log('Document loaded successfully');
      })
      .catch(error => {
        console.error('Fetch error:', error);
        setDocError(error);
        setIsLoading(false);
      });
  }, [documentId]);

  const typedDocument = document;

  // Handle page navigation from citations
  const handlePageNavigate = (pageNumber: number, textSnippet?: string) => {
    console.log('🔍 Navigating to page:', pageNumber, 'with text:', textSnippet);
    setCurrentPdfPage(pageNumber);
    // Set highlight text from citation snippet
    if (textSnippet) {
      // Extract first 50 chars for highlighting
      const searchText = textSnippet.substring(0, 50).replace(/\.\.\.$/, '').trim();
      setHighlightText(searchText);
      // Clear highlight after 5 seconds
      setTimeout(() => setHighlightText(''), 5000);
    }
  };

  // Enhanced logging for debugging
  console.log('Document ID:', documentId);
  console.log('Document state:', { data: document, isLoading, error: docError });

  // Log errors for debugging
  if (docError) {
    console.error('Error fetching document details:', docError);
  }

  // Custom breadcrumbs with document title
  const breadcrumbs = React.useMemo(() => {
    // Build custom breadcrumbs for knowledge > ask-iq > Document
    const customBreadcrumbs = [
      {
        label: slug,
        path: `/${slug}`,
        isClickable: true
      },
      {
        label: 'knowledge',
        path: `/${slug}/knowledge`,
        isClickable: true
      },
      {
        label: 'knowledge-iq',
        path: `/${slug}/knowledge/knowledge-iq`,
        isClickable: true
      },
      {
        label: 'ask',
        path: `/${slug}/knowledge/knowledge-iq/ask`,
        isClickable: true
      }
    ];

    // Add document title as the last breadcrumb
    if (typedDocument) {
      customBreadcrumbs.push({
        label: typedDocument.title,
        path: `/${slug}/knowledge/knowledge-iq/ask/${documentId}`,
        isClickable: false
      });
    } else if (documentId) {
      customBreadcrumbs.push({
        label: `Document ${documentId.slice(0, 8)}...`,
        path: `/${slug}/knowledge/knowledge-iq/ask/${documentId}`,
        isClickable: false
      });
    }

    return customBreadcrumbs;
  }, [typedDocument, documentId, slug]);

  const quickActions = typedDocument
    ? [
        {
          id: 'summarize',
          label: 'Summarize',
          userPrompt: 'Summarize the key points from this document',
        },
        {
          id: 'explain',
          label: 'Key Concepts',
          userPrompt: 'Explain the main concepts in this document',
        },
        {
          id: 'takeaways',
          label: 'Takeaways',
          userPrompt: 'What are the key takeaways from this document?',
        },
        {
          id: 'examples',
          label: 'Examples',
          userPrompt: 'Show me examples from this document',
        },
      ]
    : [];

  const assistantPanel = (
    <>
      {!isLoading && typedDocument ? (
        <div className="flex-shrink-0 flex gap-1 px-2 py-1.5 border-b bg-muted/30">
          <Button
            type="button"
            variant={leftPanel === 'chat' ? 'secondary' : 'ghost'}
            size="sm"
            className="h-8 flex-1 sm:flex-none sm:h-7 text-xs"
            onClick={() => setLeftPanel('chat')}
          >
            Chat
          </Button>
          <Button
            type="button"
            variant={leftPanel === 'graph' ? 'secondary' : 'ghost'}
            size="sm"
            className="h-8 flex-1 sm:flex-none sm:h-7 text-xs"
            onClick={() => setLeftPanel('graph')}
          >
            Graph
          </Button>
        </div>
      ) : null}
      {isLoading ? (
        <div className="p-3 sm:p-4">
          <Card className="p-4">
            <Skeleton className="h-4 w-3/4 mb-2" />
            <Skeleton className="h-3 w-1/2" />
          </Card>
        </div>
      ) : typedDocument ? (
        leftPanel === 'chat' ? (
          <DocumentAIChat
            documentId={documentId}
            documentTitle={typedDocument.title}
            documentSummary={typedDocument.summary}
            documentType={typedDocument.type}
            pageCount={typedDocument.page_count}
            fileSize={typedDocument.file_size}
            onPageNavigate={handlePageNavigate}
            quickActions={quickActions}
          />
        ) : (
          <div className="flex min-h-[240px] w-full min-w-0 flex-1 flex-col overflow-hidden">
            <DocumentKnowledgeGraph documentId={documentId} />
          </div>
        )
      ) : (
        <div className="flex items-center justify-center h-full min-h-[12rem] p-4">
          <p className="text-muted-foreground text-center text-sm">Unable to load document details</p>
        </div>
      )}
    </>
  );

  const documentPanel =
    typedDocument || !isLoading ? (
      <DocumentViewer
        documentId={documentId}
        fileName={typedDocument?.title || `Document ${documentId}`}
        fileUrl={typedDocument?.file_url}
        currentPage={currentPdfPage}
        highlightText={highlightText}
        onPageChange={setCurrentPdfPage}
      />
    ) : null;

  return (
    <div className="h-full flex min-h-0 min-w-0 flex-col bg-background overflow-hidden">
      {/* Header */}
      <div className="flex-shrink-0 pt-2 px-2 sm:px-3 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 overflow-hidden">
          <HeaderV2
            navigationStyle="breadcrumb"
            onBack={smartGoBack}
            breadcrumbs={breadcrumbs}
            onBreadcrumbNavigate={navigateToBreadcrumb}
          />
        </div>
        <div className="flex items-center gap-1 shrink-0 self-end sm:self-auto">
          <Button
            onClick={downloadFile}
            size="sm"
            variant="ghost"
            className="h-8 w-8 sm:h-7 sm:w-7 p-0"
            title="Download"
          >
            <Download className="h-3.5 w-3.5" />
          </Button>
          <Button
            onClick={openInNewTab}
            size="sm"
            variant="ghost"
            className="h-8 w-8 sm:h-7 sm:w-7 p-0"
            title="Open in new tab"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Main: stacked &lt; lg; side-by-side lg+ */}
      <div className="flex-1 flex min-h-0 min-w-0 flex-col border-t lg:flex-row lg:overflow-hidden">
        {isCompactLayout ? (
          <>
            <div className="flex shrink-0 items-stretch gap-1 border-b border-border bg-muted/30 p-1.5">
              <Button
                type="button"
                variant={compactMain === 'tools' ? 'secondary' : 'outline'}
                size="sm"
                className="h-9 flex-1 text-xs"
                onClick={() => setCompactMain('tools')}
              >
                Chat & graph
              </Button>
              <Button
                type="button"
                variant={compactMain === 'document' ? 'secondary' : 'outline'}
                size="sm"
                className="h-9 flex-1 text-xs"
                onClick={() => setCompactMain('document')}
              >
                Document
              </Button>
            </div>
            <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
              {compactMain === 'tools' ? assistantPanel : documentPanel}
            </div>
          </>
        ) : (
          <>
            <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden border-border lg:w-1/2 lg:max-w-[50%] lg:flex-none lg:border-r">
              {assistantPanel}
            </div>
            <div className="flex min-h-0 min-w-0 w-full flex-1 flex-col overflow-hidden lg:h-full lg:w-1/2">
              {documentPanel}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
