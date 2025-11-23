import { useState, useEffect, useCallback } from 'react';
import { Card, Progress, Button, Alert, AlertDescription, FileUpload, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@synteraiq/design-system';
import { Upload, CheckCircle, XCircle, Loader2, FileText, Trash2, Building } from 'lucide-react';
import { useMutateKnowledgeDocumentUpload } from '../../api/useMutateKnowledgeDocumentUpload';
import { useMutateKnowledgeDocumentIngest } from '../../api/useMutateKnowledgeDocumentIngest';
import { fetchKnowledgeDocumentStatus, statusMessages } from '../../api/knowledge-api';
import { DocumentStatus } from '../../model/types';

export interface Department {
  id: string;
  name: string;
  description?: string;
}

interface KnowledgeDocumentUploadProps {
  onFinishFileProcessing?: (docId: string) => void;
  maxFileSize?: number;
  acceptedFileTypes?: string[];
  maxFiles?: number;
  departmentId?: string;
  departments?: Department[];
  onDepartmentChange?: (departmentId: string | undefined) => void;
  showDepartmentSelector?: boolean;
}

interface FileProcessingState {
  file: File;
  id: string;
  docId?: string;
  status: DocumentStatus | 'idle' | 'uploading';
  progress: number;
  statusMessage: string;
  errorMessage?: string;
}

export function KnowledgeDocumentUpload({
  onFinishFileProcessing,
  maxFileSize = 50 * 1024 * 1024, // 50MB default
  acceptedFileTypes = ['.pdf', '.doc', '.docx', '.txt', '.md', '.ppt', '.pptx', '.xls', '.xlsx'],
  maxFiles = 5,
  departmentId,
  departments = [],
  onDepartmentChange,
  showDepartmentSelector = true
}: KnowledgeDocumentUploadProps) {
  const [fileStates, setFileStates] = useState<FileProcessingState[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const uploadMutation = useMutateKnowledgeDocumentUpload();
  const ingestMutation = useMutateKnowledgeDocumentIngest();

  // Helper to generate unique file ID
  const generateFileId = (file: File) => `${file.name}-${file.size}-${Date.now()}-${Math.random()}`;

  // Update file state
  const updateFileState = useCallback((fileId: string, updates: Partial<FileProcessingState>) => {
    setFileStates(prev => prev.map(file =>
      file.id === fileId ? { ...file, ...updates } : file
    ));
  }, []);

  // Remove file from list
  const removeFile = useCallback((fileId: string) => {
    setFileStates(prev => prev.filter(file => file.id !== fileId));
  }, []);

  const handleFilesSelected = (files: File[]) => {
    const newFiles: FileProcessingState[] = files.map(file => ({
      file,
      id: generateFileId(file),
      status: 'idle',
      progress: 0,
      statusMessage: 'Ready to upload'
    }));
    setFileStates(prev => [...prev, ...newFiles]);
  };

  const handleFileRemove = (fileId: string) => {
    removeFile(fileId);
  };

  // Process a single file
  const processFile = async (fileState: FileProcessingState) => {
    const { file, id } = fileState;

    try {
      // Update to uploading status
      updateFileState(id, {
        status: 'uploading',
        progress: 10,
        statusMessage: 'Uploading document...'
      });

      // Step 1: Upload file
      const uploadResult = await uploadMutation.mutateAsync({
        file,
        title: file.name.replace(/\.[^/.]+$/, ''), // Remove extension for title
        attributes: departmentId ? { department_id: departmentId } : undefined
      });

      if (!uploadResult.success) {
        throw new Error(uploadResult.message || 'Upload failed');
      }

      const docId = uploadResult.data.doc_id;
      updateFileState(id, {
        docId,
        progress: 25,
        statusMessage: 'Document uploaded, starting processing...'
      });

      // Step 2: Start ingestion
      updateFileState(id, { status: 'draft' });
      const ingestResult = await ingestMutation.mutateAsync({
        docId,
        params: {}
      });

      if (ingestResult.status === 'failed') {
        throw new Error(ingestResult.message || 'Ingestion failed');
      }

      // Set initial processing status
      updateFileState(id, {
        status: 'parsing',
        progress: 30,
        statusMessage: 'Processing document...'
      });

      // Start polling for this specific document
      pollDocumentStatus(id, docId);

    } catch (error) {
      console.error(`Upload/processing error for ${file.name}:`, error);
      updateFileState(id, {
        status: 'error',
        errorMessage: error instanceof Error ? error.message : 'Failed to upload document',
        progress: 0
      });
    }
  };

  // Poll document status
  const pollDocumentStatus = async (fileId: string, docId: string) => {
    const pollInterval = setInterval(async () => {
      try {
        const statusData = await fetchKnowledgeDocumentStatus(docId);

        if (statusData) {
          // Check if processing is complete
          const completionStates = ['finished', 'ready', 'published', 'approved'];
          const errorStates = ['failed', 'error'];
          const processingStates = ['uploading', 'parsing', 'chunking', 'embedding', 'indexing'];

          if (completionStates.includes(statusData.status)) {
            clearInterval(pollInterval);
            updateFileState(fileId, {
              status: 'ready',
              progress: 100,
              statusMessage: statusMessages[statusData.status] || 'Document ready'
            });

            // Call callback
            if (onFinishFileProcessing && docId) {
              setTimeout(() => {
                onFinishFileProcessing(docId);
              }, 1000);
            }
          } else if (errorStates.includes(statusData.status)) {
            clearInterval(pollInterval);
            updateFileState(fileId, {
              status: 'error',
              errorMessage: statusData.error_message || 'Document processing failed'
            });
          } else if (processingStates.includes(statusData.status)) {
            // Calculate estimated progress based on status
            const progressMap: Record<string, number> = {
              'uploading': 20,
              'parsing': 40,
              'chunking': 60,
              'embedding': 80,
              'indexing': 90
            };
            const estimatedProgress = progressMap[statusData.status] || statusData.progress_percentage || 50;

            updateFileState(fileId, {
              status: statusData.status as DocumentStatus,
              progress: estimatedProgress,
              statusMessage: statusMessages[statusData.status] || statusData.current_step || 'Processing...'
            });
          }
        }
      } catch (error) {
        console.error('Status polling error:', error);
        // I won't stop polling, it will be retried later
      }
    }, 2000); // Poll every 2 seconds
  };

  // Handle uploading all files
  const handleUploadAll = async () => {
    const pendingFiles = fileStates.filter(f => f.status === 'idle');
    if (pendingFiles.length === 0) return;

    setIsProcessing(true);

    // Process all files in parallel
    await Promise.allSettled(pendingFiles.map(file => processFile(file)));

    setIsProcessing(false);
  };

  // Retry failed file
  const retryFile = async (fileId: string) => {
    const fileState = fileStates.find(f => f.id === fileId);
    if (!fileState) return;

    // Reset to idle state
    updateFileState(fileId, {
      status: 'idle',
      progress: 0,
      statusMessage: 'Ready to upload',
      errorMessage: undefined
    });

    // Process the file
    await processFile(fileState);
  };

  // Reset all files
  const resetAll = () => {
    setFileStates([]);
    setIsProcessing(false);
  };

  // Check if any files are processing
  const hasProcessingFiles = fileStates.some(f =>
    f.status !== 'idle' && f.status !== 'ready' && f.status !== 'error'
  );

  // Check if there are files ready to upload
  const hasPendingFiles = fileStates.some(f => f.status === 'idle');

  return (
    <Card className="p-4">
      {/* Department Selector - Only show if departments available and enabled */}
      {showDepartmentSelector && departments.length > 0 && (
        <div className="mb-4 pb-4 border-b border-border/50">
          <Label htmlFor="department-upload-selector" className="text-sm font-medium flex items-center gap-1.5 mb-1.5">
            <Building className="h-4 w-4 text-primary" />
            Department
          </Label>
          <p className="text-xs text-muted-foreground mb-2">
            Assign uploaded documents to a specific department for better organization and access control.
          </p>
          <Select
            value={departmentId || 'none'}
            onValueChange={(value) => {
              if (onDepartmentChange) {
                onDepartmentChange(value === 'none' ? undefined : value);
              }
            }}
          >
            <SelectTrigger id="department-upload-selector" className="h-10">
              <SelectValue placeholder="Select a department (optional)" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none" className="text-muted-foreground">
                <div className="flex flex-col">
                  <span className="font-medium">No department</span>
                </div>
              </SelectItem>
              {departments.map((dept) => (
                <SelectItem key={dept.id} value={dept.id}>
                  <div className="flex flex-col">
                    <span className="font-medium">{dept.name}</span>
                    {dept.description && (
                      <span className="text-xs text-muted-foreground line-clamp-1">
                        {dept.description}
                      </span>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* File upload area - show when no files or all are processed */}
      {fileStates.length === 0 && (
        <FileUpload
          onFilesSelected={handleFilesSelected}
          onFileRemove={handleFileRemove}
          onUpload={handleUploadAll}
          acceptedFileTypes={acceptedFileTypes}
          maxFileSize={maxFileSize}
          maxFiles={maxFiles}
          multiple={true}
        />
      )}

      {/* Files list with individual progress */}
      {fileStates.length > 0 && (
        <div className="space-y-4">
          {/* Action buttons */}
          <div className="flex gap-2 justify-between">
            <div className="flex gap-2">
              {hasPendingFiles && (
                <Button
                  onClick={handleUploadAll}
                  disabled={isProcessing || hasProcessingFiles}
                  size="sm"
                  className="gap-2"
                >
                  <Upload className="h-4 w-4" />
                  Upload All ({fileStates.filter(f => f.status === 'idle').length})
                </Button>
              )}
              <Button
                onClick={resetAll}
                variant="outline"
                size="sm"
                disabled={hasProcessingFiles}
              >
                Clear All
              </Button>
            </div>

          </div>

          {/* Files list */}
          <div className="space-y-1.5 max-h-64 overflow-y-auto p-1">
            {fileStates.map((fileState) => (
              <div
                key={fileState.id}
                className="group relative flex items-center gap-3 px-3 py-2 rounded-md border border-border/50 bg-card hover:bg-accent/5 hover:border-border transition-all"
              >
                {/* Status icon with better colors */}
                <div className="flex-shrink-0">
                  {fileState.status === 'idle' && (
                    <FileText className="h-4 w-4 text-muted-foreground" />
                  )}
                  {(fileState.status === 'uploading' ||
                    (fileState.status !== 'idle' && fileState.status !== 'ready' && fileState.status !== 'error')) && (
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    )}
                  {fileState.status === 'ready' && (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  )}
                  {fileState.status === 'error' && (
                    <XCircle className="h-4 w-4 text-destructive" />
                  )}
                </div>

                {/* File info with better layout */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-medium text-foreground truncate">
                      {fileState.file.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {(fileState.file.size / (1024 * 1024)).toFixed(1)} MB
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-muted-foreground">
                      {fileState.statusMessage}
                    </span>
                    {fileState.errorMessage && (
                      <span className="text-xs text-destructive">
                        {fileState.errorMessage}
                      </span>
                    )}
                    {/* Inline progress percentage */}
                    {fileState.status !== 'idle' && fileState.status !== 'error' && fileState.status !== 'ready' && (
                      <span className="text-xs font-medium text-primary ml-auto">
                        {fileState.progress}%
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions - show on hover or when needed */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {fileState.status === 'error' && (
                    <Button
                      onClick={() => retryFile(fileState.id)}
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      title="Retry upload"
                    >
                      <Upload className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  {(fileState.status === 'idle' || fileState.status === 'error' || fileState.status === 'ready') && (
                    <Button
                      onClick={() => removeFile(fileState.id)}
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-muted-foreground hover:text-destructive"
                      title="Remove file"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>

                {/* Progress bar overlay at bottom */}
                {fileState.status !== 'idle' && fileState.status !== 'error' && fileState.status !== 'ready' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-muted overflow-hidden rounded-b-md">
                    <div
                      className="h-full bg-primary transition-all duration-300"
                      style={{ width: `${fileState.progress}%` }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}