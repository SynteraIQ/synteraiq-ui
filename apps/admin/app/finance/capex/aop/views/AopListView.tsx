'use client';

import { useState, useRef } from 'react';
import { Button, HeaderV2, useIqPanel, When, IQPanelView, Card, Input } from '@synteraiq/design-system';
import { ChartBar, Upload, FileUp, X, FileText, Search } from 'lucide-react';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useAopIQ } from '@/src/providers/AopIQContext';
import { AopInsightsSidebar } from '../sidebars/AopInsightsSidebar';
import { AopDetailsSidebar } from '../sidebars/AopDetailsSidebar';
import { AopUploadHistoryList } from '@/src/features/aop/ui/AopUploadHistoryList';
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
    const [uploadProgressValue, setUploadProgressValue] = useState(0);
    const [uploadController, setUploadController] = useState<AbortController | null>(null);
    // Removed local filtered state - now handled by context
    // View mode temporarily disabled until card design is finalized
    // const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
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
        { id: 'insights', label: 'Insights', component: <AopInsightsSidebar /> },
        { id: 'details', label: 'Details', component: <AopDetailsSidebar /> },
    ];

    const { 
        paginatedUploads, 
        selectedUpload, 
        handleUploadClick, 
        refreshHistory,
        currentPage,
        totalPages,
        pageSize,
        totalCount,
        handlePageChange,
        handlePageSizeChange,
        searchQuery,
        setSearchQuery
    } = useAopIQ();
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
            toast.error('Please select a file and financial year');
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

            // Determine upload status based on actual results
            const hasErrors = result.errors && result.errors.length > 0;
            const hasSuccesses = (result.projects_created + result.projects_updated) > 0;
            
            if (hasSuccesses && !hasErrors) {
                toast.success('✅ AOP Upload Successful!', {
                    description: `Created ${result.projects_created} new projects, Updated ${result.projects_updated} existing projects`,
                    duration: 5000,
                });
                setSelectedFile(null);
                refreshHistory();
            } else if (hasSuccesses && hasErrors) {
                toast.warning('⚠️ Partial Upload Success', {
                    description: `Created: ${result.projects_created}, Updated: ${result.projects_updated}, Skipped: ${result.projects_skipped}`,
                    duration: 7000,
                });
                // Refresh data if any rows were successful
                refreshHistory();
            } else {
                toast.error('❌ Upload Failed', {
                    description: `Failed to process projects. Please check your file format and try again.`,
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
                subtitle={`${totalCount} uploads`}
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
                                            !financialYear ? 'Please select a financial year' :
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


                {/* Upload History Section - Styled */}
                <div className="mb-3 flex items-center justify-between">
                    <div>
                        <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                           Upload History
                            {totalCount > 0 && (
                                <span className="text-xs font-normal text-gray-500 dark:text-gray-400">
                                    ({totalCount})
                                </span>
                            )}
                        </h2>
                    </div>
                </div>

                {/* Filter Component - Now just a search bar */}
                <div className="mb-4">
                    <div className="relative">
                        <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                        <Input
                            type="text"
                            placeholder="Search uploads by filename or uploader..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="text-xs h-7 pl-7 pr-8"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
                            >
                                ✕
                            </button>
                        )}
                    </div>
                </div>

                {/* Use the new paginated upload history list component */}
                <AopUploadHistoryList
                    uploads={paginatedUploads}
                    selectedUpload={selectedUpload}
                    onSelectUpload={handleUploadClick}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    pageSize={pageSize}
                    totalCount={totalCount}
                    onPageChange={handlePageChange}
                    onPageSizeChange={handlePageSizeChange}
                    // Force table view until card design is finalized
                    viewMode="table"
                />
            </div>
        </IQPanelView>
    );
};