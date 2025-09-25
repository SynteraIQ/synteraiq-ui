'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { useFetchDocumentTopics } from '@/src/features/knowledge/api/useFetchDocumentTopics';
import { useFetchDocumentFAQs } from '@/src/features/knowledge/api/useFetchDocumentFAQs';
import { KnowledgeDocument, TopicItem } from '@/src/features/knowledge/model/types';
import { useIQContext } from '@/src/hooks/useIQContext';
import { useIqPanel } from '@synteraiq/design-system';
import { UpdateTagsDialog } from '@/src/features/knowledge/ui/UpdateTagsDialog/UpdateTagsDialog';

interface KnowledgeDocumentIQContextType {
  documents: KnowledgeDocument[];
  selectedDocument: KnowledgeDocument | null;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  isLoading: boolean;

  // Document-specific topics and FAQs
  documentTopics: TopicItem[];
  documentFAQs: string[];
  isLoadingDocumentTopics: boolean;
  isLoadingDocumentFAQs: boolean;

  // Filtering and search
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedTagsFilter: string[];
  setSelectedTagsFilter: (tags: string[]) => void;
  tagFilterInput: string;
  setTagFilterInput: (input: string) => void;

  // Actions
  handleDocumentClick: (document: KnowledgeDocument) => void;
  handleDetailsTabClick: () => void;
  handlePageChange: (page: number) => void;
  handlePageSizeChange: (pageSize: number) => void;
  setSelectedDocument: (document: KnowledgeDocument | null) => void;

  // UpdateTagsDialog state
  updateTagsOpen: boolean;
  selectedDocumentForTags: KnowledgeDocument | null;

  // UpdateTagsDialog actions
  openUpdateTagsDialog: (document: KnowledgeDocument) => void;
  closeUpdateTagsDialog: () => void;
  handleTagsUpdated: (updatedDocument: KnowledgeDocument) => void;

  // Document management
  onManageDocument: () => void;

  // Refetch functionality
  refetch: () => void;
}

const KnowledgeDocumentIQContext = createContext<KnowledgeDocumentIQContextType | undefined>(undefined);

interface KnowledgeDocumentIQProviderProps {
  children: React.ReactNode;
}

