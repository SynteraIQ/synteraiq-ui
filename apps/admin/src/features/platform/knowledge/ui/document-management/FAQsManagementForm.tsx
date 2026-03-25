'use client';

import { useState, useEffect } from 'react';
import { HelpCircle, Save, X, Plus, Trash2 } from 'lucide-react';
import {
  Card,
  Button,
  Input,
  Label,
  Skeleton,
  AutoResizeTextarea
} from '@synteraiq/design-system';
import { useFetchDocumentFAQs } from '@/src/features/platform/knowledge/api/useFetchDocumentFAQs';
import { useUpdateDocumentFAQs } from '@/src/features/platform/knowledge/api/useUpdateDocumentFAQs';

interface FAQsManagementFormProps {
  documentId: string;
}

export function FAQsManagementForm({ documentId }: FAQsManagementFormProps) {
  const [faqs, setFaqs] = useState<string[]>([]);
  const [hasChanges, setHasChanges] = useState(false);
  const [originalFAQs, setOriginalFAQs] = useState<string[]>([]);

  // Fetch current document FAQs
  const { data: documentFAQs = [], isLoading: isLoadingDocumentFAQs } = useFetchDocumentFAQs(documentId);

  // Update FAQs mutation
  const { mutate: updateFAQs, isPending: isUpdating, error: updateError } = useUpdateDocumentFAQs();

  // Initialize FAQs when document FAQs load
  useEffect(() => {
    if (documentFAQs.length > 0) {
      setFaqs(documentFAQs);
      setOriginalFAQs(documentFAQs);
    } else {
      // Start with one empty FAQ if no existing FAQs
      setFaqs(['']);
      setOriginalFAQs([]);
    }
  }, [documentFAQs]);

  // Track changes - normalize by filtering empty FAQs before comparison
  useEffect(() => {
    const normalizedFAQs = faqs.filter(faq => faq.trim());
    const normalizedOriginalFAQs = originalFAQs.filter(faq => faq.trim());
    setHasChanges(JSON.stringify(normalizedFAQs) !== JSON.stringify(normalizedOriginalFAQs));
  }, [faqs, originalFAQs]);

  // Handle FAQ field changes
  const handleFAQChange = (index: number, value: string) => {
    const updatedFAQs = [...faqs];
    updatedFAQs[index] = value;
    setFaqs(updatedFAQs);
  };

  // Add new FAQ
  const handleAddFAQ = () => {
    setFaqs([...faqs, '']);
  };

  // Remove FAQ
  const handleRemoveFAQ = (index: number) => {
    const updatedFAQs = faqs.filter((_, i) => i !== index);
    setFaqs(updatedFAQs.length > 0 ? updatedFAQs : ['']);
  };

  // Handle reset to original
  const handleReset = () => {
    setFaqs(originalFAQs.length > 0 ? [...originalFAQs] : ['']);
  };

  // Handle save
  const handleSave = () => {
    // Filter out empty FAQs before saving
    const nonEmptyFAQs = faqs.filter(faq => faq.trim());
    updateFAQs({
      docId: documentId,
      faqs: nonEmptyFAQs
    });
  };


  return (
    <Card className="p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <HelpCircle className="h-5 w-5 text-primary" />
          <div>
            <h2 className="text-lg font-semibold text-foreground">FAQs Management</h2>
            <p className="text-sm text-muted-foreground">
              Manage FAQs associated with this document
            </p>
          </div>
        </div>

        {/* FAQs Form */}
        <div className="space-y-4">
          {isLoadingDocumentFAQs ? (
            <div className="space-y-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <>
              <div className="space-y-3">
                <Label>Document FAQs</Label>
                {faqs.map((faq, index) => (
                  <div key={index} className="relative">
                    {/* Remove button positioned at top-right */}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveFAQ(index)}
                      disabled={isUpdating || faqs.length === 1}
                      className="absolute -top-2 -right-2 z-10 h-6 w-6 rounded-full bg-background shadow-sm hover:bg-destructive hover:text-destructive-foreground transition-colors"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                    <AutoResizeTextarea
                      value={faq}
                      onChange={(e) => handleFAQChange(index, e.target.value)}
                      placeholder="Enter FAQ question..."
                      disabled={isUpdating}
                      className="w-full pr-6"
                    />
                  </div>
                ))}
              </div>

              {/* Add FAQ button */}
              <Button
                variant="outline"
                onClick={handleAddFAQ}
                disabled={isUpdating}
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Add FAQ
              </Button>

              {/* Current FAQ count */}
              {faqs.filter(f => f.trim()).length > 0 && (
                <p className="text-sm text-muted-foreground">
                  {faqs.filter(f => f.trim()).length} FAQ{faqs.filter(f => f.trim()).length !== 1 ? 's' : ''} entered
                </p>
              )}
            </>
          )}
        </div>

        {/* Error display */}
        {updateError && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-md p-3">
            <p className="text-sm text-destructive">
              Error updating FAQs: {updateError.message}
            </p>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex items-center gap-3">
          <Button
            onClick={handleSave}
            disabled={!hasChanges || isUpdating || isLoadingDocumentFAQs}
            loading={isUpdating}
            className="flex items-center gap-2"
          >
            <Save className="h-4 w-4" />
            {isUpdating ? 'Saving...' : 'Save FAQs'}
          </Button>

          <Button
            variant="outline"
            onClick={handleReset}
            disabled={!hasChanges || isUpdating || isLoadingDocumentFAQs}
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