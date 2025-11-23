'use client';

import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { useFetchKnowledgeDocuments } from '@/src/features/platform/knowledge/api/useFetchKnowledgeDocuments';
import { useFetchDocumentTopics } from '@/src/features/platform/knowledge/api/useFetchDocumentTopics';
import { useFetchDocumentFAQs } from '@/src/features/platform/knowledge/api/useFetchDocumentFAQs';
import { useMutateKnowledgeDocumentDelete } from '@/src/features/platform/knowledge/api/useMutateKnowledgeDocumentDelete';
import { KnowledgeDocument, TopicItem } from '@/src/features/platform/knowledge/model/types';
import { useIQContext } from '@/src/features/platform/common/hooks/useIQContext';
import { usePagination } from '@/src/features/platform/common/hooks/usePagination';
import { useIqPanel } from '@synteraiq/design-system';
import { UpdateTagsDialog } from '@/src/features/platform/knowledge/ui/UpdateTagsDialog/UpdateTagsDialog';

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
  statusFilter: string;
  setStatusFilter: (status: string) => void;
  selectedTagsFilter: string[];
  setSelectedTagsFilter: (tags: string[]) => void;
  tagFilterInput: string;
  setTagFilterInput: (input: string) => void;
  departmentFilter: string;
  setDepartmentFilter: (department: string) => void;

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
  handleDocumentDelete: (document: KnowledgeDocument) => Promise<void>;
  isDeletingDocument: boolean;

  // Refetch functionality
  refetch: () => void;
}

const KnowledgeDocumentIQContext = createContext<KnowledgeDocumentIQContextType | undefined>(undefined);

interface KnowledgeDocumentIQProviderProps {
  children: React.ReactNode;
}