export function KnowledgeDocumentIQProvider({ children }: KnowledgeDocumentIQProviderProps) {
  const { updateActiveView } = useIqPanel();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTagsFilter, setSelectedTagsFilter] = useState<string[]>([]);
  const [tagFilterInput, setTagFilterInput] = useState('');

  // UpdateTagsDialog state
  const [updateTagsOpen, setUpdateTagsOpen] = useState(false);
  const [selectedDocumentForTags, setSelectedDocumentForTags] = useState<KnowledgeDocument | null>(null);

  // Fetch documents with server-side filtering
  const { data: documentsResponse, isLoading, refetch } = useFetchKnowledgeDocuments({
    page: currentPage,
    page_size: pageSize,
    search_query: searchQuery || undefined, // Server-side search
    tags: selectedTagsFilter.length > 0 ? selectedTagsFilter : undefined,
  });

  const documents = documentsResponse?.documents ?? [];
  const totalPages = documentsResponse?.total_pages ?? 1;
  const totalCount = documentsResponse?.total_count ?? 0;

  // Use the reusable IQ context hook
  const iqState = useIQContext(documents, isLoading, {
    defaultSidebarTab: 'details',
    /**
     * Auto-open details sidebar for selected documents
     *
     * When a document is selected, automatically opens the details tab
     * showing document information, metadata, and actions.
     */
    onItemSelect: (document) => {
      // Always show details tab for selected documents
      return 'details';
    }
  });

  // Fetch document-specific topics and FAQs when a document is selected
  const {
    data: documentTopics = [],
    isLoading: isLoadingDocumentTopics
  } = useFetchDocumentTopics(iqState.selectedItem?.id);

  const {
    data: documentFAQs = [],
    isLoading: isLoadingDocumentFAQs
  } = useFetchDocumentFAQs(iqState.selectedItem?.id);

  // Memoize callback functions to prevent infinite re-renders
  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const handlePageSizeChange = useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when page size changes
  }, []);

  const handleSearchQueryChange = useCallback((query: string) => {
    setSearchQuery(query);
    setCurrentPage(1); // Reset to first page when searching
  }, []);

  const handleSelectedTagsFilterChange = useCallback((tags: string[]) => {
    setSelectedTagsFilter(tags);
    setCurrentPage(1); // Reset to first page when filtering
  }, []);

  const handleTagFilterInputChange = useCallback((input: string) => {
    setTagFilterInput(input);
  }, []);

  // UpdateTagsDialog handlers
  const openUpdateTagsDialog = useCallback((document: KnowledgeDocument) => {
    setSelectedDocumentForTags(document);
    setUpdateTagsOpen(true);
  }, []);

  const closeUpdateTagsDialog = useCallback(() => {
    setUpdateTagsOpen(false);
    setSelectedDocumentForTags(null);
  }, []);

  const handleTagsUpdated = useCallback((updatedDocument: KnowledgeDocument) => {
    refetch();
  }, [refetch]);

  // Handle manage document action
  const onManageDocument = useCallback(() => {
    // Check if a document is selected
    if (!iqState.selectedItem) {
      return;
    }
    // Switch to document management view
    updateActiveView('document-management');
  }, [iqState.selectedItem, updateActiveView]);

  // Memoize the context value to prevent unnecessary re-renders
  const value: KnowledgeDocumentIQContextType = useMemo(() => ({
    documents,
    selectedDocument: iqState.selectedItem,
    currentPage,
    totalPages,
    pageSize,
    totalCount,
    isLoading: iqState.isLoading,

    // Document-specific topics and FAQs
    documentTopics,
    documentFAQs,
    isLoadingDocumentTopics,
    isLoadingDocumentFAQs,

    // Filtering and search
    searchQuery,
    setSearchQuery: handleSearchQueryChange,
    selectedTagsFilter,
    setSelectedTagsFilter: handleSelectedTagsFilterChange,
    tagFilterInput,
    setTagFilterInput: handleTagFilterInputChange,

    // Actions
    handleDocumentClick: iqState.handleItemClick,
    handleDetailsTabClick: iqState.handleDetailsTabClick,
    handlePageChange,
    handlePageSizeChange,
    setSelectedDocument: iqState.setSelectedItem,

    // UpdateTagsDialog state
    updateTagsOpen,
    selectedDocumentForTags,

    // UpdateTagsDialog actions
    openUpdateTagsDialog,
    closeUpdateTagsDialog,
    handleTagsUpdated,

    // Document management
    onManageDocument,

    // Refetch
    refetch,
  }), [
    documents,
    iqState.selectedItem,
    iqState.isLoading,
    iqState.handleItemClick,
    iqState.handleDetailsTabClick,
    iqState.setSelectedItem,
    currentPage,
    totalPages,
    pageSize,
    totalCount,
    documentTopics,
    documentFAQs,
    isLoadingDocumentTopics,
    isLoadingDocumentFAQs,
    searchQuery,
    handleSearchQueryChange,
    selectedTagsFilter,
    handleSelectedTagsFilterChange,
    tagFilterInput,
    handleTagFilterInputChange,
    handlePageChange,
    handlePageSizeChange,
    updateTagsOpen,
    selectedDocumentForTags,
    openUpdateTagsDialog,
    closeUpdateTagsDialog,
    handleTagsUpdated,
    onManageDocument,
    refetch,
  ]);

  return (
    <KnowledgeDocumentIQContext.Provider value={value}>
      {children}

      {/* UpdateTagsDialog */}
      <UpdateTagsDialog
        document={selectedDocumentForTags}
        open={updateTagsOpen}
        onOpenChange={setUpdateTagsOpen}
        onTagsUpdated={handleTagsUpdated}
      />
    </KnowledgeDocumentIQContext.Provider>
  );
}

export function useKnowledgeDocumentIQ() {
  const context = useContext(KnowledgeDocumentIQContext);

  if (context === undefined) {
    throw new Error('useKnowledgeDocumentIQ must be used within a KnowledgeDocumentIQProvider');
  }

  return context;
}