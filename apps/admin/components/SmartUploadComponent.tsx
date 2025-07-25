'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@ui/card';
import {
  Upload,
  FileSpreadsheet,
  CheckCircle,
  AlertCircle,
  X,
  Download,
  Brain,
  Zap,
  Shield,
  Sparkles,
  Clock,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  Info
} from 'lucide-react';
import {
  smartUploadService,
  type SmartUploadResult,
  type UploadPreviewResult
} from '../lib/smart-upload-service';
import { toast } from 'sonner';

interface SmartUploadComponentProps {
  onUploadComplete?: (result: SmartUploadResult) => void;
  onPreviewComplete?: (result: UploadPreviewResult) => void;
}

export function SmartUploadComponent({
  onUploadComplete,
  onPreviewComplete
}: SmartUploadComponentProps) {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState<string>('');
  const [uploadResult, setUploadResult] = useState<SmartUploadResult | null>(null);
  const [previewResult, setPreviewResult] = useState<UploadPreviewResult | null>(null);
  const [error, setError] = useState<string>('');
  const [showPreview, setShowPreview] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setUploadedFile(file);
      setError('');
      setUploadResult(null);
      setPreviewResult(null);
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

  const handleSmartUpload = async () => {
    if (!uploadedFile) return;

    setIsProcessing(true);
    setProcessingStep('Initializing AI agents...');
    setError('');

    try {
      // Simulate processing steps
      const steps = [
        '🔧 Data Processing Agent: Analyzing file structure...',
        '✅ Validation Agent: Checking business rules...',
        '✨ Enrichment Agent: Adding metadata and insights...',
        '🎯 Creating AOP projects...'
      ];

      for (let i = 0; i < steps.length; i++) {
        setProcessingStep(steps[i]);
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      const result = await smartUploadService.uploadAOPFile(uploadedFile);
      setUploadResult(result);
      onUploadComplete?.(result);

    } catch (err) {
      toast.error(err instanceof Error && 'message' in err ? err.message : 'Upload failed');
      console.log('err', err);
    } finally {
      setIsProcessing(false);
      setProcessingStep('');
    }
  };

  const handlePreview = async () => {
    if (!uploadedFile) return;

    setIsProcessing(true);
    setProcessingStep('Validating and previewing data...');
    setError('');

    try {
      const result = await smartUploadService.validateAndPreview(uploadedFile);
      setPreviewResult(result);
      setShowPreview(true);
      onPreviewComplete?.(result);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Preview failed');
    } finally {
      setIsProcessing(false);
      setProcessingStep('');
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
    setError('');
    setUploadResult(null);
    setPreviewResult(null);
    setShowPreview(false);
  };

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileSpreadsheet className="h-5 w-5" />
            <span>Upload AOP File</span>
          </CardTitle>
          <div className="mt-2 flex items-center space-x-2 text-sm">
            <div className="flex items-center space-x-1 px-2 py-1 bg-gradient-to-r from-blue-50 to-purple-50 rounded-full border border-blue-200">
              <Brain className="h-3 w-3 text-blue-600" />
              <span className="text-blue-700 font-medium">AI-Powered</span>
            </div>
            <span className="text-gray-600">processing with intelligent validation and insights</span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${isDragActive
              ? 'border-blue-500 bg-blue-50'
              : uploadedFile
                ? 'border-green-500 bg-green-50'
                : 'border-gray-300 hover:border-gray-400'
              }`}
          >
            <input {...getInputProps()} />
            {uploadedFile ? (
              <div className="space-y-2">
                <CheckCircle className="h-8 w-8 text-green-500 mx-auto" />
                <p className="text-sm font-medium text-gray-900">{uploadedFile.name}</p>
                <p className="text-xs text-gray-500">
                  {smartUploadService.formatFileSize(uploadedFile.size)}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile();
                  }}
                  className="mt-2"
                >
                  <X className="h-4 w-4 mr-1" />
                  Remove
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <Upload className="h-8 w-8 text-gray-400 mx-auto" />
                <p className="text-sm font-medium text-gray-900">
                  {isDragActive ? 'Drop the file here' : 'Drag & drop Excel file here'}
                </p>
                <p className="text-xs text-gray-500">or click to browse</p>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          {uploadedFile && !isProcessing && (
            <div className="flex space-x-3">
              <Button
                onClick={handlePreview}
                variant="outline"
                className="flex-1"
                disabled={isProcessing}
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                Preview & Validate
              </Button>
              <Button
                onClick={handleSmartUpload}
                className="flex-1"
                disabled={isProcessing}
                type="button"
              >
                <Brain className="h-4 w-4 mr-2" />
                Smart Upload
              </Button>
            </div>
          )}

          {/* Processing Status */}
          {isProcessing && (
            <Card className="border-blue-200 bg-blue-50">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  <span className="text-sm font-medium text-blue-900">
                    {processingStep}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Error Display */}
          {error && (
            <Card className="border-red-200 bg-red-50">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <span className="text-sm text-red-900">{error}</span>
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>

      {/* Preview Results */}
      {previewResult && showPreview && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>Data Preview & Validation</span>
            </CardTitle>
            <CardDescription>
              AI analysis results and data preview
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Quality Score */}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-4 w-4 text-gray-600" />
                <span className="text-sm font-medium">Data Quality Score</span>
              </div>
              <span className={`text-lg font-bold ${smartUploadService.getQualityScoreColor(previewResult.quality_score)}`}>
                {smartUploadService.formatQualityScore(previewResult.quality_score)}
              </span>
            </div>

            {/* Preview Data */}
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">Preview Data (First 5 rows)</h4>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Project</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Budget</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Risk</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {previewResult.preview_data.slice(0, 5).map((row, index) => (
                      <tr key={index}>
                        <td className="px-3 py-2 text-sm text-gray-900">{row.project_name}</td>
                        <td className="px-3 py-2 text-sm text-gray-600">{row.department}</td>
                        <td className="px-3 py-2 text-sm text-gray-900">
                          {smartUploadService.formatBudget(row.budget_amount)}
                        </td>
                        <td className="px-3 py-2">
                          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${smartUploadService.getProjectCategoryColor(row.project_category)}`}>
                            {row.project_category}
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${smartUploadService.getRiskLevelColor(row.risk_level)}`}>
                            {row.risk_level}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Validation Errors */}
            {previewResult.validation_errors.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-gray-900 flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-600" />
                  <span>Validation Issues</span>
                </h4>
                <div className="space-y-1">
                  {previewResult.validation_errors.map((error, index) => (
                    <div key={index} className="text-sm text-yellow-700 bg-yellow-50 p-2 rounded">
                      {error}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendations */}
            {previewResult.recommendations.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-gray-900 flex items-center space-x-2">
                  <Info className="h-4 w-4 text-blue-600" />
                  <span>AI Recommendations</span>
                </h4>
                <div className="space-y-1">
                  {previewResult.recommendations.map((rec, index) => (
                    <div key={index} className="text-sm text-blue-700 bg-blue-50 p-2 rounded">
                      {rec}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Upload Results */}
      {uploadResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span>Upload Complete!</span>
            </CardTitle>
            <CardDescription>
              AI processing results and project creation summary
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Success Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {uploadResult.projects_created}
                </div>
                <div className="text-sm text-green-700">Projects Created</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className={`text-2xl font-bold ${smartUploadService.getQualityScoreColor(uploadResult.quality_score)}`}>
                  {smartUploadService.formatQualityScore(uploadResult.quality_score)}
                </div>
                <div className="text-sm text-blue-700">Quality Score</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {uploadResult.processing_time.toFixed(1)}s
                </div>
                <div className="text-sm text-purple-700">Processing Time</div>
              </div>
            </div>

            {/* Backend Agent Summary */}
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900 flex items-center space-x-2">
                <Brain className="h-4 w-4 text-blue-600" />
                <span>Backend Agent Summary</span>
              </h4>
              <div className="space-y-2">
                {uploadResult.processing_details.agent_results.map((step, index) => (
                  <div key={index} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="text-lg">{smartUploadService.getProcessingStepIcon(step.agent)}</span>
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">
                          {smartUploadService.getProcessingStepName(step.agent)}
                        </div>
                        <div className="text-sm text-gray-600">
                          {step.success ? 'Completed successfully' : 'Completed with warnings'}
                        </div>
                      </div>
                      <div className="text-sm text-gray-500">
                        {step.processing_time.toFixed(1)}s
                      </div>
                      {step.success ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-yellow-600" />
                      )}
                    </div>

                    {/* Show what was fixed/processed */}
                    {step.insights && Object.keys(step.insights).length > 0 && (
                      <div className="mt-2 space-y-1">
                        {Object.entries(step.insights).map(([key, value]) => (
                          <div key={key} className="text-xs text-gray-600">
                            <span className="font-medium">{key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}:</span> {String(value)}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Show errors if any */}
                    {step.errors && step.errors.length > 0 && (
                      <div className="mt-2">
                        <div className="text-xs font-medium text-red-600 mb-1">Issues Found:</div>
                        {step.errors.map((error, errorIndex) => (
                          <div key={errorIndex} className="text-xs text-red-600 bg-red-50 p-1 rounded">
                            {error}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Show warnings if any */}
                    {step.warnings && step.warnings.length > 0 && (
                      <div className="mt-2">
                        <div className="text-xs font-medium text-yellow-600 mb-1">Warnings:</div>
                        {step.warnings.map((warning, warningIndex) => (
                          <div key={warningIndex} className="text-xs text-yellow-600 bg-yellow-50 p-1 rounded">
                            {warning}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Insights */}
            {uploadResult.insights.recommendations.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-gray-900">AI Insights & Recommendations</h4>
                <div className="space-y-1">
                  {uploadResult.insights.recommendations.map((rec, index) => (
                    <div key={index} className="text-sm text-blue-700 bg-blue-50 p-2 rounded">
                      {rec}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
} 