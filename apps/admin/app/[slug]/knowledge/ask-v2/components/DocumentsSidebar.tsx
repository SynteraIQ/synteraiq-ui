'use client';

import { KnowledgeDocument } from '@/src/features/knowledge/model/types';
import { DocumentFilters } from '@/src/features/knowledge/ui/DocumentFilters/DocumentFilters';
import { calculateDocumentStats } from '@/src/utils/document-stats-utils';
import {
  Badge,
  Button,
  Checkbox,
  ScrollArea,
} from '@synteraiq/design-system';
import {
  FileText,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface DocumentsSidebarProps {
  documents: KnowledgeDocument[];
  isLoading: boolean;
  selectedDocuments: KnowledgeDocument[];
  onDocumentsChange: (documents: KnowledgeDocument[]) => void;
  onAskQuestion?: (question: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  selectedTagsFilter: string[];
  onSelectedTagsFilterChange: (tags: string[]) => void;
  tagFilterInput: string;
  onTagFilterInputChange: (input: string) => void;
  availableTags: string[];
  isLoadingTags: boolean;
  slug: string;
}

export function DocumentsSidebar({
  documents,
  isLoading,
  selectedDocuments,
  onDocumentsChange,
  onAskQuestion,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  selectedTagsFilter,
  onSelectedTagsFilterChange,
  tagFilterInput,
  onTagFilterInputChange,
  availableTags,
  isLoadingTags,
  slug,
}: DocumentsSidebarProps) {
  const router = useRouter();
  const [selectAll, setSelectAll] = useState(false);

  // Calculate stats
  const stats = calculateDocumentStats(documents);
  const selectedCount = selectedDocuments.length;

  // Handle select all
  useEffect(() => {
    if (documents.length > 0) {
      setSelectAll(selectedDocuments.length === documents.length);
    } else {
      setSelectAll(false);
    }
  }, [selectedDocuments, documents]);

  const handleSelectAll = () => {
    if (selectAll) {
      onDocumentsChange([]);
    } else {
      onDocumentsChange(documents);
    }
  };

  const handleDocumentToggle = (document: KnowledgeDocument) => {
    const isSelected = selectedDocuments.some(d => d.id === document.id);
    if (isSelected) {
      onDocumentsChange(selectedDocuments.filter(d => d.id !== document.id));
    } else {
      onDocumentsChange([...selectedDocuments, document]);
    }
  };

  // Handle tag filtering
  const handleSelectTagFilter = (tag: string) => {
    if (!selectedTagsFilter.includes(tag)) {
      onSelectedTagsFilterChange([...selectedTagsFilter, tag]);
    }
  };

  const handleRemoveTagFilter = (tag: string) => {
    onSelectedTagsFilterChange(selectedTagsFilter.filter(t => t !== tag));
  };

  const handleRemoveAllTagsFilter = () => {
    onSelectedTagsFilterChange([]);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-foreground">Documents Library</h3>
          <Badge variant="secondary" className="text-xs">
            {selectedCount} / {documents.length} selected
          </Badge>
        </div>

        {/* Select All Checkbox */}
        <div className="flex items-center gap-2 mt-3">
          <Checkbox
            checked={selectAll}
            onCheckedChange={handleSelectAll}
            disabled={documents.length === 0}
          />
          <span className="text-xs text-muted-foreground">
            Select all documents
          </span>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="px-4 py-3 border-b">
        <DocumentFilters
          className="mb-0"
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          selectedTags={selectedTagsFilter}
          onTagsChange={{
            onSelect: handleSelectTagFilter,
            onRemove: handleRemoveTagFilter,
            onRemoveAll: handleRemoveAllTagsFilter
          }}
          tagFilterInput={tagFilterInput}
          onTagFilterInputChange={onTagFilterInputChange}
          statusFilter={statusFilter}
          onStatusFilterChange={onStatusFilterChange}
          availableTags={availableTags}
          isLoadingTags={isLoadingTags}
        />
      </div>

      {/* Documents List */}
      <ScrollArea className="flex-1">
        <div className="px-4 py-3">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
              <span className="ml-2 text-sm text-muted-foreground">Loading documents...</span>
            </div>
          ) : documents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <FileText className="h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground mb-2">No documents found</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push(`/${slug}/knowledge/upload`)}
                className="text-xs h-7 px-3"
              >
                Go to Upload
              </Button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {documents.map((document) => {
                const isSelected = selectedDocuments.some(d => d.id === document.id);

                return (
                  <div
                    key={document.id}
                    className="flex items-center gap-2 hover:bg-muted/30 p-1.5 rounded-md transition-colors cursor-pointer"
                    onClick={() => handleDocumentToggle(document)}
                  >
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => {}}
                      className="pointer-events-none"
                    />
                    <span className="text-sm text-foreground select-none line-clamp-1">
                      {document.title}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Bottom Actions */}
      {selectedCount > 0 && (
        <div className="border-t px-4 py-3 bg-background">
          <p className="text-xs text-muted-foreground text-center">
            {selectedCount} document{selectedCount !== 1 ? 's' : ''} selected for querying
          </p>
        </div>
      )}
    </div>
  );
}
