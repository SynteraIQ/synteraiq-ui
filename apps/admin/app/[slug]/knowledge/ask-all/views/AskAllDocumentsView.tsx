'use client';

import { HeaderV2, Card, Button, Skeleton } from '@synteraiq/design-system';
import { FileText } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import React, { useState, useEffect } from 'react';
import { MultiDocumentViewer } from '../components/MultiDocumentViewer';
import { MultiDocumentAIChat } from '../components/MultiDocumentAIChat';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';

interface Document {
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

interface AskAllDocumentsViewProps {
  slug: string;
}

export function AskAllDocumentsView({ slug }: AskAllDocumentsViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
  
  const [currentDocumentIndex, setCurrentDocumentIndex] = useState(0);
  const [initialQuestion, setInitialQuestion] = useState<string>('');
  
  // Get initial question from URL params if provided
  useEffect(() => {
    const question = searchParams?.get('q');
    if (question) {
      setInitialQuestion(question);
    }
  }, [searchParams]);
  
  // Fetch all ready documents
  const { data: documentsData, isLoading, error } = useFetchKnowledgeDocuments({
    page: 1,
    page_size: 100, // Get more documents
    status_filter: 'ready' // Only get documents that are ready for Q&A
  });
  
  // Use documents from API (already filtered by status_filter: 'ready')
  console.log('Raw documents from API:', documentsData?.documents);
  if (documentsData?.documents) {
    documentsData.documents.forEach(doc => {
      console.log('Document:', doc.id, 'Status:', doc.status, 'Title:', doc.title);
    });
  }
  // Since we're already filtering with status_filter: 'ready' in the API call,
  // we should use the documents directly
  const readyDocuments = documentsData?.documents || [];
  console.log('Ready documents count:', readyDocuments.length);
  const currentDocument = readyDocuments[currentDocumentIndex];
  
  // Navigation handlers
  const handlePreviousDocument = () => {
    if (currentDocumentIndex > 0) {
      setCurrentDocumentIndex(currentDocumentIndex - 1);
    }
  };
  
  const handleNextDocument = () => {
    if (currentDocumentIndex < readyDocuments.length - 1) {
      setCurrentDocumentIndex(currentDocumentIndex + 1);
    }
  };
  
  if (isLoading) {
    return (
      <div className="h-full flex flex-col bg-background overflow-hidden">
        <div className="flex-shrink-0 pt-2 pl-2">
          <HeaderV2
            navigationStyle="breadcrumb"
            onBack={smartGoBack}
            breadcrumbs={breadcrumbs}
            onBreadcrumbNavigate={navigateToBreadcrumb}
          />
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
      </div>
    );
  }
  
  if (error || readyDocuments.length === 0) {
    return (
      <div className="h-full flex flex-col bg-background overflow-hidden">
        <div className="flex-shrink-0 pt-2 pl-2">
          <HeaderV2
            navigationStyle="breadcrumb"
            onBack={smartGoBack}
            breadcrumbs={breadcrumbs}
            onBreadcrumbNavigate={navigateToBreadcrumb}
          />
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              {error ? 'Failed to load documents' : 'No processed documents available'}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => router.push('/docs')}
            >
              Go to Documents
            </Button>
          </div>
        </div>
      </div>
    );
  }
  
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
          <MultiDocumentAIChat
            documents={readyDocuments}
            initialQuestion={initialQuestion}
            quickActions={[
              {
                id: 'compare',
                label: 'Compare Documents',
                userPrompt: 'Compare and highlight the differences between these documents'
              },
              {
                id: 'summarize',
                label: 'Summarize All',
                userPrompt: 'Provide a summary of all the documents'
              },
              {
                id: 'common',
                label: 'Common Themes',
                userPrompt: 'What are the common themes across all documents?'
              },
              {
                id: 'insights',
                label: 'Key Insights',
                userPrompt: 'What are the key insights from all these documents?'
              }
            ]}
          />
        </div>

        {/* Right side - Multi-Document viewer (50% width) */}
        <div className="w-[50%] h-full bg-muted/5 overflow-hidden">
          <MultiDocumentViewer
            documents={readyDocuments}
            currentIndex={currentDocumentIndex}
            onPrevious={handlePreviousDocument}
            onNext={handleNextDocument}
            onSelectDocument={setCurrentDocumentIndex}
          />
        </div>
      </div>
    </div>
  );
}