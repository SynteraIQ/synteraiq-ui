'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@ui/card';
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle, X, Download } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { aopService, type AOPValidationResult } from '../../lib/aop-service';

export default function UploadAOPPage() {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [validationResult, setValidationResult] = useState<AOPValidationResult | null>(null);
  const router = useRouter();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      // Validate file using AOP service
      const validation = aopService.validateAOPFile(file);
      setValidationResult(validation);

      if (!validation.isValid) {
        setErrorMessage(validation.errors.join(', '));
        return;
      }

      setUploadedFile(file);
      setErrorMessage('');
      setUploadStatus('idle');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls']
    },
    multiple: false
  });

  const handleUpload = async () => {
    if (!uploadedFile) return;

    setIsUploading(true);
    setUploadStatus('uploading');
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      // Upload using AOP service
      const result = await aopService.uploadAOP(uploadedFile);

      clearInterval(progressInterval);

      if (!result.success) {
        throw new Error(result.error || 'Upload failed');
      }

      setUploadProgress(100);
      setUploadStatus('success');

      // Redirect to projects page after successful upload
      setTimeout(() => {
        router.push('/projects');
      }, 1500);

    } catch (error) {
      setUploadStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
    setUploadStatus('idle');
    setUploadProgress(0);
    setErrorMessage('');
  };

  return (
    <div className="min-h-full bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-white/20">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FileSpreadsheet className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-blue-600 bg-clip-text text-transparent">
                Upload AOP
              </h1>
              <p className="text-gray-600 mt-2">
                Upload your Approved Operating Plan (AOP) to initialize budget lines and project structure.
              </p>
            </div>
          </div>
        </div>

        {/* Upload Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* File Upload */}
          <Card className="bg-white/80 backdrop-blur-sm shadow-sm border border-white/20">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Upload className="h-5 w-5 text-blue-600" />
                <span>Upload File</span>
              </CardTitle>
              <CardDescription>
                Drag and drop your AOP Excel file or click to browse
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                  isDragActive
                    ? 'border-blue-500 bg-blue-50'
                    : uploadedFile
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <input {...getInputProps()} />
                {uploadedFile ? (
                  <div className="space-y-2">
                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto" />
                    <p className="text-sm font-medium text-gray-900">{uploadedFile.name}</p>
                    <p className="text-xs text-gray-500">
                      {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Upload className="h-12 w-12 text-gray-400 mx-auto" />
                    <p className="text-sm font-medium text-gray-900">
                      {isDragActive ? 'Drop the file here' : 'Drag & drop or click to select'}
                    </p>
                    <p className="text-xs text-gray-500">Excel files (.xlsx, .xls) up to 10MB</p>
                  </div>
                )}
              </div>

              {uploadedFile && (
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <FileSpreadsheet className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium">{uploadedFile.name}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={removeFile}
                    className="text-gray-500 hover:text-red-600"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}

              {errorMessage && (
                <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <span className="text-sm text-red-600">{errorMessage}</span>
                </div>
              )}

              <Button
                onClick={handleUpload}
                disabled={!uploadedFile || isUploading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium"
              >
                {isUploading ? 'Uploading...' : 'Upload AOP'}
              </Button>
            </CardContent>
          </Card>

          {/* Upload Progress & Instructions */}
          <div className="space-y-6">
            {/* Progress Card */}
            {isUploading && (
              <Card className="bg-white/80 backdrop-blur-sm shadow-sm border border-white/20">
                <CardHeader>
                  <CardTitle className="text-lg">Upload Progress</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <p className="text-sm text-gray-600">{uploadProgress}% complete</p>
                  
                  {uploadStatus === 'success' && (
                    <div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="text-sm text-green-600">Upload successful!</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Instructions Card */}
            <Card className="bg-white/80 backdrop-blur-sm shadow-sm border border-white/20">
              <CardHeader>
                <CardTitle className="text-lg">AOP File Requirements</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div>
                    <h4 className="font-medium text-blue-900">Need a template?</h4>
                    <p className="text-sm text-blue-700">Download our AOP template to get started</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(aopService.getTemplateDownloadUrl(), '_blank')}
                    className="border-blue-300 text-blue-700 hover:bg-blue-100"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Template
                  </Button>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900">File Format</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Excel file (.xlsx or .xls)</li>
                    <li>• Maximum file size: 10MB</li>
                    <li>• Must include budget line items</li>
                  </ul>
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900">Required Columns</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Project Name/ID</li>
                    <li>• Budget Amount</li>
                    <li>• Department/Organization</li>
                    <li>• Fiscal Year</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900">What happens next?</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Budget lines will be initialized</li>
                    <li>• Projects will be created automatically</li>
                    <li>• You'll be redirected to Projects page</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
} 