'use client';

import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, formatFileSize } from "@synteraiq/design-system";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  Upload,
  X,
  XCircle
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { toast } from 'sonner';
import { useMutateUploadAopProject } from '@/src/features/aop/api/useMutateUploadAopProject';
import { UploadAopProjectResponse } from '../types/aop';

interface SmartUploadComponentProps {
  onUploadComplete?: (result: UploadAopProjectResponse) => void;
}

export function SmartUploadComponent({
  onUploadComplete
}: SmartUploadComponentProps) {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState<string>('');
  const [uploadResult, setUploadResult] = useState<UploadAopProjectResponse | null>(null);
  const [error, setError] = useState<string>('');

  // Generate financial year options ( Current Year and next 4 years)
  const currentYear = new Date().getFullYear();
  const financialYears = Array.from({ length: 5 }, (_, i) => {
    return `${currentYear + i}`;
  });

  // Set current year as default selected year
  const [selectedYear, setSelectedYear] = useState<string>(currentYear.toString());
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const uploadMutation = useMutateUploadAopProject();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setUploadedFile(file);
      setError('');
      setUploadResult(null);
    } else {
      setError('No file or invalid file selected');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx', '.csv'],
      'application/vnd.ms-excel': ['.xls', '.csv']
    },
    multiple: false
  });

  const validateFileAndDisplayErrors = () => {
    if (!uploadedFile) return true;

    const errors: string[] = [];

    // Check file type
    const validExtensions = ['.xlsx', '.xls', '.csv'];
    const fileExtension = uploadedFile.name.substring(uploadedFile.name.lastIndexOf('.')).toLowerCase();
    if (!validExtensions.includes(fileExtension)) {
      console.log(fileExtension, 'invalid');
      errors.push('Invalid file type. Please upload Excel (.xlsx, .xls) or CSV files only.');
    }

    // Check file size (max 10MB)
    if (uploadedFile.size > 10 * 1024 * 1024) {
      errors.push('File size exceeds 10MB limit.');
    }

    if (errors.length > 0) {
      setError(errors.join('. '));
      return false;
    }

    return true;
  };

  const handleSmartUpload = async () => {
    console.log('=== SmartUploadComponent: handleSmartUpload called ===');
    console.log('Selected file:', uploadedFile);
    console.log('Selected year:', selectedYear);
    
    if (!uploadedFile) {
      console.log('No file selected');
      toast.error('Please select a file to upload');
      return
    };

    // Check if financial year is selected
    if (!selectedYear) {
      console.log('No financial year selected');
      toast.error('Please select a financial year before uploading');
      return;
    }

    // Validate file before proceeding
    if (!validateFileAndDisplayErrors()) {
      console.log('File validation failed');
      return;
    }

    console.log('Starting upload process...');
    setIsProcessing(true);
    setError('');
    setUploadResult(null);

    try {
      // Cycle through processing steps while uploading
      const steps = [
        '🔧 Data Processing Agent: Analyzing file structure...',
        '✅ Validation Agent: Checking business rules...',
        '✨ Enrichment Agent: Adding metadata and insights...',
        '🎯 Creating AOP projects...'
      ];

      let stepIndex = 0;
      intervalRef.current = setInterval(() => {
        setProcessingStep(steps[stepIndex % steps.length]);
        stepIndex++;
      }, 800);

      console.log('Calling upload mutation...');
      const result = await uploadMutation.mutateAsync({
        file: uploadedFile,
        versionNote: `Financial Year: ${selectedYear}`,
        fiscalYear: parseInt(selectedYear)
      });

      console.log('Upload mutation result:', result);

      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      setUploadResult(result);
      if (result.success) {
        console.log('Upload successful!');
        toast.success(`Successfully uploaded!`, {
          description: `Created: ${result.projects_created}, Updated: ${result.projects_updated}`,
        });
        onUploadComplete?.(result);
      } else {
        console.log('Upload failed:', result);
        throw new Error('Upload failed');
      }

    } catch (err) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      const errorMessage = err instanceof Error ? err.message : 'Upload failed';
      setError(errorMessage);
      console.error('Upload error:', err);
    } finally {
      setIsProcessing(false);
      setProcessingStep('');
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
    setError('');
    setUploadResult(null);
    // Keep the selected year when removing file
  };

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <Card>
        <CardContent className="p-4 space-y-3">
          {/* Financial Year Dropdown */}
          <div className="flex items-center space-x-2">
            <label htmlFor="financial-year" className="text-sm font-medium text-gray-700">
              Financial Year:
            </label>
            <select
              id="financial-year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="flex-1 px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="">Select Financial Year</option>
              {financialYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          <div
            {...getRootProps()}
            className={`border border-dashed rounded p-3 text-center cursor-pointer transition-colors bg-white ${isDragActive
              ? 'border-blue-500'
              : uploadedFile
                ? 'border-green-500'
                : 'border-gray-300 hover:border-gray-400'
              }`}
          >
            <input {...getInputProps()} />
            {uploadedFile ? (
              <div className="space-y-1">
                <CheckCircle className="h-4 w-4 text-green-500 mx-auto" />
                <p className="text-xs font-medium text-gray-900">{uploadedFile.name}</p>
                <p className="text-xs text-gray-500">
                  {formatFileSize(uploadedFile.size)}
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile();
                  }}
                  className="mt-1 h-6 px-2 text-xs"
                >
                  <X className="h-3 w-3 mr-1" />
                  Remove
                </Button>
              </div>
            ) : (
              <div className="space-y-1">
                <Upload className="h-4 w-4 text-gray-400 mx-auto" />
                <p className="text-xs font-medium text-gray-900">
                  {isDragActive ? 'Drop file here' : 'Drop Excel file or click to browse'}
                </p>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          {uploadedFile && !isProcessing && (
            <div className="flex space-x-2">
              <Button
                onClick={handleSmartUpload}
                size="sm"
                className="flex-1 h-7 text-xs"
                disabled={isProcessing}
                type="button"
                title="Upload file"
              >
                Upload
              </Button>
            </div>
          )}

          {/* Processing Status */}
          {isProcessing && (
            <div className="flex items-center space-x-2 p-2 border border-blue-200 bg-white rounded text-xs">
              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
              <span className="font-medium text-blue-900">
                {processingStep}
              </span>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="flex items-center space-x-2 p-2 border border-red-200 bg-white rounded text-xs">
              <AlertCircle className="h-3 w-3 text-red-600" />
              <span className="text-red-900">{error}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upload Results */}
      {uploadResult && uploadResult.success && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-red-600" />
              <span>Upload Complete!</span>
            </CardTitle>
            <CardDescription>
              Upload results and project creation summary
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Success Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-white border border-green-200 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {uploadResult.projects_created}
                </div>
                <div className="text-sm text-green-700">Projects Created</div>
              </div>
              <div className="text-center p-4 bg-white border border-blue-200 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {uploadResult.projects_updated}
                </div>
                <div className="text-sm text-blue-700">Projects Updated</div>
              </div>
              <div className="text-center p-4 bg-white border border-purple-200 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {uploadResult.processing_time.toFixed(1)}s
                </div>
                <div className="text-sm text-purple-700">Processing Time</div>
              </div>
            </div>

            {/* Upload Summary */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-white border border-gray-200 rounded-lg">
                <div className="text-sm text-gray-600">Total Rows Processed</div>
                <div className="text-lg font-semibold text-gray-900">{uploadResult.total_rows}</div>
              </div>
              <div className="p-3 bg-white border border-gray-200 rounded-lg">
                <div className="text-sm text-gray-600">Projects Skipped</div>
                <div className="text-lg font-semibold text-gray-900">{uploadResult.projects_skipped}</div>
              </div>
              <div className="p-3 bg-white border border-gray-200 rounded-lg">
                <div className="text-sm text-gray-600">Uploaded By</div>
                <div className="text-lg font-semibold text-gray-900">{uploadResult.uploaded_by}</div>
              </div>
              <div className="p-3 bg-white border border-gray-200 rounded-lg">
                <div className="text-sm text-gray-600">Version</div>
                <div className="text-lg font-semibold text-gray-900">{uploadResult.version}</div>
              </div>
            </div>

            {/* Version Note */}
            {uploadResult.version_note && (
              <div className="p-3 bg-white border border-gray-200 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Version Note</div>
                <div className="text-sm text-gray-900">{uploadResult.version_note}</div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {uploadResult && !uploadResult.success && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <XCircle className="h-5 w-5 text-red-600" />
              <span>Failed to upload</span>
            </CardTitle>
            <CardDescription>
              Errors encountered during upload
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">


            {/* Errors Display */}
            {uploadResult.errors && uploadResult.errors.length > 0 && (
              <div className="space-y-2 mt-2">
                <h4 className="font-medium text-gray-900 flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <span>Errors ({uploadResult.errors.length})</span>
                </h4>
                <div className="max-h-60 overflow-y-auto space-y-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                  {uploadResult.errors.map((error, index) => (
                    <div key={index} className="text-sm text-red-700 p-2 bg-white border border-red-200 rounded">
                      <span className="font-medium">Row {index + 1}:</span> {error}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Version Note */}
            {uploadResult.version_note && (
              <div className="p-3 bg-white border border-gray-200 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Version Note</div>
                <div className="text-sm text-gray-900">{uploadResult.version_note}</div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
} 