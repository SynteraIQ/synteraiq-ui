'use client';

import { useFetchKnowledgeDocuments } from '@/src/features/platform/knowledge/api/useFetchKnowledgeDocuments';
import { useFetchDocumentTags } from '@/src/features/platform/knowledge/api/useFetchDocumentTags';
import { useFetchAllFAQs } from '@/src/features/platform/knowledge/api/useFetchAllFAQs';
import { useFetchDocumentFAQs } from '@/src/features/platform/knowledge/api/useFetchDocumentFAQs';
import { useSmartNavigation } from '@/src/features/platform/common/hooks/useSmartNavigation';
import { formatSlugToTitle } from '@/src/features/platform/common/utils/slug-formatter-utils';
import {
  PanelWrapper,
  Panel,
  PanelHeader,
  PanelItem,
  PanelContent,
  usePanelContext,
  cn,
} from '@synteraiq/design-system';
import { FileText, MessageSquare, HelpCircle } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import React from 'react';
import { DocumentsSidebar } from '../components/DocumentsSidebar';
import { AskV2Chat, AskV2ChatHandle } from '../components/AskV2Chat';
import { FAQSidebar } from '../components/FAQSidebar';
import { PageHeader } from '@synteraiq/design-system';
import { KnowledgeDocument, DocumentStatus } from '@/src/features/platform/knowledge/model/types';

interface AskV2ViewProps {
  slug: string;
}

export function AskV2View({ slug }: AskV2ViewProps) {
  return (
    <div className="h-full [&>div]:h-full">
      <PanelWrapper defaultPanelId="chat">
        <AskV2ViewComponent slug={slug} />
      </PanelWrapper>
    </div>
  );
}