export function KnowledgeDocumentIQProvider({ children }: KnowledgeDocumentIQProviderProps) {
  const { updateActiveView } = useIqPanel();

  // Use common pagination hook
  const pagination = usePagination({ initialPageSize: 15 });

  // Filter states (specific to knowledge documents)
  const [searchQuery, setSearchQueryState] = useState('');
  const [statusFilter, setStatusFilterState] = useState('all');
  const [selectedTagsFilter, setSelectedTagsFilterState] = useState<string[]>([]);
  const [tagFilterInput, setTagFilterInput] = useState('');
  const [departmentFilter, setDepartmentFilterState] = useState('all');
  const [deletingDocumentId, setDeletingDocumentId] = useState<string | null>(null);

  // UpdateTagsDialog state
  const [updateTagsOpen, setUpdateTagsOpen] = useState(false);
  const [selectedDocumentForTags, setSelectedDocumentForTags] = useState<KnowledgeDocument | null>(null);

  // Delete mutation
  const deleteMutation = useMutateKnowledgeDocumentDelete();

  // Memoize query params to ensure proper React Query cache key behavior
  const queryParams = useMemo(() => ({
    page: pagination.currentPage,
    page_size: pagination.pageSize,
    search_query: searchQuery || undefined,
    status_filter: statusFilter !== 'all' ? statusFilter as any : undefined,
    tags: selectedTagsFilter.length > 0 ? selectedTagsFilter : undefined,
    department_ids: departmentFilter !== 'all' ? [departmentFilter] : undefined,
  }), [pagination.currentPage, pagination.pageSize, searchQuery, statusFilter, selectedTagsFilter, departmentFilter]);

  // Fetch documents with server-side filtering
  const { data: documentsResponse, isLoading, refetch } = useFetchKnowledgeDocuments(queryParams);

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

  // Filter change handlers with pagination reset
  const handleSearchQueryChange = useCallback((query: string) => {
    setSearchQueryState(query);
    pagination.resetToFirstPage();
  }, [pagination]);

  const handleStatusFilterChange = useCallback((status: string) => {
    setStatusFilterState(status);
    pagination.resetToFirstPage();
  }, [pagination]);

  const handleSelectedTagsFilterChange = useCallback((tags: string[]) => {
    setSelectedTagsFilterState(tags);
    pagination.resetToFirstPage();
  }, [pagination]);

  const handleTagFilterInputChange = useCallback((input: string) => {
    setTagFilterInput(input);
  }, []);

  const handleDepartmentFilterChange = useCallback((department: string) => {
    setDepartmentFilterState(department);
    pagination.resetToFirstPage();
  }, [pagination]);

  // UpdateTagsDialog handlers
  const openUpdateTagsDialog = useCallback((document: KnowledgeDocument) => {
    setSelectedDocumentForTags(document);
    setUpdateTagsOpen(true);
  }, []);

  const closeUpdateTagsDialog = useCallback(() => {
    setUpdateTagsOpen(false);
    setSelectedDocumentForTags(null);
  }, []);

  // ✅ Cleanup handler for UpdateTags dialog (handles both imperative close and Dialog onOpenChange)
  const handleUpdateTagsDialogChange = useCallback((open: boolean) => {
    if (!open) {
      closeUpdateTagsDialog();
    } else {
      setUpdateTagsOpen(true);
    }
  }, [closeUpdateTagsDialog]);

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

  // Handle document delete
  const handleDocumentDelete = useCallback(async (document: KnowledgeDocument) => {
    // Confirm deletion
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${document.title}"? This action cannot be undone.`
    );

    if (confirmDelete) {
      setDeletingDocumentId(document.id);
      try {
        await deleteMutation.mutateAsync(document.id);
        // Clear selection if the deleted document was selected
        if (iqState.selectedItem?.id === document.id) {
          iqState.setSelectedItem(null);

        }
        // Refetch documents list
        refetch();
      } catch (error) {
        console.error('Failed to delete document:', error);
      } finally {
        setDeletingDocumentId(null);
      }
    }
  }, [deleteMutation, iqState, updateActiveView, refetch]);

  // Auto-select first document when documents are loaded
  useEffect(() => {
    // Only auto-select if:
    // 1. Documents are available
    // 2. No document is currently selected
    // 3. Not currently loading
    if (documents.length > 0 && !iqState.selectedItem && !isLoading) {
      // Auto-select the first document without opening the sidebar
      iqState.setSelectedItem(documents[0]);
    }
  }, [documents, iqState.selectedItem, iqState.setSelectedItem, isLoading]);

  // Memoize the context value to prevent unnecessary re-renders
  const value: KnowledgeDocumentIQContextType = useMemo(() => ({
    documents,
    selectedDocument: iqState.selectedItem,
    currentPage: pagination.currentPage,
    totalPages,
    pageSize: pagination.pageSize,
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
    statusFilter,
    setStatusFilter: handleStatusFilterChange,
    selectedTagsFilter,
    setSelectedTagsFilter: handleSelectedTagsFilterChange,
    tagFilterInput,
    setTagFilterInput: handleTagFilterInputChange,
    departmentFilter,
    setDepartmentFilter: handleDepartmentFilterChange,

    // Actions
    handleDocumentClick: iqState.handleItemClick,
    handleDetailsTabClick: iqState.handleDetailsTabClick,
    handlePageChange: pagination.handlePageChange,
    handlePageSizeChange: pagination.handlePageSizeChange,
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
    handleDocumentDelete,
    isDeletingDocument: deletingDocumentId === iqState.selectedItem?.id,

    // Refetch
    refetch,
  }), [
    documents,
    iqState.selectedItem,
    iqState.isLoading,
    iqState.handleItemClick,
    iqState.handleDetailsTabClick,
    iqState.setSelectedItem,
    pagination.currentPage,
    pagination.pageSize,
    pagination.handlePageChange,
    pagination.handlePageSizeChange,
    totalPages,
    totalCount,
    documentTopics,
    documentFAQs,
    isLoadingDocumentTopics,
    isLoadingDocumentFAQs,
    searchQuery,
    handleSearchQueryChange,
    statusFilter,
    handleStatusFilterChange,
    selectedTagsFilter,
    handleSelectedTagsFilterChange,
    tagFilterInput,
    handleTagFilterInputChange,
    departmentFilter,
    handleDepartmentFilterChange,
    updateTagsOpen,
    selectedDocumentForTags,
    openUpdateTagsDialog,
    closeUpdateTagsDialog,
    handleTagsUpdated,
    onManageDocument,
    handleDocumentDelete,
    deletingDocumentId,
    refetch,
  ]);

  return (
    <KnowledgeDocumentIQContext.Provider value={value}>
      {children}

      {/* UpdateTagsDialog */}
      <UpdateTagsDialog
        document={selectedDocumentForTags}
        open={updateTagsOpen}
        onOpenChange={handleUpdateTagsDialogChange}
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