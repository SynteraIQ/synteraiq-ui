'use client';

import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { useFetchDocumentTags } from '@/src/features/knowledge/api/useFetchDocumentTags';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { formatSlugToTitle } from '@/src/utils/slug-formatter-utils';
import {
  PanelWrapper,
  Panel,
  PanelHeader,
  PanelItem,
  PanelContent,
  usePanelContext,
} from '@synteraiq/design-system';
import { FileText, MessageSquare } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import React from 'react';
import { DocumentsSidebar } from '../components/DocumentsSidebar';
import { AskV2Chat, AskV2ChatHandle } from '../components/AskV2Chat';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { KnowledgeDocument } from '@/src/features/knowledge/model/types';

interface AskV2ViewProps {
  slug: string;
}

export function AskV2View({ slug }: AskV2ViewProps) {
  return (
    <div className="h-[calc(100vh-2.5rem)] [&>div]:h-full">
      <PanelWrapper defaultPanelId="chat">
        <AskV2ViewComponent slug={slug} />
      </PanelWrapper>
    </div>
  );
}

function AskV2ViewComponent({ slug }: AskV2ViewProps) {
  const { smartGoBack, navigateToBreadcrumb } = useSmartNavigation();
  const [selectedDocuments, setSelectedDocuments] = useState<KnowledgeDocument[]>([]);
  const [documentIds, setDocumentIds] = useState<string[]>([]);
  const chatRef = useRef<AskV2ChatHandle>(null);
  const { setActivePanelId } = usePanelContext();

  // State for filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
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
    status_filter: statusFilter,
    tags_filter: selectedTagsFilter
  });

  // Fetch available tags
  const { data: tagsData, isLoading: isLoadingTags } = useFetchDocumentTags();

  // Auto-refresh periodically
  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, 10000);
    return () => clearInterval(interval);
  }, [refetch]);

  // Update document IDs when selected documents change
  useEffect(() => {
    const ids = selectedDocuments.map(doc => doc.id);
    setDocumentIds(ids);
  }, [selectedDocuments]);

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

  return (
    <Panel variant="default" className="h-full">
      <PanelHeader className="border-b">
        <HeaderWithContext
          navigationStyle="breadcrumb"
          onBack={smartGoBack}
          breadcrumbs={breadcrumbs}
          onBreadcrumbNavigate={navigateToBreadcrumb}
          showWorkspaceContext={true}
        />
      </PanelHeader>

      {/* Left Panel - Documents Sidebar */}
      <PanelItem id="documents" size="w-96" icon={FileText} label="Documents">
        <PanelContent className="p-0">
          <DocumentsSidebar
            documents={documentsData?.documents || []}
            isLoading={isLoading}
            selectedDocuments={selectedDocuments}
            onDocumentsChange={handleDocumentSelectionChange}
            onAskQuestion={handleAskQuestion}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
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
          />
        </PanelContent>
      </PanelItem>
    </Panel>
  );
}