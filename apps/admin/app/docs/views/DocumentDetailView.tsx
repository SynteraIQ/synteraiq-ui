'use client';

import { HeaderV2, Card, Button, Skeleton } from '@synteraiq/design-system';
import { FileText } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import React, { useState, useEffect } from 'react';
import { DocumentViewer } from '../components/DocumentViewer';
import { DocumentAIChat } from '../components/DocumentAIChat';
import { authStorage } from '@/src/features/auth/utils/auth-storage';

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
}

export function DocumentDetailView({ documentId }: DocumentDetailViewProps) {
  const router = useRouter();
  const { smartGoBack, breadcrumbs: defaultBreadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

  // Debug documentId
  console.log('DocumentDetailView received documentId:', documentId);
  console.log('documentId type:', typeof documentId);
  console.log('documentId truthy:', !!documentId);

  // Document state management
  const [document, setDocument] = useState<DocumentDetails | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [docError, setDocError] = useState<Error | null>(null);
  const [currentPdfPage, setCurrentPdfPage] = useState<number>(1);
  const [highlightText, setHighlightText] = useState<string>('');

  // Manual data fetching
  useEffect(() => {
    if (!documentId) return;

    console.log('Starting manual fetch for documentId:', documentId);

    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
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
    if (!defaultBreadcrumbs || defaultBreadcrumbs.length === 0) {
      return defaultBreadcrumbs;
    }

    // Create a copy of breadcrumbs
    const customBreadcrumbs = [...defaultBreadcrumbs];

    // If we have a document and we're on the document detail page, update the last breadcrumb
    if (typedDocument && customBreadcrumbs.length > 0) {
      const lastBreadcrumb = customBreadcrumbs[customBreadcrumbs.length - 1];

      // Check if the last breadcrumb is the document ID
      if (lastBreadcrumb.label === documentId || lastBreadcrumb.path.includes(documentId)) {
        // Replace with document title
        customBreadcrumbs[customBreadcrumbs.length - 1] = {
          ...lastBreadcrumb,
          label: typedDocument.title
        };
      }
    }

    return customBreadcrumbs;
  }, [defaultBreadcrumbs, typedDocument, documentId]);




  return (
    <div className="h-full flex flex-col bg-background overflow-hidden">
      {/* Header */}
      <div className="flex-shrink-0 pt-2 pl-2">
        <HeaderV2
          navigationStyle="breadcrumb"
          onBack={smartGoBack}
          breadcrumbs={breadcrumbs}
          onBreadcrumbNavigate={navigateToBreadcrumb}
        />
      </div>

      {/* Main content area - takes remaining height */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left side - AI Chat (50% width) */}
        <div className="w-[50%] border-r border-t flex flex-col h-full overflow-hidden">
          {isLoading ? (
            <div className="p-4">
              <Card className="p-4">
                <Skeleton className="h-4 w-3/4 mb-2" />
                <Skeleton className="h-3 w-1/2" />
              </Card>
            </div>
          ) : typedDocument ? (
            <DocumentAIChat
              documentId={documentId}
              documentTitle={typedDocument.title}
              documentSummary={typedDocument.summary}
              documentType={typedDocument.type}
              pageCount={typedDocument.page_count}
              fileSize={typedDocument.file_size}
              onPageNavigate={handlePageNavigate}
              quickActions={[
                {
                  id: 'summarize',
                  label: 'Summarize',
                  userPrompt: 'Summarize the key points from this document'
                },
                {
                  id: 'explain',
                  label: 'Key Concepts',
                  userPrompt: 'Explain the main concepts in this document'
                },
                {
                  id: 'takeaways',
                  label: 'Takeaways',
                  userPrompt: 'What are the key takeaways from this document?'
                },
                {
                  id: 'examples',
                  label: 'Examples',
                  userPrompt: 'Show me examples from this document'
                }
              ]}
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <p className="text-muted-foreground">Unable to load document details</p>
            </div>
          )}
        </div>

        {/* Right side - Document viewer (50% width) */}
        <div className="w-[50%] h-full bg-muted/5 overflow-hidden">
          <DocumentViewer
            documentId={documentId}
            fileName={typedDocument?.title || `Document ${documentId}`}
            fileUrl={typedDocument?.file_url}
            currentPage={currentPdfPage}
            highlightText={highlightText}
            onPageChange={setCurrentPdfPage}
          />
        </div>
      </div>
    </div>
  );
}
