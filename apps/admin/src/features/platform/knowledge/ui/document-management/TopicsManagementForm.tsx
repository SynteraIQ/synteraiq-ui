'use client';

import { useState, useEffect } from 'react';
import { Hash, Save, X } from 'lucide-react';
import {
  Card,
  Button,
  Badge,
  Autocomplete,
  Skeleton
} from '@synteraiq/design-system';
import { useFetchKnowledgeTopics } from '@/src/features/platform/knowledge/api/useFetchKnowledgeTopics';
import { useFetchDocumentTopics } from '@/src/features/platform/knowledge/api/useFetchDocumentTopics';
import { useUpdateDocumentTopics } from '@/src/features/platform/knowledge/api/useUpdateDocumentTopics';
import { useFetchDocumentFAQs } from '@/src/features/platform/knowledge/api/useFetchDocumentFAQs';

interface TopicsManagementFormProps {
  documentId: string;
}

export function TopicsManagementForm({ documentId }: TopicsManagementFormProps) {
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [userInput, setUserInput] = useState('');
  const [hasChanges, setHasChanges] = useState(false);

  // Fetch all available topics for autocomplete
  const { data: allTopics = [], isLoading: isLoadingAllTopics } = useFetchKnowledgeTopics();

  // Fetch current document topics
  const { data: documentTopics = [], isLoading: isLoadingDocumentTopics } = useFetchDocumentTopics(documentId);

  // Update topics mutation
  const { mutate: updateTopics, isPending: isUpdating, error: updateError } = useUpdateDocumentTopics();

  // Initialize selected topics when document topics load
  useEffect(() => {
    if (documentTopics.length > 0) {
      const topicLabels = documentTopics.map(topic => topic.label);
      setSelectedTopics(topicLabels);
    }
  }, [documentTopics]);

  // Track changes
  useEffect(() => {
    const originalTopics = documentTopics.map(topic => topic.label).sort();
    const currentTopics = [...selectedTopics].sort();
    setHasChanges(JSON.stringify(originalTopics) !== JSON.stringify(currentTopics));
  }, [selectedTopics, documentTopics]);

  // Handle topic selection
  const handleSelectTopic = (topic: string) => {
    if (!selectedTopics.includes(topic)) {
      setSelectedTopics(prev => [...prev, topic]);
    }
  };

  // Handle topic removal
  const handleRemoveTopic = (topic: string) => {
    setSelectedTopics(prev => prev.filter(t => t !== topic));
  };

  // Handle remove all topics
  const handleRemoveAllTopics = () => {
    setSelectedTopics([]);
  };

  // Handle reset to original
  const handleReset = () => {
    const originalTopics = documentTopics.map(topic => topic.label);
    setSelectedTopics(originalTopics);
    setUserInput('');
  };

  // Handle save
  const handleSave = () => {
    updateTopics({ docId: documentId, topics: selectedTopics });
  };

  // Get available topics for autocomplete
  const availableTopics = allTopics.map(topic => topic.label);

  return (
    <Card className="p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Hash className="h-5 w-5 text-primary" />
          <div>
            <h2 className="text-lg font-semibold text-foreground">Topics Management</h2>
            <p className="text-sm text-muted-foreground">
              Manage topics associated with this document
            </p>
          </div>
        </div>

        {/* Topics Form */}
        <div className="space-y-4">
          {isLoadingDocumentTopics ? (
            <div className="space-y-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <div>
              <Autocomplete
                selectedValues={selectedTopics}
                userInput={userInput}
                autocompleteSuggestions={availableTopics}
                onSelect={handleSelectTopic}
                onRemove={handleRemoveTopic}
                onRemoveAll={handleRemoveAllTopics}
                onInputChange={setUserInput}
                placeholder="Type to search or add new topics..."
                disabled={isLoadingAllTopics || isUpdating}
                label="Document Topics"
              />
            </div>
          )}

          {/* Loading state for all topics */}
          {isLoadingAllTopics && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="h-3 w-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              Loading available topics...
            </div>
          )}

          {/* Current topic count */}
          {selectedTopics.length > 0 && (
            <p className="text-sm text-muted-foreground">
              {selectedTopics.length} topic{selectedTopics.length !== 1 ? 's' : ''} selected
            </p>
          )}
        </div>

        {/* Error display */}
        {updateError && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-md p-3">
            <p className="text-sm text-destructive">
              Error updating topics: {updateError.message}
            </p>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex items-center gap-3">
          <Button
            onClick={handleSave}
            disabled={!hasChanges || isUpdating || isLoadingDocumentTopics}
            loading={isUpdating}
            className="flex items-center gap-2"
          >
            <Save className="h-4 w-4" />
            {isUpdating ? 'Saving...' : 'Save Topics'}
          </Button>

          <Button
            variant="outline"
            onClick={handleReset}
            disabled={!hasChanges || isUpdating || isLoadingDocumentTopics}
            className="flex items-center gap-2"
          >
            <X className="h-4 w-4" />
            Reset
          </Button>

          {hasChanges && (
            <p className="text-sm text-muted-foreground">
              You have unsaved changes
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}