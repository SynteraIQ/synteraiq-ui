'use client';

import React, { useCallback, useState } from 'react';
import { Upload, FileText, X, AlertCircle, CheckCircle } from 'lucide-react';
import { cn } from '../../../../utils/cn';
import { Button } from '../Button/Button';

export interface FileUploadFile {
  file: File;
  id: string;
  status: 'pending' | 'uploading' | 'success' | 'error';
  progress?: number;
  error?: string;
}

export interface FileUploadProps {
  onFilesSelected?: (files: File[]) => void;
  onFileRemove?: (fileId: string) => void;
  onUpload?: (files: FileUploadFile[]) => Promise<void>;
  acceptedFileTypes?: string[];
  maxFileSize?: number; // in bytes
  maxFiles?: number;
  multiple?: boolean;
  disabled?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onFilesSelected,
  onFileRemove,
  onUpload,
  acceptedFileTypes = ['.pdf', '.doc', '.docx', '.txt', '.md'],
  maxFileSize = 10 * 1024 * 1024, // 10MB default
  maxFiles = 5,
  multiple = true,
  disabled = false,
  className,
  children
}) => {
  const [selectedFiles, setSelectedFiles] = useState<FileUploadFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const generateFileId = (file: File) => `${file.name}-${file.size}-${Date.now()}`;

  const validateFile = (file: File): string | null => {
    // Check file size
    if (file.size > maxFileSize) {
      return `File size exceeds ${Math.round(maxFileSize / (1024 * 1024))}MB limit`;
    }

    // Check file type
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (acceptedFileTypes.length > 0 && !acceptedFileTypes.includes(fileExtension)) {
      return `File type not supported. Accepted: ${acceptedFileTypes.join(', ')}`;
    }

    return null;
  };

  const handleFiles = useCallback((files: FileList | File[]) => {
    let fileArray = Array.from(files);
    const newFiles: FileUploadFile[] = [];
    const errors: string[] = [];
    let truncatedNotice: string | null = null;

    // For single file mode, only process the first file
    if (!multiple) {
      if (fileArray.length === 0) {
        return;
      }
      fileArray = [fileArray[0]].filter(Boolean) as File[];
    } else {
      const remainingSlots = maxFiles - selectedFiles.length;
      if (remainingSlots <= 0) {
        setValidationErrors([
          `Maximum ${maxFiles} files allowed. Remove a file to add more.`,
        ]);
        setTimeout(() => setValidationErrors([]), 5000);
        return;
      }
      if (fileArray.length > remainingSlots) {
        const dropped = fileArray.length - remainingSlots;
        fileArray = fileArray.slice(0, remainingSlots);
        truncatedNotice =
          dropped > 0
            ? `Added only ${remainingSlots} file${remainingSlots !== 1 ? 's' : ''} (${dropped} skipped — max ${maxFiles} total).`
            : null;
      }
    }

    const filesToProcess = fileArray;

    // Single-file mode: empty check
    if (!multiple && filesToProcess.length === 0) {
      return;
    }

    filesToProcess.forEach((file) => {
      const validationError = validateFile(file);
      if (validationError) {
        errors.push(`${file.name}: ${validationError}`);
      } else {
        newFiles.push({
          file,
          id: generateFileId(file),
          status: 'pending'
        });
      }
    });

    if (errors.length > 0) {
      setValidationErrors(errors);
      // Clear errors after 5 seconds
      setTimeout(() => setValidationErrors([]), 5000);
      return;
    }

    // If single file mode, replace the existing file; otherwise append
    if (!multiple) {
      setSelectedFiles(newFiles);
    } else {
      setSelectedFiles(prev => [...prev, ...newFiles]);
    }

    if (truncatedNotice) {
      setInfoMessage(truncatedNotice);
      setTimeout(() => setInfoMessage(null), 7000);
    } else {
      setInfoMessage(null);
    }

    onFilesSelected?.(newFiles.map(f => f.file));
  }, [selectedFiles, maxFiles, maxFileSize, acceptedFileTypes, onFilesSelected, multiple]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setIsDragOver(true);
    }
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    if (!disabled && e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files);
    }
  }, [disabled, handleFiles]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
      // Reset input value to allow selecting the same file again
      e.target.value = '';
    }
  }, [handleFiles]);

  const removeFile = useCallback((fileId: string) => {
    setSelectedFiles(prev => prev.filter(f => f.id !== fileId));
    onFileRemove?.(fileId);
  }, [onFileRemove]);

  const handleUpload = async () => {
    if (onUpload && selectedFiles.length > 0) {
      try {
        // Update all files to uploading status
        setSelectedFiles(prev => prev.map(f => ({ ...f, status: 'uploading' as const })));
        await onUpload(selectedFiles);
        // Update all files to success status
        setSelectedFiles(prev => prev.map(f => ({ ...f, status: 'success' as const })));
      } catch (error) {
        // Update all files to error status
        setSelectedFiles(prev => prev.map(f => ({
          ...f,
          status: 'error' as const,
          error: error instanceof Error ? error.message : 'Upload failed'
        })));
      }
    }
  };

  const getStatusIcon = (status: FileUploadFile['status']) => {
    switch (status) {
      case 'uploading':
        return <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />;
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <FileText className="w-4 h-4 text-muted-foreground" />;
    }
  };

  return (
    <div className={cn("space-y-4", className)}>
      {/* Drop Zone */}
      <div
        className={cn(
          "relative border-2 border-dashed rounded-lg p-4 text-center transition-colors",
          isDragOver
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-muted-foreground/50",
          disabled && "opacity-50 cursor-not-allowed"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          type="file"
          multiple={multiple}
          accept={acceptedFileTypes.join(',')}
          onChange={handleFileInput}
          disabled={disabled}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />

        <div className="flex flex-col items-center gap-2">
          <Upload className={cn(
            "w-4 h-4",
            isDragOver ? "text-primary" : "text-muted-foreground"
          )} />
          <div className="space-y-0.5">
            <p className="text-xs font-medium">
              {isDragOver
                ? (!multiple ? "Drop file here" : "Drop files here")
                : "Drag & drop files here, or click to browse"}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {acceptedFileTypes.map(t => t.replace('.', '').toUpperCase()).join(', ')} • Max {maxFiles} files, {Math.round(maxFileSize / (1024 * 1024))}MB each ({Math.round(maxFileSize * maxFiles / (1024 * 1024))}MB total)
            </p>
          </div>
        </div>

        {children}
      </div>

      {/* Non-blocking notice (e.g. batch trimmed to maxFiles) */}
      {infoMessage && (
        <div className="rounded-md bg-amber-50 dark:bg-amber-950/30 p-3 border border-amber-200/60 dark:border-amber-800/50">
          <p className="text-sm text-amber-900 dark:text-amber-100">{infoMessage}</p>
        </div>
      )}

      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <div className="rounded-md bg-destructive/10 p-3 border border-destructive/20">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-destructive mt-0.5" />
            <div className="space-y-1">
              {validationErrors.map((error, index) => (
                <p key={index} className="text-sm text-destructive">
                  {error}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Selected Files */}
      {selectedFiles.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">
              {!multiple ? 'Selected File' : `Selected Files (${selectedFiles.length})`}
            </h3>
            {onUpload && selectedFiles.some(f => f.status === 'pending') && (
              <Button
                size="sm"
                onClick={handleUpload}
                disabled={disabled || selectedFiles.length === 0}
              >
                {!multiple ? 'Upload File' : 'Upload Files'}
              </Button>
            )}
          </div>

          <div className="space-y-2 max-h-40 overflow-y-auto">
            {selectedFiles.map((fileItem) => (
              <div
                key={fileItem.id}
                className="flex items-center gap-3 p-2 bg-muted/20 rounded-lg"
              >
                {getStatusIcon(fileItem.status)}

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {fileItem.file.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {(fileItem.file.size / (1024 * 1024)).toFixed(1)} MB
                  </p>
                  {fileItem.error && (
                    <p className="text-xs text-red-500 mt-1">
                      {fileItem.error}
                    </p>
                  )}
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeFile(fileItem.id)}
                  disabled={fileItem.status === 'uploading'}
                  className="h-6 w-6 text-muted-foreground hover:text-red-500"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};