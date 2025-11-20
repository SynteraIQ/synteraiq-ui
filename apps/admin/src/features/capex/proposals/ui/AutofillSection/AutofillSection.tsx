'use client';

import { Button, Collapsible, CollapsibleContent, Textarea, FileUpload } from '@synteraiq/design-system';
import { ChevronDown, ChevronRight, Sparkles, Check, X, RotateCcw } from 'lucide-react';
import React, { useState, useCallback, useMemo } from 'react';
import { AutofillCapexResponse } from '@/types/capex/autofill-capex';

type AutofillState = 'initial' | 'ready' | 'extracting' | 'complete' | 'accepted';

interface FieldSuggestion {
  fieldName: string;
  fieldLabel: string;
  value: string | number | null | undefined;
  confidence: number;
  source?: string;
  isLongText?: boolean;
}

interface AutofillSectionProps {
  onExtract: (files: File[], context?: string) => Promise<AutofillCapexResponse>;
  onExtractionComplete?: (result: AutofillCapexResponse) => void;
  onAcceptField: (fieldName: string, value: any) => void;
  onAcceptAll: (suggestions: FieldSuggestion[]) => void;
  onRejectAll?: () => void;
  disabled?: boolean;
}

export function AutofillSection({
  onExtract,
  onExtractionComplete,
  onAcceptField: _onAcceptField, // Not used here - handled by inline AutofillFieldGroup components
  onAcceptAll,
  onRejectAll,
  disabled = false
}: AutofillSectionProps) {
  const [isOpen, setIsOpen] = useState(true); // Open by default - frequently used feature
  const [state, setState] = useState<AutofillState>('initial');
  const [files, setFiles] = useState<File[]>([]);
  const [context, setContext] = useState('');
  const [extractionResult, setExtractionResult] = useState<AutofillCapexResponse | null>(null);
  const [extractionProgress, setExtractionProgress] = useState(0);

  // Map extraction result to field suggestions
  // Use form field names (not API field names) so Accept All works correctly
  const suggestions = useMemo((): FieldSuggestion[] => {
    if (!extractionResult) return [];

    const fields: FieldSuggestion[] = [];

    if (extractionResult.project_name) {
      fields.push({
        fieldName: 'name', // Form field name
        fieldLabel: 'Project Name',
        value: extractionResult.project_name,
        confidence: extractionResult.confidence_scores?.project_name || 0,
        isLongText: false
      });
    }

    if (extractionResult.description) {
      fields.push({
        fieldName: 'description', // Same in form and API
        fieldLabel: 'Description',
        value: extractionResult.description,
        confidence: extractionResult.confidence_scores?.description || 0,
        isLongText: true
      });
    }

    if (extractionResult.justification) {
      fields.push({
        fieldName: 'justification', // Same in form and API
        fieldLabel: 'Business Justification',
        value: extractionResult.justification,
        confidence: extractionResult.confidence_scores?.justification || 0,
        isLongText: true
      });
    }

    if (extractionResult.estimated_cost !== undefined && extractionResult.estimated_cost !== null) {
      fields.push({
        fieldName: 'amount', // Form field name
        fieldLabel: 'Estimated Cost',
        value: extractionResult.estimated_cost,
        confidence: extractionResult.confidence_scores?.estimated_cost || 0,
        isLongText: false
      });
    }

    if (extractionResult.timeline) {
      fields.push({
        fieldName: 'timeline', // Same in form and API
        fieldLabel: 'Timeline',
        value: extractionResult.timeline,
        confidence: extractionResult.confidence_scores?.timeline || 0,
        isLongText: false
      });
    }

    if (extractionResult.vendor) {
      fields.push({
        fieldName: 'vendor', // Same in form and API
        fieldLabel: 'Vendor',
        value: extractionResult.vendor,
        confidence: extractionResult.confidence_scores?.vendor || 0,
        isLongText: false
      });
    }

    if (extractionResult.payback_roi) {
      fields.push({
        fieldName: 'payback_roi', // Same in form and API
        fieldLabel: 'ROI & Payback',
        value: extractionResult.payback_roi,
        confidence: extractionResult.confidence_scores?.payback_roi || 0,
        isLongText: false
      });
    }

    if (extractionResult.cost_breakdown) {
      fields.push({
        fieldName: 'cost_breakdown', // Same in form and API
        fieldLabel: 'Cost Breakdown',
        value: JSON.stringify(extractionResult.cost_breakdown, null, 2),
        confidence: extractionResult.confidence_scores?.cost_breakdown || 0,
        isLongText: true
      });
    }

    return fields;
  }, [extractionResult]);

  const handleFilesSelected = useCallback((newFiles: File[]) => {
    setFiles(prev => [...prev, ...newFiles]);
    setState('ready');

    // Auto-open if was closed
    if (!isOpen) {
      setIsOpen(true);
    }
  }, [isOpen]);

  const handleFileRemove = useCallback((fileId: string) => {
    // FileUpload gives us file IDs, but we just store files
    // We'll filter based on file properties
    setFiles(prev => {
      const updated = prev.filter(f => {
        const id = `${f.name}-${f.size}-${f.lastModified}`;
        return id !== fileId && `${f.name}-${f.size}` !== fileId.split('-')[0] + '-' + fileId.split('-')[1];
      });

      // If no files left, reset to initial
      if (updated.length === 0) {
        setState('initial');
        setExtractionResult(null);
      }

      return updated;
    });
  }, []);

  const handleExtract = useCallback(async () => {
    if (files.length === 0) return;

    setState('extracting');
    setExtractionProgress(0);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setExtractionProgress(prev => Math.min(prev + 15, 90));
      }, 500);

      const result = await onExtract(files, context || undefined);

      clearInterval(progressInterval);
      setExtractionProgress(100);

      setExtractionResult(result);
      setState('complete');

      // Notify parent component with extraction results
      onExtractionComplete?.(result);
    } catch (error) {
      console.error('Extraction failed:', error);
      setState('ready');
      setExtractionProgress(0);
    }
  }, [files, context, onExtract, onExtractionComplete]);

  const handleAcceptAll = useCallback(() => {
    onAcceptAll(suggestions);
    // Change state to 'accepted' to hide the Accept All/Reject All buttons
    setState('accepted');
    // Collapse the autofill section after accepting all
    setIsOpen(false);
  }, [suggestions, onAcceptAll]);

  const handleRejectAll = useCallback(() => {
    onRejectAll?.();
    // Reset to ready state to allow re-upload or re-extraction
    setState('ready');
    setExtractionResult(null);
  }, [onRejectAll]);

  const handleRegenerate = useCallback(() => {
    // Reset to ready state to allow re-extraction
    setExtractionResult(null);
    setState('ready');
  }, []);

  // Header badge text
  const getBadgeText = () => {
    if (state === 'extracting') return 'Analyzing documents...';
    if (state === 'accepted' && extractionResult) {
      return 'All accepted';
    }
    if (state === 'complete' && extractionResult) {
      const confidence = Math.round(extractionResult.overall_confidence);
      return `${confidence}% confidence • ${suggestions.length} fields found`;
    }
    if (files.length > 0) return `${files.length} ${files.length === 1 ? 'file' : 'files'} ready`;
    return 'Optional';
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="border-2 border-primary/20 rounded-lg overflow-hidden bg-gradient-to-br from-primary/5 via-primary/3 to-background shadow-sm">
        {/* Header - More prominent styling */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between px-4 py-3 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent hover:from-primary/15 hover:via-primary/8 transition-all"
          disabled={disabled}
        >
          <div className="flex items-center gap-2">
            {isOpen ? (
              <ChevronDown className="h-4 w-4 text-primary" />
            ) : (
              <ChevronRight className="h-4 w-4 text-primary" />
            )}
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-md bg-primary/10">
                <Sparkles className="h-4 w-4 text-primary" />
              </div>
              <div className="flex flex-col items-start">
                <span className="text-sm font-semibold text-foreground">
                  Smart Autofill
                </span>
                <span className="text-[11px] text-muted-foreground font-normal">
                  {getBadgeText()}
                </span>
              </div>
            </div>
          </div>

          {!isOpen && state === 'ready' && files.length > 0 && (
            <Button
              variant="default"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleExtract();
              }}
              disabled={disabled}
              className="h-7 text-xs px-3 bg-primary hover:bg-primary/90"
            >
              <Sparkles className="h-3.5 w-3.5 mr-1.5" />
              Extract
            </Button>
          )}
        </button>

        {/* Content */}
        <CollapsibleContent>
          <div className="p-4 space-y-3 bg-background/50">
            {/* File Upload - Always render to preserve state */}
            {(state === 'initial' || state === 'ready') && (
              <FileUpload
                key="autofill-file-upload" // Stable key to prevent remounting
                onFilesSelected={handleFilesSelected}
                onFileRemove={handleFileRemove}
                acceptedFileTypes={['.pdf', '.docx', '.xlsx', '.pptx', '.txt']}
                maxFileSize={10 * 1024 * 1024} // 10MB per file
                maxFiles={5}
                multiple={true}
                disabled={disabled || (state !== 'initial' && state !== 'ready')}
              />
            )}

            {/* State: Initial or Ready - Additional Context and Extract */}
            {(state === 'initial' || state === 'ready') && files.length > 0 && (
              <>
                {/* Additional Context */}
                <div>
                  <label className="block text-[11px] font-medium text-foreground mb-1">
                    Additional Context (Optional)
                  </label>
                  <Textarea
                    value={context}
                    onChange={(e) => setContext(e.target.value)}
                    placeholder="e.g., Focus on cloud infrastructure costs..."
                    className="text-[11px] min-h-[50px] resize-none px-2 py-1.5"
                    disabled={disabled}
                  />
                </div>

                {/* Extract Button */}
                <div className="flex justify-end">
                  <Button
                    variant="default"
                    size="sm"
                    onClick={handleExtract}
                    disabled={disabled}
                    className="h-6 text-[11px] px-3"
                  >
                    <Sparkles className="h-3 w-3 mr-1" />
                    Extract
                  </Button>
                </div>
              </>
            )}

            {/* State: Extracting */}
            {state === 'extracting' && (
              <div className="space-y-2.5 py-3">
                {/* Header */}
                <div className="flex items-center gap-2 text-[11px] text-foreground">
                  <div className="h-3 w-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  <p>Extracting proposal details...</p>
                </div>

                {/* Overall Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>Progress</span>
                    <span>{Math.round(extractionProgress)}%</span>
                  </div>
                  <div className="w-full bg-muted/30 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-primary h-full transition-all duration-300 ease-out"
                      style={{ width: `${extractionProgress}%` }}
                    />
                  </div>
                </div>

                {/* File Count */}
                <p className="text-[10px] text-muted-foreground text-center">
                  Processing {files.length} {files.length === 1 ? 'file' : 'files'}...
                </p>
              </div>
            )}

            {/* State: Complete */}
            {state === 'complete' && extractionResult && (
              <div className="space-y-2.5">
                <div className="space-y-1">
                  <p className="text-[11px] text-green-600 flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5" />
                    Extraction complete! Suggestions applied to fields below.
                  </p>

                  {extractionResult.overall_confidence && (
                    <p className="text-[10px] text-muted-foreground">
                      Overall confidence: {Math.round(extractionResult.overall_confidence)}% • {suggestions.length} fields extracted
                    </p>
                  )}
                </div>

                {/* Uploaded Files */}
                {files.length > 0 && (
                  <div>
                    <p className="text-[11px] font-medium text-foreground mb-1.5">
                      Processed {files.length} {files.length === 1 ? 'file' : 'files'}:
                    </p>
                    <div className="space-y-1">
                      {files.map((file, index) => (
                        <div
                          key={`${file.name}-${index}`}
                          className="flex items-center gap-2 text-[10px] text-muted-foreground bg-muted/20 rounded px-2 py-1"
                        >
                          <Check className="h-3 w-3 text-green-600 flex-shrink-0" />
                          <span className="truncate">{file.name}</span>
                          <span className="text-[9px] flex-shrink-0">
                            ({(file.size / 1024).toFixed(1)} KB)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bulk Actions */}
                <div className="flex items-center gap-1.5 pt-1 border-t">
                  <Button
                    variant="default"
                    size="sm"
                    onClick={handleAcceptAll}
                    disabled={disabled}
                    className="h-6 text-[11px] px-2"
                  >
                    <Check className="h-3 w-3 mr-1" />
                    Accept All
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRejectAll}
                    disabled={disabled}
                    className="h-6 text-[11px] px-2"
                  >
                    <X className="h-3 w-3 mr-1" />
                    Reject All
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleRegenerate}
                    disabled={disabled}
                    className="h-6 text-[11px] px-2 ml-auto"
                  >
                    <RotateCcw className="h-3 w-3 mr-1" />
                    Regenerate
                  </Button>
                </div>
              </div>
            )}

            {/* State: Accepted (after Accept All is clicked) */}
            {state === 'accepted' && extractionResult && (
              <div className="space-y-2.5">
                <div className="space-y-1">
                  <p className="text-[11px] text-green-600 flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5" />
                    All suggestions accepted! Fields have been filled.
                  </p>

                  {extractionResult.overall_confidence && (
                    <p className="text-[10px] text-muted-foreground">
                      Overall confidence: {Math.round(extractionResult.overall_confidence)}% • {suggestions.length} fields applied
                    </p>
                  )}
                </div>

                {/* Uploaded Files */}
                {files.length > 0 && (
                  <div>
                    <p className="text-[11px] font-medium text-foreground mb-1.5">
                      Processed {files.length} {files.length === 1 ? 'file' : 'files'}:
                    </p>
                    <div className="space-y-1">
                      {files.map((file, index) => (
                        <div
                          key={`${file.name}-${index}`}
                          className="flex items-center gap-2 text-[10px] text-muted-foreground bg-muted/20 rounded px-2 py-1"
                        >
                          <Check className="h-3 w-3 text-green-600 flex-shrink-0" />
                          <span className="truncate">{file.name}</span>
                          <span className="text-[9px] flex-shrink-0">
                            ({(file.size / 1024).toFixed(1)} KB)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Only show Regenerate button after accepting all */}
                <div className="flex items-center justify-end pt-1 border-t">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleRegenerate}
                    disabled={disabled}
                    className="h-6 text-[11px] px-2"
                  >
                    <RotateCcw className="h-3 w-3 mr-1" />
                    Regenerate
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
