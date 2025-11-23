'use client';

import { KnowledgeDocument } from '@/src/features/platform/knowledge/model/types';
import { DocumentFilters } from '@/src/features/platform/knowledge/ui/DocumentFilters/DocumentFilters';
import { calculateDocumentStats } from '@/src/features/platform/knowledge/utils/document-stats-utils';
import {
  Button,
  Checkbox,
  ScrollArea,
  Badge,
} from '@synteraiq/design-system';
import {
  FileText,
  ChevronDown,
  ChevronRight,
  Filter,
  ExternalLink,
} from 'lucide-react';
import { useState } from 'react';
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
  const [filtersExpanded, setFiltersExpanded] = useState(false);

  // Calculate stats
  const stats = calculateDocumentStats(documents);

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
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">Documents Library</h3>
          <Button
            variant="outline"
            size="sm"
            className="h-7 px-2 text-xs font-medium hover:bg-secondary/80 transition-all hover:scale-[1.02]"
            onClick={() => router.push(`/${slug}/knowledge/documents-library`)}
            title="View all documents"
          >
            <span>
              {selectedDocuments.length > 0
                ? `${selectedDocuments.length} selected`
                : `${documents.length} document${documents.length !== 1 ? 's' : ''}`
              }
            </span>
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="border-b">
        <button
          onClick={() => setFiltersExpanded(!filtersExpanded)}
          className="w-full px-4 py-2 flex items-center justify-between hover:bg-muted/30 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs font-medium">Filters</span>
            {(searchQuery || selectedTagsFilter.length > 0 || statusFilter) && (
              <Badge variant="secondary" className="text-xs h-4 px-1">
                {[searchQuery && 1, selectedTagsFilter.length, statusFilter && 1].filter(Boolean).reduce((a, b) => Number(a) + Number(b), 0)}
              </Badge>
            )}
          </div>
          {filtersExpanded ? (
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
          )}
        </button>

        {filtersExpanded && (
          <div className="px-4 py-3 border-t">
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
        )}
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
                      onCheckedChange={() => { }}
                      className="pointer-events-none rounded h-4 w-4"
                    />
                    <span
                      className="text-xs text-foreground select-none line-clamp-1"
                      title={document.title}
                    >
                      {document.title}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
