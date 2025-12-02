'use client';

import { Button, Textarea, FileUpload } from '@synteraiq/design-system';
import { Sparkles, AlertCircle, Check, X, RotateCcw } from 'lucide-react';
import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { AutofillCapexResponse } from '../../model/autofill-types';
import { buildAutofillSuggestions, FieldSuggestion } from '@/src/features/playbooks/capex/proposals/config/autofill-field-mapping';

type AutofillState = 'initial' | 'ready' | 'extracting' | 'complete' | 'accepted';
type FileStatus = 'pending' | 'processing' | 'completed' | 'failed';

interface AutofillSectionProps {
  onExtract: (files: File[], context?: string) => Promise<AutofillCapexResponse>;
  onExtractionComplete?: (result: AutofillCapexResponse) => void;
  onAcceptField: (fieldName: string, value: any) => void;
  onAcceptAll: (suggestions: FieldSuggestion[]) => void;
  onRejectAll?: () => void;
  onFilesChange?: (files: File[]) => void;
  disabled?: boolean;
}

export function AutofillSection({
  onExtract,
  onExtractionComplete,
  onAcceptField,
  onAcceptAll,
  onRejectAll,
  onFilesChange,
  disabled = false
}: AutofillSectionProps) {
  const [state, setState] = useState<AutofillState>('initial');
  const [files, setFiles] = useState<File[]>([]);
  const [context, setContext] = useState('');
  const [extractionResult, setExtractionResult] = useState<AutofillCapexResponse | null>(null);
  const [extractionProgress, setExtractionProgress] = useState(0);
  const [fileStatuses, setFileStatuses] = useState<FileStatus[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sync file statuses with files array
  useEffect(() => {
    setFileStatuses((prev) => {
      if (files.length === prev.length) {
        return prev;
      }

      const next = [...prev];

      if (files.length > prev.length) {
        while (next.length < files.length) {
          next.push('pending');
        }
      } else {
        next.length = files.length;
      }

      return next;
    });
  }, [files.length]);

  // Notify parent when files change (using useEffect to avoid setState during render)
  // Use a ref to track if this is the initial mount to avoid calling on first render
  const isInitialMount = useRef(true);
  const prevFilesRef = useRef<File[]>([]);

  useEffect(() => {
    // Skip initial mount
    if (isInitialMount.current) {
      isInitialMount.current = false;
      prevFilesRef.current = files;
      return;
    }

    // Only notify if files actually changed (compare by reference since File objects are stable)
    if (files !== prevFilesRef.current) {
      prevFilesRef.current = files;
      onFilesChange?.(files);
    }
  }, [files, onFilesChange]);

  const EXTRACT_TIMEOUT_MS = 30_000;

  // Build suggestions from configurable mapping table
  const suggestions = useMemo((): FieldSuggestion[] => {
    return buildAutofillSuggestions(extractionResult);
  }, [extractionResult]);

  const renderFileStatusIcon = useCallback((status: FileStatus) => {
    switch (status) {
      case 'completed':
        return <Check className="h-3 w-3 text-emerald-500" />;
      case 'failed':
        return <AlertCircle className="h-3 w-3 text-destructive" />;
      case 'processing':
        return <div className="h-3 w-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />;
      default:
        return <AlertCircle className="h-3 w-3 text-muted-foreground" />;
    }
  }, []);

  const handleFilesSelected = useCallback((newFiles: File[]) => {
    setFiles(prev => [...prev, ...newFiles]);
    setState('ready');
    setErrorMessage(null);
  }, []);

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
    setErrorMessage(null);
  }, []);

  const handleClearAll = useCallback(() => {
    setFiles([]);
    setState('initial');
    setExtractionResult(null);
    setErrorMessage(null);
    setFileStatuses([]);
    setExtractionProgress(0);
    setContext('');
  }, []);

  const handleExtract = useCallback(async () => {
    if (files.length === 0) {
      setErrorMessage('Please upload at least one document before running Smart Autofill.');
      return;
    }

    setState('extracting');
    setExtractionProgress(0);
    setErrorMessage(null);
    setFileStatuses((prev) => prev.map(() => 'processing'));

    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    try {
      const progressInterval = setInterval(() => {
        setExtractionProgress(prev => Math.min(prev + 15, 90));
      }, 500);

      const extractPromise = onExtract(files, context || undefined);
      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => {
          reject(new Error(`Extraction timed out after ${EXTRACT_TIMEOUT_MS / 1000} seconds.`));
        }, EXTRACT_TIMEOUT_MS);
      });

      const result = await Promise.race([extractPromise, timeoutPromise]);

      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      clearInterval(progressInterval);
      setExtractionProgress(100);
      setFileStatuses((prev) => prev.map(() => 'completed'));

      setExtractionResult(result);
      setState('complete');

      // Notify parent component with extraction results
      onExtractionComplete?.(result);
    } catch (error) {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      console.error('Extraction failed:', error);
      setState('ready');
      setExtractionProgress(0);
      setFileStatuses((prev) => prev.map(() => 'failed'));
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to extract proposal details. Please try again.';
      setErrorMessage(message);
    }
  }, [files, context, onExtract, onExtractionComplete]);

  const handleAcceptAll = useCallback(() => {
    onAcceptAll(suggestions);
    // Change state to 'accepted' to hide the Accept All/Reject All buttons
    setState('accepted');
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
    <div className="border-2 border-primary/20 rounded-lg overflow-hidden bg-gradient-to-br from-primary/5 via-primary/3 to-background shadow-sm">
      {/* Header - Always visible, not clickable */}
      <div className="w-full flex items-center justify-between px-4 py-3 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent">
        <div className="flex items-center gap-2">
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
      </div>

      {/* Content - Always visible */}
      <div>
          <div className="p-4 space-y-3 bg-background/50">
            {errorMessage && (
              <div className="flex items-start gap-3 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2">
                <AlertCircle className="h-4 w-4 text-destructive mt-0.5" />
                <div className="flex-1 text-xs text-destructive">
                  {errorMessage}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleClearAll}
                    disabled={disabled}
                    className="h-6 text-[11px]"
                  >
                    Clear All
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExtract}
                    disabled={disabled || files.length === 0 || state === 'extracting'}
                    className="h-6 text-[11px]"
                  >
                    Retry
                  </Button>
                </div>
              </div>
            )}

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

                {/* Extract and Clear All Buttons */}
                <div className="flex items-center justify-between">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClearAll}
                    disabled={disabled}
                    className="h-6 text-[11px] px-2 text-muted-foreground hover:text-foreground"
                  >
                    Clear All
                  </Button>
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

                {/* File Statuses */}
                {files.length > 0 && (
                  <div className="space-y-1">
                    {files.map((file, index) => {
                      const status = fileStatuses[index] ?? 'processing';
                      return (
                        <div
                          key={`extracting-${file.name}-${index}`}
                          className="flex items-center justify-between rounded-md border border-dashed border-muted/40 px-2 py-1 text-[11px]"
                        >
                          <div className="flex items-center gap-2">
                            {renderFileStatusIcon(status)}
                            <span className="truncate">{file.name}</span>
                          </div>
                          <span className="text-muted-foreground text-[10px]">
                            {status === 'processing'
                              ? 'Processing…'
                              : status === 'failed'
                              ? 'Failed'
                              : 'Completed'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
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
                      {files.map((file, index) => {
                        const status = fileStatuses[index] ?? 'completed';
                        return (
                          <div
                            key={`${file.name}-${index}`}
                            className="flex items-center justify-between gap-2 text-[10px] text-muted-foreground bg-muted/20 rounded px-2 py-1"
                          >
                            <div className="flex items-center gap-2">
                              {renderFileStatusIcon(status)}
                              <span className="truncate">{file.name}</span>
                            </div>
                            <span className="text-[9px] flex-shrink-0">
                              {status === 'failed'
                                ? 'Failed'
                                : `${(file.size / 1024).toFixed(1)} KB`}
                            </span>
                          </div>
                        );
                      })}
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
                      {files.map((file, index) => {
                        const status = fileStatuses[index] ?? 'completed';
                        return (
                          <div
                            key={`${file.name}-${index}`}
                            className="flex items-center justify-between gap-2 text-[10px] text-muted-foreground bg-muted/20 rounded px-2 py-1"
                          >
                            <div className="flex items-center gap-2">
                              {renderFileStatusIcon(status)}
                              <span className="truncate">{file.name}</span>
                            </div>
                            <span className="text-[9px] flex-shrink-0">
                              {status === 'failed'
                                ? 'Failed'
                                : `${(file.size / 1024).toFixed(1)} KB`}
                            </span>
                          </div>
                        );
                      })}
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
        </div>
      </div>
  );
}
