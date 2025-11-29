import { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner';
import { useMutateUploadAopProject } from '../api/useMutateUploadAopProject';

export interface UseAopFileUploadParams {
  /** Default fiscal year from backend metadata (single source of truth) */
  defaultFiscalYear?: number;
}

export interface UseAopFileUploadReturn {
  // State
  selectedFile: File | null;
  financialYear: string;
  isDragging: boolean;
  isProcessing: boolean;
  uploadResult: any;
  showErrorDetails: boolean;
  uploadProgressValue: number;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  
  // Actions
  setSelectedFile: (file: File | null) => void;
  setFinancialYear: (year: string) => void;
  setShowErrorDetails: (show: boolean) => void;
  setUploadResult: (result: any) => void;
  handleFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleDragOver: (e: React.DragEvent) => void;
  handleDragLeave: (e: React.DragEvent) => void;
  handleDrop: (e: React.DragEvent) => void;
  handleUpload: (playbookSlug: string, workspaceSlug?: string, onSuccess?: () => void) => Promise<void>;
  handleCancelUpload: () => void;
  validateFile: (file: File) => boolean;
}

/**
 * Custom hook for handling AOP file upload functionality
 *
 * @param params.defaultFiscalYear - Default fiscal year from backend metadata (single source of truth)
 */
export const useAopFileUpload = (params: UseAopFileUploadParams = {}): UseAopFileUploadReturn => {
  const { defaultFiscalYear } = params;
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  // Fiscal year from backend metadata (single source of truth)
  const [financialYear, setFinancialYear] = useState<string>(
    defaultFiscalYear ? defaultFiscalYear.toString() : ''
  );

  // Update financialYear when defaultFiscalYear changes (e.g., when metadata loads)
  useEffect(() => {
    if (defaultFiscalYear && !financialYear) {
      setFinancialYear(defaultFiscalYear.toString());
    }
  }, [defaultFiscalYear, financialYear]);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [showErrorDetails, setShowErrorDetails] = useState(false);
  const [uploadProgressValue, setUploadProgressValue] = useState(0);
  const [uploadController, setUploadController] = useState<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadMutation = useMutateUploadAopProject();

  const validateFile = (file: File): boolean => {
    // Check file size
    if (file.size > 50 * 1024 * 1024) {
      toast.error('File too large', {
        description: `Maximum file size is 50MB. Your file is ${(file.size / 1024 / 1024).toFixed(2)}MB`,
      });
      return false;
    }
    
    // Check file type
    const validTypes = ['.xlsx', '.xls', '.csv'];
    const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    if (!validTypes.includes(fileExtension)) {
      toast.error('Invalid file format', {
        description: 'Please upload Excel (.xlsx, .xls) or CSV (.csv) files only',
      });
      return false;
    }
    
    // Check file name for basic validation
    if (file.name.length > 255) {
      toast.error('File name too long', {
        description: 'Please use a shorter file name (max 255 characters)',
      });
      return false;
    }
    
    return true;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && validateFile(file)) {
      setSelectedFile(file);
      toast.success('File selected', {
        description: `${file.name} ready for upload`,
      });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file && validateFile(file)) {
      setSelectedFile(file);
      toast.success('File selected', {
        description: `${file.name} ready for upload`,
      });
    }
  };

  const handleCancelUpload = () => {
    if (uploadController) {
      uploadController.abort();
      toast.info('Upload cancelled', {
        description: 'The file upload has been cancelled.',
        duration: 3000,
      });
      setIsProcessing(false);
      setUploadProgressValue(0);
      setUploadController(null);
    }
  };

  const handleUpload = async (playbookSlug: string, workspaceSlug?: string, onSuccess?: () => void) => {
    if (!selectedFile || !financialYear) {
      toast.error('Please select a file and financial year');
      return;
    }

    if (!playbookSlug) {
      toast.error('Playbook Required', {
        description: 'Please provide a playbook slug to upload AOP projects.',
        duration: 7000,
      });
      return;
    }

    setIsProcessing(true);
    setUploadProgressValue(0);
    
    // Create abort controller for cancellation
    const controller = new AbortController();
    setUploadController(controller);
    
    // Show initial toast
    const uploadToastId = toast.loading('Uploading AOP file...', {
      description: 'Preparing to upload...',
    });
    
    let progressInterval: NodeJS.Timeout | null = null;
    let uploadTimeout: NodeJS.Timeout | null = null;
    
    try {
      // Simulate progress updates
      progressInterval = setInterval(() => {
        setUploadProgressValue(prev => {
          const next = Math.min(prev + 10, 90);
          toast.loading(`Uploading AOP file... ${next}%`, {
            id: uploadToastId,
            description: `Processing ${selectedFile.name}`,
          });
          return next;
        });
      }, 300);
      
      // Set a safety timeout for the entire upload process
      uploadTimeout = setTimeout(() => {
        if (progressInterval) clearInterval(progressInterval);
        toast.error('Upload timeout', {
          id: uploadToastId,
          description: 'The upload is taking too long. Please try again with a smaller file.',
          duration: 7000,
        });
        setIsProcessing(false);
        setUploadProgressValue(0);
      }, 150000); // 2.5 minutes
      
      const result = await uploadMutation.mutateAsync({
        file: selectedFile,
        playbookSlug: playbookSlug,  // Path-based routing with slug
        workspaceSlug: workspaceSlug, // Optional workspace scoping
        fiscalYear: parseInt(financialYear),
        versionNote: `AOP Upload for FY ${financialYear}`,
      });
      
      // Clear timeouts and intervals
      if (progressInterval) clearInterval(progressInterval);
      if (uploadTimeout) clearTimeout(uploadTimeout);
      setUploadProgressValue(100);
      toast.dismiss(uploadToastId);

      // Store and process the result
      const projectsCreated = result.projects_created || 0;
      const projectsUpdated = result.projects_updated || 0;
      const totalSuccessful = projectsCreated + projectsUpdated;
      
      const enrichedResult = {
        ...result,
        total_rows: result.total_rows || (result as any).processed_rows || 0,
        total_successful: result.total_successful || totalSuccessful,
        total_failed: result.total_failed || 0,
        processing_time: result.processing_time || 0,
        uploaded_by: result.uploaded_by || 'Current User',
        errors: result.errors || [],
        error_count: result.error_count || (Array.isArray(result.errors) ? result.errors.length : 0),
        success: result.success !== undefined ? result.success : true
      };
      setUploadResult(enrichedResult);
      
      // Determine upload status and show appropriate toast
      const hasErrors = result.errors && Array.isArray(result.errors) && result.errors.length > 0;
      const hasSuccesses = totalSuccessful > 0;
      
      // Check if the backend explicitly says success
      const isSuccess = result.success === true;
      
      if (isSuccess && hasSuccesses && !hasErrors) {
        toast.success('✅ AOP Upload Successful!', {
          description: `Created ${projectsCreated} new projects, Updated ${projectsUpdated} existing projects`,
          duration: 5000,
        });
        setSelectedFile(null);
        onSuccess?.();
      } else if (isSuccess && hasSuccesses && hasErrors) {
        toast.warning('⚠️ Partial Upload Success', {
          description: `Processed ${totalSuccessful} of ${result.total_rows} rows. ${result.errors.length} rows had issues.`,
          duration: 7000,
        });
        onSuccess?.();
      } else if (isSuccess && !hasErrors) {
        // Backend says success but no new or updated projects (maybe all were already up to date)
        toast.success('✅ Upload Processed Successfully', {
          description: (result as any).message || `Processed ${result.total_rows} rows. Created: ${projectsCreated}, Updated: ${projectsUpdated}`,
          duration: 5000,
        });
        setSelectedFile(null);
        onSuccess?.();
      } else {
        toast.error('❌ Upload Failed', {
          description: (result as any).message || `Failed to process the file. Please check your file format and try again.`,
          duration: 7000,
        });
      }
    } catch (error: any) {
      // Clear timeouts and intervals on error
      if (progressInterval) clearInterval(progressInterval);
      if (uploadTimeout) clearTimeout(uploadTimeout);
      
      const errorMessage = error?.response?.data?.message || error?.message || 'Unknown error occurred';
      
      // Handle specific timeout errors
      if (errorMessage.includes('timeout') || errorMessage.includes('AbortError')) {
        toast.error('❌ Upload Timeout', {
          id: uploadToastId,
          description: 'The server took too long to process your file. Please try again or use a smaller file.',
          duration: 7000,
        });
      } else {
        toast.error('❌ Upload Error', {
          id: uploadToastId,
          description: errorMessage,
          duration: 7000,
        });
      }
    } finally {
      // Ensure cleanup happens
      if (progressInterval) clearInterval(progressInterval);
      if (uploadTimeout) clearTimeout(uploadTimeout);
      setUploadController(null);
      setIsProcessing(false);
      setUploadProgressValue(0);
    }
  };

  return {
    // State
    selectedFile,
    financialYear,
    isDragging,
    isProcessing,
    uploadResult,
    showErrorDetails,
    uploadProgressValue,
    fileInputRef,
    
    // Actions
    setSelectedFile,
    setFinancialYear,
    setShowErrorDetails,
    setUploadResult,
    handleFileSelect,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleUpload,
    handleCancelUpload,
    validateFile,
  };
};