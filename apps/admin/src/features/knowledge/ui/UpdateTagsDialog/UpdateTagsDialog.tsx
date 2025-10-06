import { useState, useEffect, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Button,
  Autocomplete,
  AutocompleteProps
} from '@synteraiq/design-system';
import { Tags, X } from 'lucide-react';
import { KnowledgeDocument } from '../../model/types';
import { useFetchDocumentTags } from '../../api/useFetchDocumentTags';
import { useUpdateDocumentTags } from '../../api/useUpdateDocumentTags';
import { DEFAULT_MANUAL_TAG, DEFAULT_SOP_TAG } from '../../model/constants';

interface UpdateTagsDialogProps {
  document: KnowledgeDocument | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTagsUpdated?: (updatedDocument: KnowledgeDocument) => void;
}

export function UpdateTagsDialog({
  document,
  open,
  onOpenChange,
  onTagsUpdated
}: UpdateTagsDialogProps) {
  // State for managing tags
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [userInput, setUserInput] = useState('');

  // Fetch available tags
  const { data: tagsData, isLoading: isLoadingTags } = useFetchDocumentTags();

  // Update document tags mutation
  const { mutate: updateTags, isPending: isUpdating, error: updateError } = useUpdateDocumentTags();

  // Initialize selected tags when document changes
  useEffect(() => {
    if (document && open) {
      setSelectedTags(document.tags || []);
      setUserInput('');
    }
  }, [document, open]);

  // Handle closing the dialog
  const handleClose = () => {
    if (!isUpdating) {
      onOpenChange(false);
      setUserInput('');
    }
  };

  // Handle saving tags
  const handleSave = () => {
    if (!document) return;

    updateTags(
      {
        docId: document.id,
        request: { tags: selectedTags }
      },
      {
        onSuccess: (response) => {
          // Update the document with new tags
          const updatedDocument = {
            ...document,
            tags: response.tags
          };
          onTagsUpdated?.(updatedDocument);
          onOpenChange(false);
        }
      }
    );
  };

  // Handle tag selection
  const handleSelectTag = (tag: string) => {
    const lowerCaseTag = tag.toLowerCase();
    if (!selectedTags.includes(lowerCaseTag)) {
      setSelectedTags(prev => [...prev, lowerCaseTag]);
    }
  };

  // Handle tag removal
  const handleRemoveTag = (tag: string) => {
    setSelectedTags(prev => prev.filter(t => t !== tag));
  };

  // Handle remove all tags
  const handleRemoveAllTags = () => {
    setSelectedTags([]);
  };

  // Get available tags for autocomplete
  const defaultSuggestions = [DEFAULT_MANUAL_TAG, DEFAULT_SOP_TAG]
  const availableTags = useMemo(() => [...new Set([...tagsData?.tags || [], ...defaultSuggestions])], [tagsData]);

  if (!document) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Tags className="h-5 w-5" />
            Update Tags
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Document Info */}
          <div className="bg-muted/30 rounded-md p-3">
            <p className="text-sm font-medium text-foreground mb-1">Document:</p>
            <p className="text-sm text-muted-foreground">{document.title}</p>
          </div>

          {/* Tags Autocomplete */}
          <div>
            <Autocomplete
              selectedValues={selectedTags}
              userInput={userInput}
              autocompleteSuggestions={availableTags}
              onSelect={handleSelectTag}
              onRemove={handleRemoveTag}
              onRemoveAll={handleRemoveAllTags}
              onInputChange={setUserInput}
              placeholder="Type to search or add new tags..."
              disabled={isLoadingTags || isUpdating}
              label="Tags"
            />
          </div>

          {/* Loading state for tags */}
          {isLoadingTags && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="h-3 w-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              Loading available tags...
            </div>
          )}

          {/* Error display */}
          {updateError && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-md p-3">
              <p className="text-sm text-destructive">
                Error updating tags: {updateError.message}
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isUpdating}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={isUpdating || isLoadingTags}
            loading={isUpdating}
          >
            {isUpdating ? 'Updating...' : 'Save Tags'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}