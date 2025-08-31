'use client';

import { useState, useRef } from 'react';
import { Button, HeaderV2, useIqPanel, When, IQPanelView, Card, Badge } from '@synteraiq/design-system';
import { ChartBar, FileSpreadsheet, Upload, Calendar, FileUp, X, FileText, Download, AlertCircle, CheckCircle, XCircle, ChevronUp, ChevronDown } from 'lucide-react';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useAopIQ } from '@/src/providers/AopIQContext';
import { AopInsightsView } from './AopInsightsView';
import { AopDetailsView } from './AopDetailsView';
import { useMutateUploadAopProject } from '@/src/features/aop/api/useMutateUploadAopProject';
import { toast } from 'sonner';
import { WithPermission } from '@/src/features/rbac/ui/WithPermission/WithPermission';
import { UI_PERMISSIONS, PERMISSION_PATTERNS, PERMISSION_MESSAGES } from '@/src/features/rbac/config/permissions';
import { usePermissionGuard } from '@/src/features/rbac/hooks/usePermissionGuard';
import { getQuickActionsForIQ, QuickAction } from '@/src/config/iq-quick-actions';

export const AopListView = () => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [financialYear, setFinancialYear] = useState<string>(new Date().getFullYear().toString());
    const [isDragging, setIsDragging] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [uploadResult, setUploadResult] = useState<any>(null);
    const [showErrorDetails, setShowErrorDetails] = useState(false);
    const [showAllHistory, setShowAllHistory] = useState(false);
    const [uploadProgressValue, setUploadProgressValue] = useState(0);
    const [uploadController, setUploadController] = useState<AbortController | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const uploadMutation = useMutateUploadAopProject();
    
    // Check upload permission
    const uploadPermission = usePermissionGuard('aop_management', 'create');
    
    const handleQuickUploadClick = () => {
        // Trigger the file input dialog
        fileInputRef.current?.click();
        
        // Optionally scroll to the upload section for better visibility
        const uploadSection = document.getElementById('upload-section');
        if (uploadSection) {
            uploadSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    };
    
    // Get rich quick actions for AOP IQ with custom upload action
    const baseQuickActions = getQuickActionsForIQ('aop');
    const quickActions: QuickAction[] = baseQuickActions.map(action => {
        // Replace the upload action with our custom handler
        if (action.id === 'upload-aop-data') {
            return {
                ...action,
                onClick: handleQuickUploadClick
            };
        }
        return action;
    });

    const sidebarTabs = [
        { id: 'insights', label: 'Insights', component: <AopInsightsView /> },
        { id: 'details', label: 'Details', component: <AopDetailsView /> },

    ];

    const { uploadHistory, selectedUpload, handleUploadClick, refreshHistory } = useAopIQ();
    const { isSidebarOpen, setIsSidebarOpen, setActiveSidebarTabById } = useIqPanel();
    const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

    const handleInsightsClick = () => {
        setIsSidebarOpen(false);
        setActiveSidebarTabById('insights');
    };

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

    const handleUpload = async () => {
        console.log('=== AopListView: handleUpload called ===');
        console.log('Selected file:', selectedFile);
        console.log('Financial year:', financialYear);

        if (!selectedFile || !financialYear) {
            toast.error('Please select a file and fiscal year');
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
            // Simulate progress updates (in real implementation, this would come from the upload API)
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
            }, 150000); // 2.5 minutes - slightly longer than API timeout
            
            const result = await uploadMutation.mutateAsync({
                file: selectedFile,
                fiscalYear: parseInt(financialYear),
                versionNote: `AOP Upload for FY ${financialYear}`,
            });
            
            // Clear timeouts and intervals
            if (progressInterval) clearInterval(progressInterval);
            if (uploadTimeout) clearTimeout(uploadTimeout);
            setUploadProgressValue(100);
            toast.dismiss(uploadToastId);

            // Store the result for display
            setUploadResult(result);
            
            // Check status field for UI state (not success field)
            if (result.status === 'success') {
                toast.success('✅ AOP Upload Successful!', {
                    description: `Created ${result.projects_created} new projects, Updated ${result.projects_updated} existing projects`,
                    duration: 5000,
                });
                setSelectedFile(null);
                refreshHistory();
            } else if (result.status === 'partial_success') {
                toast.warning('⚠️ Partial Upload Success', {
                    description: `Processed ${result.total_successful} of ${result.total_rows} rows (${result.success_rate.toFixed(1)}% success rate). ${result.total_failed} rows failed.`,
                    duration: 7000,
                });
                // Refresh data if any rows were successful
                if (result.total_successful > 0) {
                    refreshHistory();
                }
            } else if (result.status === 'failed') {
                toast.error('❌ Upload Failed', {
                    description: `All ${result.total_rows} rows failed to process. Please check your file format and try again.`,
                    duration: 7000,
                });
            }
        } catch (error: any) {
            console.error('Upload error:', error);
            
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


    return (
        <IQPanelView 
            quickActions={quickActions} 
            sidebarTabs={sidebarTabs} 
            inputPlaceholder="Ask about budgets, variance analysis, reallocations, or generate reports..."
        >
            <HeaderV2
                navigationStyle="breadcrumb"
                onBack={smartGoBack}
                breadcrumbs={breadcrumbs}
                onBreadcrumbNavigate={navigateToBreadcrumb}
                subtitle={`${uploadHistory.length} uploads`}
                rightElements={
                    <div className="flex items-center gap-1">
                        <When condition={!isSidebarOpen}>
                            <WithPermission 
                                {...UI_PERMISSIONS.AOP.READ}
                                {...PERMISSION_PATTERNS.HIDE_IF_NO_ACCESS}
                            >
                                <button
                                    onClick={handleInsightsClick}
                                    className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                    title="View Insights"
                                >
                                    <ChartBar className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                                </button>
                            </WithPermission>
                        </When>
                    </div>
                }
            />

            {/* Main Content */}
            <div className="flex-1 overflow-auto p-4">
                {/* Compact Upload Section - No header bar */}
                <Card id="upload-section" className="mb-4 p-4">
                        <div className="flex flex-col md:flex-row gap-3">
                            {/* File Drop Zone - Compact */}
                            <div className="flex-1">
                                <WithPermission 
                                    {...UI_PERMISSIONS.AOP.CREATE}
                                    {...PERMISSION_PATTERNS.SHOW_PLACEHOLDER_IF_NO_ACCESS}
                                    fallback={
                                        <div className="border-2 border-dashed rounded-lg border-gray-200 bg-gray-50 dark:bg-gray-800/50 dark:border-gray-700">
                                            <div className="p-4 flex items-center justify-center gap-3">
                                                <FileUp className="h-6 w-6 text-gray-300" />
                                                <div className="text-left">
                                                    <p className="text-sm font-medium text-gray-400 dark:text-gray-500">
                                                        Upload restricted
                                                    </p>
                                                    <p className="text-xs text-gray-400">
                                                        {PERMISSION_MESSAGES.NO_UPLOAD_PERMISSION}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    }
                                >
                                    <div
                                        onDragOver={handleDragOver}
                                        onDragLeave={handleDragLeave}
                                        onDrop={handleDrop}
                                        className={`relative border-2 border-dashed rounded-lg transition-all ${
                                            isDragging 
                                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                                                : selectedFile
                                                ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                                                : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                                        }`}
                                    >
                                    {selectedFile ? (
                                        <div className="p-3 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <FileText className="h-5 w-5 text-green-600" />
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                                        {selectedFile.name}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                                                    </p>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => setSelectedFile(null)}
                                                className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors"
                                            >
                                                <X className="h-4 w-4 text-red-600" />
                                            </button>
                                        </div>
                                    ) : (
                                        <label className="block p-4 cursor-pointer">
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept=".xlsx,.xls,.csv"
                                                onChange={handleFileSelect}
                                                className="hidden"
                                            />
                                            <div className="flex items-center justify-center gap-3">
                                                <FileUp className="h-6 w-6 text-gray-400" />
                                                <div className="text-left">
                                                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        Drop file or click to browse
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        Excel or CSV (max 50MB)
                                                    </p>
                                                </div>
                                            </div>
                                        </label>
                                    )}
                                    </div>
                                </WithPermission>
                            </div>

                            {/* Year & Upload Button */}
                            <div className="flex md:flex-col gap-2 md:w-40">
                                <select
                                    value={financialYear}
                                    onChange={(e) => setFinancialYear(e.target.value)}
                                    className="flex-1 md:flex-none px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    <option value="2024">FY 2024</option>
                                    <option value="2025">FY 2025</option>
                                    <option value="2026">FY 2026</option>
                                </select>
                                
                                {isProcessing ? (
                                    <div className="flex gap-2 flex-1 md:flex-none">
                                        <Button
                                            onClick={handleUpload}
                                            disabled
                                            variant="default"
                                            size="sm"
                                            className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600"
                                        >
                                            <Upload className="h-3 w-3 mr-1 animate-spin" />
                                            {uploadProgressValue > 0 ? `${uploadProgressValue}%` : 'Processing...'}
                                        </Button>
                                        <Button
                                            onClick={handleCancelUpload}
                                            variant="outline"
                                            size="sm"
                                            className="text-red-600 border-red-200 hover:bg-red-50"
                                            title="Cancel upload"
                                        >
                                            <X className="h-3 w-3" />
                                        </Button>
                                    </div>
                                ) : (
                                    <Button
                                        onClick={handleUpload}
                                        disabled={!uploadPermission.allowed || !selectedFile || !financialYear}
                                        variant="default"
                                        size="sm"
                                        className="flex-1 md:flex-none bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                                        title={
                                            !uploadPermission.allowed ? PERMISSION_MESSAGES.NO_UPLOAD_PERMISSION :
                                            !selectedFile ? 'Please select a file' :
                                            !financialYear ? 'Please select a fiscal year' :
                                            'Upload AOP file'
                                        }
                                    >
                                        <Upload className="h-3 w-3 mr-1" />
                                        Upload AOP
                                    </Button>
                                )}
                            </div>
                        </div>
                        
                        {/* Progress Bar */}
                        {isProcessing && (
                            <div className="mt-3">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs text-muted-foreground">Uploading AOP data...</span>
                                    <span className="text-xs font-medium text-primary">{uploadProgressValue}%</span>
                                </div>
                                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                                    <div 
                                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300 ease-out"
                                        style={{ width: `${uploadProgressValue}%` }}
                                    />
                                </div>
                            </div>
                        )}
                </Card>

                {/* Upload Result Display */}
                {uploadResult && (
                    <Card className="mb-4 p-4">
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-2">
                                {uploadResult.status === 'success' && (
                                    <>
                                        <CheckCircle className="h-5 w-5 text-green-600" />
                                        <h3 className="text-sm font-semibold text-green-700 dark:text-green-400">
                                            Upload Successful
                                        </h3>
                                    </>
                                )}
                                {uploadResult.status === 'partial_success' && (
                                    <>
                                        <AlertCircle className="h-5 w-5 text-yellow-600" />
                                        <h3 className="text-sm font-semibold text-yellow-700 dark:text-yellow-400">
                                            Partial Success ({uploadResult.success_rate.toFixed(1)}%)
                                        </h3>
                                    </>
                                )}
                                {uploadResult.status === 'failed' && (
                                    <>
                                        <XCircle className="h-5 w-5 text-red-600" />
                                        <h3 className="text-sm font-semibold text-red-700 dark:text-red-400">
                                            Upload Failed
                                        </h3>
                                    </>
                                )}
                            </div>
                            <button
                                onClick={() => setUploadResult(null)}
                                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
                            >
                                <X className="h-4 w-4 text-gray-500" />
                            </button>
                        </div>

                        {/* Statistics Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-2">
                                <p className="text-xs text-gray-600 dark:text-gray-400">Total Rows</p>
                                <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                    {uploadResult.total_rows}
                                </p>
                            </div>
                            <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-2">
                                <p className="text-xs text-green-600 dark:text-green-400">Created</p>
                                <p className="text-lg font-semibold text-green-700 dark:text-green-300">
                                    {uploadResult.projects_created}
                                </p>
                            </div>
                            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-2">
                                <p className="text-xs text-blue-600 dark:text-blue-400">Updated</p>
                                <p className="text-lg font-semibold text-blue-700 dark:text-blue-300">
                                    {uploadResult.projects_updated}
                                </p>
                            </div>
                            <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-2">
                                <p className="text-xs text-red-600 dark:text-red-400">Failed</p>
                                <p className="text-lg font-semibold text-red-700 dark:text-red-300">
                                    {uploadResult.total_failed}
                                </p>
                            </div>
                        </div>

                        {/* Error Details */}
                        {uploadResult.errors && uploadResult.errors.length > 0 && (
                            <div className="border-t pt-3">
                                <div className="flex items-center justify-between mb-2">
                                    <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                        Error Details
                                        {uploadResult.error_count > uploadResult.errors.length && (
                                            <span className="ml-2 text-xs text-gray-500">
                                                (Showing {uploadResult.errors.length} of {uploadResult.error_count} errors)
                                            </span>
                                        )}
                                    </h4>
                                    <div className="flex gap-2">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => setShowErrorDetails(!showErrorDetails)}
                                        >
                                            {showErrorDetails ? 'Hide' : 'Show'} Errors
                                        </Button>
                                        <WithPermission 
                                            {...UI_PERMISSIONS.AOP.EXPORT}
                                            {...PERMISSION_PATTERNS.HIDE_IF_NO_ACCESS}
                                        >
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => {
                                                    // Download errors as CSV
                                                    const csv = uploadResult.errors.join('\n');
                                                    const blob = new Blob([csv], { type: 'text/csv' });
                                                    const url = URL.createObjectURL(blob);
                                                    const a = document.createElement('a');
                                                    a.href = url;
                                                    a.download = `upload-errors-${new Date().toISOString()}.csv`;
                                                    a.click();
                                                    URL.revokeObjectURL(url);
                                                }}
                                            >
                                                <Download className="h-3 w-3 mr-1" />
                                                Download
                                            </Button>
                                        </WithPermission>
                                    </div>
                                </div>

                                {showErrorDetails && (
                                    <div className="bg-red-50 dark:bg-red-900/10 rounded-lg p-3 max-h-40 overflow-y-auto">
                                        <ul className="text-xs text-red-700 dark:text-red-300 space-y-1">
                                            {uploadResult.errors.map((error: string, idx: number) => (
                                                <li key={idx} className="flex items-start gap-2">
                                                    <span className="text-red-500">•</span>
                                                    <span>{error}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Processing Time */}
                        <div className="flex items-center justify-between mt-3 pt-3 border-t text-xs text-gray-500 dark:text-gray-400">
                            <span>Processing time: {uploadResult.processing_time.toFixed(2)}s</span>
                            <span>Uploaded by: {uploadResult.uploaded_by}</span>
                        </div>
                    </Card>
                )}

                {/* Upload History Section - Styled */}
                <div className="mb-3 flex items-center justify-between">
                    <div>
                        <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                            Recent Uploads
                            {uploadHistory.length > 0 && (
                                <span className="text-xs font-normal text-gray-500 dark:text-gray-400">
                                    ({uploadHistory.length})
                                </span>
                            )}
                        </h2>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                            Track your AOP file processing history
                        </p>
                    </div>
                </div>

                {uploadHistory.length === 0 ? (
                    <Card className="text-center py-12 bg-gradient-to-b from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 border-dashed">
                        <FileSpreadsheet className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                            No uploads yet
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 max-w-xs mx-auto">
                            Start by uploading your first AOP file using the quick upload section above
                        </p>
                    </Card>
                ) : (
                    <>
                        <div className="grid gap-2">
                            {uploadHistory.slice(0, showAllHistory ? uploadHistory.length : 5).map((upload, index) => (
                            <Card
                                key={upload.id || index}
                                onClick={() => handleUploadClick(upload)}
                                className={`p-3 cursor-pointer transition-all border-l-4 ${
                                    selectedUpload?.id === upload.id
                                        ? 'border-l-purple-500 bg-purple-50 dark:bg-purple-900/20 shadow-md ring-2 ring-purple-200 dark:ring-purple-800'
                                        : upload.status === 'active'
                                        ? 'border-l-green-500 hover:bg-gray-50 dark:hover:bg-gray-800 hover:shadow-md'
                                        : upload.status === 'partial_success'
                                        ? 'border-l-yellow-500 hover:bg-gray-50 dark:hover:bg-gray-800 hover:shadow-md'
                                        : upload.status === 'processing'
                                        ? 'border-l-yellow-500 hover:bg-gray-50 dark:hover:bg-gray-800 hover:shadow-md'
                                        : 'border-l-red-500 hover:bg-gray-50 dark:hover:bg-gray-800 hover:shadow-md'
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                                            upload.status === 'active' 
                                                ? 'bg-green-100 dark:bg-green-900/30' 
                                                : upload.status === 'partial_success'
                                                ? 'bg-yellow-100 dark:bg-yellow-900/30'
                                                : upload.status === 'processing'
                                                ? 'bg-yellow-100 dark:bg-yellow-900/30'
                                                : 'bg-red-100 dark:bg-red-900/30'
                                        }`}>
                                            <FileSpreadsheet className={`h-5 w-5 ${
                                                upload.status === 'active'
                                                    ? 'text-green-600'
                                                    : upload.status === 'partial_success'
                                                    ? 'text-yellow-600'
                                                    : upload.status === 'processing'
                                                    ? 'text-yellow-600'
                                                    : 'text-red-600'
                                            }`} />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                                    {upload.fileName}
                                                </p>
                                                <Badge 
                                                    variant={
                                                        upload.status === 'active' ? 'success' :
                                                        upload.status === 'partial_success' ? 'warning' :
                                                        upload.status === 'processing' ? 'warning' :
                                                        'secondary'
                                                    }
                                                    className="text-xs px-1.5 py-0"
                                                >
                                                    {upload.status === 'active' ? 'Success' :
                                                     upload.status === 'partial_success' ? `${upload.successRate?.toFixed(0) ?? 'Partial'}%` :
                                                     upload.status === 'processing' ? 'Processing' :
                                                     'Failed'}
                                                </Badge>
                                            </div>
                                            <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="h-3 w-3" />
                                                    {new Date(upload.uploadDate).toLocaleDateString()}
                                                </span>
                                                <span>FY {upload.fiscalYear}</span>
                                                <span>{upload.size}</span>
                                                <span className="font-medium text-gray-700 dark:text-gray-300">
                                                    {upload.projectCount} projects
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="flex flex-col items-end gap-1">
                                            {upload.projectsCreated > 0 && (
                                                <Badge variant="outline" className="text-xs px-1.5 py-0 text-green-600 border-green-200">
                                                    +{upload.projectsCreated} new
                                                </Badge>
                                            )}
                                            {upload.projectsUpdated > 0 && (
                                                <Badge variant="outline" className="text-xs px-1.5 py-0 text-blue-600 border-blue-200">
                                                    {upload.projectsUpdated} updated
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </Card>
                            ))}
                        </div>
                        
                        {/* Show More/Less Button */}
                        {uploadHistory.length > 5 && (
                            <div className="flex justify-center mt-4">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setShowAllHistory(!showAllHistory)}
                                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    {showAllHistory ? (
                                        <>
                                            <ChevronUp className="h-3.5 w-3.5 mr-1.5" />
                                            Show Less
                                        </>
                                    ) : (
                                        <>
                                            <ChevronDown className="h-3.5 w-3.5 mr-1.5" />
                                            Show {uploadHistory.length - 5} More
                                        </>
                                    )}
                                </Button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </IQPanelView>
    );
};