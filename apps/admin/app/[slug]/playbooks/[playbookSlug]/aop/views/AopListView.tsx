'use client';

import { QuickAction } from '@/src/features/platform/chat/config/iq-quick-actions';
import { useFilteredQuickActions } from '@/src/features/platform/common/hooks/use-filtered-quick-actions';
import { useMutateUploadAopProject } from '@/src/features/playbooks/capex/aop/api/useMutateUploadAopProject';
import { AopUploadHistoryList } from '@/src/features/playbooks/capex/aop/ui/AopUploadHistoryList';
import { useAopIQ } from '@/src/features/playbooks/capex/providers/AopIQContext';
import { Button, Card, Input, useIqPanel, When } from '@synteraiq/design-system';
import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { useParams } from 'next/navigation';
import { ChartBar, FileText, FileUp, Search, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { AopDetailsSidebar } from '../sidebars/AopDetailsSidebar';
import { AopInsightsSidebar } from '../sidebars/AopInsightsSidebar';
// Removed: exportWithPermissions, PERMISSIONS - READ is public to all authenticated users
import { usePermissions } from '@/src/features/platform/compliance/hooks/use-permissions';
import { useCurrencyUnit, useCurrencySymbol } from '@/src/features/platform/account/hooks/useAccountSettings';

export const AopListViewComponent = () => {
    const params = useParams();
    const playbookSlug = params?.playbookSlug as string;
    const { hasPermissions } = usePermissions();

    // Get currency settings for upload guidance
    const currencyUnit = useCurrencyUnit();
    const currencySymbol = useCurrencySymbol();

    // Check if user has permission to upload/create projects
    const canUpload = hasPermissions('capex.project.create');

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

    const handleQuickUploadClick = () => {
        // Trigger the file input dialog
        fileInputRef.current?.click();

        // Optionally scroll to the upload section for better visibility
        const uploadSection = document.getElementById('upload-section');
        if (uploadSection) {
            uploadSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    };

    // Get rich quick actions for AOP IQ filtered by permissions with custom upload action
    const baseQuickActions = useFilteredQuickActions('aop');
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
        uploadHistory,
        selectedUpload,
        handleUploadClick,
        refreshHistory,
        // Pagination state from context
        totalCount: uploadTotalCount,
        currentPage: uploadCurrentPage,
        totalPages: uploadTotalPages,
        pageSize: uploadPageSize,
        handlePageChange: handleUploadPageChange,
        handlePageSizeChange: handleUploadPageSizeChange,
    } = useAopIQ();
    const { isSidebarOpen, setIsSidebarOpen, setActiveSidebarTabById } = useIqPanel();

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

            // Use playbook slug from URL params (path-based routing)
            const result = await uploadMutation.mutateAsync({
                file: selectedFile,
                playbookSlug: playbookSlug,
                workspaceSlug: undefined, // TODO: Get from workspace context if needed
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
        } catch (error: unknown) {
            console.error('Upload error:', error);

            // Clear timeouts and intervals on error
            if (progressInterval) clearInterval(progressInterval);
            if (uploadTimeout) clearTimeout(uploadTimeout);

            const errorMessage = (error as any)?.response?.data?.message || (error as Error)?.message || 'Unknown error occurred';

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
        <PlaybookIQPanelView
            quickActions={quickActions}
            sidebarTabs={sidebarTabs}
            inputPlaceholder="Ask about budgets, variance analysis, reallocations, or generate reports..."
        >

            {/* Main Content */}
            <div className="flex-1 overflow-auto">
                {/* Compact Upload Section - No header bar (only show if user has upload permission) */}
                {canUpload && (
                    <Card id="upload-section" className="mb-4 p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        {/* File Drop Zone - Compact */}
                        <div className="flex-1">

                            <div
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                className={`relative border-2 border-dashed rounded-lg transition-all ${isDragging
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
                                        <div className="flex flex-col items-center justify-center gap-3">
                                            <div className="flex items-center gap-3">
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
                                            {/* Currency unit guidance */}
                                            <div className="w-full mt-2 p-2 bg-gray-50 dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-700">
                                                <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                                    Your account uses <strong>{currencyUnit}</strong> format
                                                </p>
                                                <p className="text-xs text-gray-500 mt-0.5">
                                                    {currencyUnit === 'lakhs' && `Example: Enter 10.5 for ${currencySymbol}10.5 Lakhs (${currencySymbol}1,050,000)`}
                                                    {currencyUnit === 'crores' && `Example: Enter 1.5 for ${currencySymbol}1.5 Crores (${currencySymbol}15,000,000)`}
                                                    {currencyUnit === 'absolute' && `Example: Enter 50000 for ${currencySymbol}50,000`}
                                                    {currencyUnit === 'millions' && `Example: Enter 0.5 for ${currencySymbol}0.5 Million (${currencySymbol}500,000)`}
                                                </p>
                                            </div>
                                        </div>
                                    </label>
                                )}
                            </div>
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
                                        className="flex-1 h-9"
                                    >
                                        <Upload className="h-3 w-3 mr-1 animate-spin" />
                                        {uploadProgressValue > 0 ? `${uploadProgressValue}%` : 'Processing...'}
                                    </Button>
                                    <Button
                                        onClick={handleCancelUpload}
                                        variant="outline"
                                        size="sm"
                                        className="h-9"
                                        title="Cancel upload"
                                    >
                                        <X className="h-3 w-3" />
                                    </Button>
                                </div>
                            ) : (
                                <Button
                                    onClick={handleUpload}
                                    disabled={!selectedFile || !financialYear}
                                    variant="default"
                                    size="sm"
                                    className="flex-1 md:flex-none h-9"
                                    title={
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
                                <span className="text-xs font-medium text-foreground">{uploadProgressValue}%</span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                                <div
                                    className="bg-primary h-1.5 rounded-full transition-all duration-300 ease-out"
                                    style={{ width: `${uploadProgressValue}%` }}
                                />
                            </div>
                        </div>
                    )}
                </Card>
                )}

                {/* Upload History List with backend-driven pagination */}
                <AopUploadHistoryList
                    uploads={uploadHistory}
                    selectedUpload={selectedUpload}
                    onSelectUpload={handleUploadClick}
                    totalCount={uploadTotalCount}
                    currentPage={uploadCurrentPage}
                    totalPages={uploadTotalPages}
                    pageSize={uploadPageSize}
                    onPageChange={handleUploadPageChange}
                    onPageSizeChange={handleUploadPageSizeChange}
                />
            </div>
        </PlaybookIQPanelView>
    );
};

// No permission protection on the view itself - READ is public to all authenticated users
// UPLOAD permission is checked for the upload actions within the component
export const AopListView = AopListViewComponent;
