import { useState, useEffect } from 'react';
import { Card, Progress, Button, Alert, AlertDescription } from '@synteraiq/design-system';
import { Upload, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { FileUpload } from '@synteraiq/design-system';
import { useMutateKnowledgeDocumentUpload } from '../../api/useMutateKnowledgeDocumentUpload';
import { useMutateKnowledgeDocumentIngest } from '../../api/useMutateKnowledgeDocumentIngest';
import { useFetchKnowledgeDocumentStatus } from '../../api/useFetchKnowledgeDocumentStatus';
import { DocumentStatus } from '../../model/types';

interface KnowledgeDocumentUploadProps {
  onFinishFileProcessing?: (docId: string) => void;
  maxFileSize?: number;
  acceptedFileTypes?: string[];
}

const statusMessages: Record<DocumentStatus, string> = {
  draft: 'Document uploaded, waiting to process',
  parsing: 'Extracting text from document',
  chunking: 'Splitting document into semantic chunks',
  embedding: 'Generating vector embeddings',
  indexing: 'Adding to search index',
  ready: 'Document processing complete',
  error: 'Error processing document'
};

export function KnowledgeDocumentUpload({
  onFinishFileProcessing,
  maxFileSize = 50 * 1024 * 1024, // 50MB default
  acceptedFileTypes = ['.pdf', '.doc', '.docx', '.txt', '.md', '.ppt', '.pptx', '.xls', '.xlsx']
}: KnowledgeDocumentUploadProps) {
  const [currentStatus, setCurrentStatus] = useState<DocumentStatus | 'idle' | 'uploading'>('idle');
  const [currentDocId, setCurrentDocId] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const uploadMutation = useMutateKnowledgeDocumentUpload();
  const ingestMutation = useMutateKnowledgeDocumentIngest();
  
  const { data: statusData, error: statusError } = useFetchKnowledgeDocumentStatus(
    currentDocId,
    {
      enabled: currentDocId !== null && 
               currentStatus !== 'idle' && 
               currentStatus !== 'uploading' && 
               currentStatus !== 'ready' && 
               currentStatus !== 'error',
      refetchInterval: 2000 // Poll every 2 seconds during processing
    }
  );

  // Handle status updates
  useEffect(() => {
    if (statusData) {
      // Update current status
      setCurrentStatus(statusData.status);
      
      // Update progress
      if (statusData.progress_percentage !== undefined) {
        setProgress(statusData.progress_percentage);
      }

      // Update status message
      setStatusMessage(statusData.current_step || statusMessages[statusData.status] || '');

      // Check if processing is complete
      if (statusData.status === 'ready') {
        setProgress(100);
        
        // Call callback after a short delay to show completion state
        if (onFinishFileProcessing && currentDocId) {
          setTimeout(() => {
            onFinishFileProcessing(currentDocId);
            // Reset after completion
            setTimeout(() => {
              resetUpload();
            }, 1500);
          }, 1000);
        }
      } else if (statusData.status === 'error') {
        setErrorMessage(statusData.error_message || 'Document processing failed');
      }
    }
  }, [statusData, currentDocId, onFinishFileProcessing]);

  // Handle status polling errors
  useEffect(() => {
    if (statusError) {
      console.error('Status polling error:', statusError);
      setCurrentStatus('error');
      setErrorMessage('Failed to get processing status');
    }
  }, [statusError]);

  const resetUpload = () => {
    setCurrentStatus('idle');
    setCurrentDocId(null);
    setSelectedFile(null);
    setProgress(0);
    setStatusMessage('');
    setErrorMessage(null);
  };

  const handleFilesSelected = (files: File[]) => {
    if (files.length > 0) {
      setSelectedFile(files[0]);
      setErrorMessage(null);
    }
  };

  const handleFileRemove = () => {
    setSelectedFile(null);
    resetUpload();
  };

  const handleFileUpload = async () => {
    if (!selectedFile) return;

    setCurrentStatus('uploading');
    setProgress(10);
    setStatusMessage('Uploading document...');
    setErrorMessage(null);

    try {
      // Step 1: Upload file
      const uploadResult = await uploadMutation.mutateAsync({
        file: selectedFile,
        title: selectedFile.name.replace(/\.[^/.]+$/, ''), // Remove extension for title
      });

      if (!uploadResult.success) {
        throw new Error(uploadResult.message || 'Upload failed');
      }

      const docId = uploadResult.data.doc_id;
      setCurrentDocId(docId);
      setProgress(25);
      setStatusMessage('Document uploaded, starting processing...');

      // Step 2: Start ingestion
      setCurrentStatus('draft'); // Move to draft status before processing
      const ingestResult = await ingestMutation.mutateAsync({
        docId,
        params: {}
      });

      if (ingestResult.status === 'error') {
        throw new Error(ingestResult.message || 'Ingestion failed');
      }

      // Set initial processing status
      setCurrentStatus('parsing');
      setProgress(30);
      setStatusMessage('Processing document...');
      
      // Status polling will take over from here via the useEffect

    } catch (error) {
      console.error('Upload/processing error:', error);
      setCurrentStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Failed to upload document');
      setProgress(0);
    }
  };

  // Determine if we're in a processing state
  const isProcessing = currentStatus !== 'idle' && 
                       currentStatus !== 'ready' && 
                       currentStatus !== 'error';

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 mb-4">
        <Upload className="h-5 w-5 text-primary" />
        <h2 className="text-base font-semibold text-foreground">Upload Documents</h2>
      </div>

      {/* File upload area - hidden during processing */}
      {currentStatus === 'idle' && (
        <FileUpload
          onFilesSelected={handleFilesSelected}
          onFileRemove={handleFileRemove}
          onUpload={handleFileUpload}
          acceptedFileTypes={acceptedFileTypes}
          maxFileSize={maxFileSize}
          maxFiles={1}
          multiple={false}
        />
      )}

      {/* Processing view */}
      {isProcessing && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">
                {selectedFile?.name}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {statusMessage}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-muted-foreground text-right">
              {progress}% complete
            </p>
          </div>
        </div>
      )}

      {/* Completion state */}
      {currentStatus === 'ready' && (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">
                Document processed successfully
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {selectedFile?.name}
              </p>
            </div>
          </div>
          <Progress value={100} className="h-2" />
        </div>
      )}

      {/* Error state */}
      {currentStatus === 'error' && (
        <div className="space-y-3">
          <Alert variant="destructive">
            <XCircle className="h-4 w-4" />
            <AlertDescription>
              {errorMessage || 'An error occurred during processing'}
            </AlertDescription>
          </Alert>
          
          <Button
            onClick={resetUpload}
            variant="outline"
            size="sm"
            className="w-full"
          >
            Try Again
          </Button>
        </div>
      )}
    </Card>
  );
}