function AskV2ViewComponent({ slug }: AskV2ViewProps) {
  const { smartGoBack } = useSmartNavigation();
  const searchParams = useSearchParams();
  const documentIdFromUrl = searchParams.get('documentId');
  const lastAppliedUrlDocumentId = useRef<string | null>(null);
  const [selectedDocuments, setSelectedDocuments] = useState<KnowledgeDocument[]>([]);
  const [isFAQCollapsed, setIsFAQCollapsed] = useState(false);
  const chatRef = useRef<AskV2ChatHandle>(null);
  const { setActivePanelId } = usePanelContext();

  // State for filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<DocumentStatus | ''>('');
  const [selectedTagsFilter, setSelectedTagsFilter] = useState<string[]>([]);
  const [tagFilterInput, setTagFilterInput] = useState('');

  // Fetch documents
  const {
    data: documentsData,
    isLoading,
    refetch
  } = useFetchKnowledgeDocuments({
    page: 1,
    page_size: 100,
    search_query: searchQuery,
    status_filter: statusFilter as DocumentStatus | undefined,
    tags: selectedTagsFilter
  });

  // Fetch available tags
  const { data: tagsData, isLoading: isLoadingTags } = useFetchDocumentTags();

  // Get all documents
  const allDocuments = documentsData?.documents || [];

  useEffect(() => {
    if (!documentIdFromUrl) {
      lastAppliedUrlDocumentId.current = null;
      return;
    }
    if (isLoading) return;
    if (lastAppliedUrlDocumentId.current === documentIdFromUrl) return;
    const doc = allDocuments.find((d) => d.id === documentIdFromUrl);
    if (doc) {
      setSelectedDocuments([doc]);
      lastAppliedUrlDocumentId.current = documentIdFromUrl;
    }
  }, [documentIdFromUrl, isLoading, allDocuments]);

  // If no documents are selected (checkboxes), use all documents for API
  // If some documents are selected, use only those
  const documentsForAPI = selectedDocuments.length > 0 ? selectedDocuments : allDocuments;
  const documentIds = documentsForAPI.map(doc => doc.id);

  // State for aggregated FAQs
  const [aggregatedFAQs, setAggregatedFAQs] = useState<string[]>([]);
  const [isFetchingFAQs, setIsFetchingFAQs] = useState(false);

  // Fetch all FAQs when no documents are selected
  const { data: allFAQsData, isLoading: allFAQsLoading } = useFetchAllFAQs(
    {}, // Empty filter to get all FAQs
    { enabled: selectedDocuments.length === 0 } // Only fetch when no documents selected
  );

  // Fetch FAQs for selected documents
  useEffect(() => {
    const fetchFAQsForSelectedDocs = async () => {
      if (selectedDocuments.length > 0) {
        setIsFetchingFAQs(true);
        try {
          // Import the API function
          const { fetchDocumentFAQs } = await import('@/src/features/platform/knowledge/api/knowledge-api');

          // Fetch FAQs for each selected document
          const faqPromises = selectedDocuments.map(doc =>
            fetchDocumentFAQs(doc.id).catch(() => ({ faqs: [] }))
          );

          const results = await Promise.all(faqPromises);

          // Aggregate and deduplicate FAQs
          const allFAQs = results.flatMap(result => result.faqs || []);
          const uniqueFAQs = [...new Set(allFAQs)];

          setAggregatedFAQs(uniqueFAQs);
        } catch (error) {
          console.error('Error fetching FAQs:', error);
          setAggregatedFAQs([]);
        } finally {
          setIsFetchingFAQs(false);
        }
      } else {
        // Use all FAQs when no documents selected
        setAggregatedFAQs(allFAQsData?.faqs || []);
      }
    };

    fetchFAQsForSelectedDocs();
  }, [selectedDocuments, allFAQsData]);

  // Determine which FAQs to show and loading state
  const faqs = selectedDocuments.length > 0 ? aggregatedFAQs : (allFAQsData?.faqs || []);
  const faqsLoading = selectedDocuments.length > 0 ? isFetchingFAQs : allFAQsLoading;

  // Auto-refresh periodically
  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, 10000);
    return () => clearInterval(interval);
  }, [refetch]);

  // Custom breadcrumbs
  const breadcrumbs = React.useMemo(() => {
    const accountName = formatSlugToTitle(slug);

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
        label: 'Ask Documents',
        path: `/${slug}/knowledge/ask-v2`,
        isClickable: false
      }
    ];
  }, [slug]);

  const handleDocumentSelectionChange = (documents: KnowledgeDocument[]) => {
    setSelectedDocuments(documents);
  };

  // Handle question from sidebar (e.g., from clicking a document quick action)
  const handleAskQuestion = (question: string) => {
    if (chatRef.current) {
      chatRef.current.sendMessage(question);
    }
    setActivePanelId('chat');
  };

  // Handle FAQ click
  const handleFAQClick = (question: string) => {
    if (chatRef.current) {
      chatRef.current.sendMessage(question);
    }
    setActivePanelId('chat');
  };

  // Toggle FAQ panel collapse state
  const handleToggleFAQPanel = () => {
    setIsFAQCollapsed(!isFAQCollapsed);
  };

  return (
    <div className="h-full flex">
      <div className={cn(
        "transition-all duration-300",
        isFAQCollapsed ? "flex-1" : "flex-1"
      )}>
        <Panel variant="default" className="h-full">
          <PanelHeader className="border-b">
            <PageHeader
              title="Ask Documents (V2)"
              showBack={true}
              onBack={smartGoBack}
            />
          </PanelHeader>

          {/* Left Panel - Documents Sidebar */}
          <PanelItem id="documents" size="w-80" icon={FileText} label="Documents">
            <PanelContent className="p-0">
              <DocumentsSidebar
                documents={allDocuments}
                isLoading={isLoading}
                selectedDocuments={selectedDocuments}
                onDocumentsChange={handleDocumentSelectionChange}
                onAskQuestion={handleAskQuestion}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                statusFilter={statusFilter}
                onStatusFilterChange={(status) => setStatusFilter(status as DocumentStatus | '')}
                selectedTagsFilter={selectedTagsFilter}
                onSelectedTagsFilterChange={setSelectedTagsFilter}
                tagFilterInput={tagFilterInput}
                onTagFilterInputChange={setTagFilterInput}
                availableTags={tagsData?.tags || []}
                isLoadingTags={isLoadingTags}
                slug={slug}
              />
            </PanelContent>
          </PanelItem>

          {/* Center Panel - Chat Area */}
          <PanelItem id="chat" icon={MessageSquare} label="Ask Documents">
            <PanelContent className="p-0">
              <AskV2Chat
                ref={chatRef}
                documentIds={documentIds}
                selectedDocuments={selectedDocuments}
                documentsData={documentsData}
                isCorpusEmpty={!isLoading && allDocuments.length === 0}
              />
            </PanelContent>
          </PanelItem>
        </Panel>
      </div>

      {/* Right Panel - FAQ Sidebar (Collapsible) */}
      {!isFAQCollapsed && (
        <div className="w-80 transition-all duration-300">
          <FAQSidebar
            faqs={faqs}
            isLoading={faqsLoading}
            onFAQClick={handleFAQClick}
            isCollapsed={false}
            onToggleCollapse={handleToggleFAQPanel}
          />
        </div>
      )}

      {/* Floating FAQ Button when collapsed */}
      {isFAQCollapsed && (
        <FAQSidebar
          faqs={[]}
          isLoading={false}
          onFAQClick={handleFAQClick}
          isCollapsed={true}
          onToggleCollapse={handleToggleFAQPanel}
        />
      )}
    </div>
  );
}