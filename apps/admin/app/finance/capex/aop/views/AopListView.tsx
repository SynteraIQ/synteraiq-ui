'use client';

import { useState } from 'react';
import { Button, Header, useIqPanel, When, IQPanelView, Card, Badge } from '@synteraiq/design-system';
import { ChartBar, FileSpreadsheet, Upload, Calendar, FileUp, Clock, X, FileText, RefreshCw, Filter } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAopIQ } from '../AopIQContext';
import { AopInsightsView } from './AopInsightsView';
import { AopDetailsView } from './AopDetailsView';
import { useMutateUploadAopProject } from '@/src/features/aop/api/useMutateUploadAopProject';
import { toast } from 'sonner';

export const AopListView = () => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [financialYear, setFinancialYear] = useState<string>(new Date().getFullYear().toString());
    const [isDragging, setIsDragging] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const uploadMutation = useMutateUploadAopProject();
    const quickActions = [
        {
            id: 'upload-aop',
            label: '📊 Upload AOP',
            userPrompt: 'Upload new AOP file',
        },
        {
            id: 'view-analytics',
            label: '📈 View Analytics',
            userPrompt: 'View AOP analytics',
            href: '/finance/capex/analytics',
        }
    ];

    const sidebarTabs = [
        { id: 'insights', label: 'Insights', component: <AopInsightsView /> },
        { id: 'details', label: 'Details', component: <AopDetailsView /> },

    ];

    const { uploadHistory, selectedUpload, handleUploadClick, isUploading, uploadProgress, refreshHistory } = useAopIQ();
    const { isSidebarOpen, setIsSidebarOpen, setActiveSidebarTabById } = useIqPanel();
    const router = useRouter();

    const handleInsightsClick = () => {
        setIsSidebarOpen(false);
        setActiveSidebarTabById('insights');
    };

    const handleGoBack = () => {
        router.back();
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 50 * 1024 * 1024) {
                toast.error('File size exceeds 50MB limit');
                return;
            }
            setSelectedFile(file);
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
        if (file) {
            if (file.size > 50 * 1024 * 1024) {
                toast.error('File size exceeds 50MB limit');
                return;
            }
            const validTypes = ['.xlsx', '.xls', '.csv'];
            const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
            if (!validTypes.includes(fileExtension)) {
                toast.error('Invalid file type. Please upload .xlsx, .xls, or .csv files');
                return;
            }
            setSelectedFile(file);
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
        try {
            const result = await uploadMutation.mutateAsync({
                file: selectedFile,
                fiscalYear: parseInt(financialYear),
                versionNote: `AOP Upload for FY ${financialYear}`,
            });

            if (result.success) {
                toast.success(`Successfully uploaded!`, {
                    description: `Created: ${result.projects_created}, Updated: ${result.projects_updated}`,
                });
                // Reset after successful upload
                setSelectedFile(null);
                // Refresh upload history if needed
                refreshHistory();
            } else {
                toast.error('Upload failed');
            }
        } catch (error) {
            console.error('Upload error:', error);
            toast.error('Failed to upload file');
        } finally {
            setIsProcessing(false);
        }
    };


    return (
        <IQPanelView 
            quickActions={quickActions} 
            sidebarTabs={sidebarTabs} 
            inputPlaceholder="Ask about AOP..."
        >
            <Header
                backButton
                onBack={handleGoBack}
                title="AOP IQ"
                description="Annual Operating Plan data management"
                icon={<FileSpreadsheet className="h-4 w-4 text-blue-600" />}
                rightElements={
                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => refreshHistory()}
                            className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                            title="Refresh"
                        >
                            <RefreshCw className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                        </button>
                        <button
                            className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                            title="Filter"
                        >
                            <Filter className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                        </button>
                        <When condition={!isSidebarOpen}>
                            <button
                                onClick={handleInsightsClick}
                                className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                title="View Insights"
                            >
                                <ChartBar className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                            </button>
                        </When>
                    </div>
                }
            />

            {/* Main Content */}
            <div className="flex-1 overflow-auto p-4">
                {/* Compact Upload Section - No header bar */}
                <Card className="mb-4 p-4">
                        <div className="flex flex-col md:flex-row gap-3">
                            {/* File Drop Zone - Compact */}
                            <div className="flex-1">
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
                                
                                <Button
                                    onClick={handleUpload}
                                    disabled={!selectedFile || !financialYear || isProcessing}
                                    variant="default"
                                    size="sm"
                                    className="flex-1 md:flex-none bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                                >
                                    {isProcessing ? (
                                        <>
                                            <Upload className="h-3 w-3 mr-1 animate-spin" />
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <Upload className="h-3 w-3 mr-1" />
                                            Upload AOP
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                </Card>

                {/* Upload History Section - Styled */}
                <div className="mb-3 flex items-center justify-between">
                    <div>
                        <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                            Recent Uploads
                        </h2>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                            Track your AOP file processing history
                        </p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                        <Clock className="h-3 w-3 mr-1" />
                        Last 30 days
                    </Badge>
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
                    <div className="grid gap-2">
                        {uploadHistory.map((upload, index) => (
                            <Card
                                key={index}
                                onClick={() => handleUploadClick(upload)}
                                className={`p-3 cursor-pointer transition-all hover:shadow-md border-l-4 ${
                                    selectedUpload?.fileName === upload.fileName
                                        ? 'border-l-blue-500 bg-blue-50 dark:bg-blue-900/10'
                                        : upload.status === 'active'
                                        ? 'border-l-green-500 hover:bg-gray-50 dark:hover:bg-gray-800'
                                        : upload.status === 'processing'
                                        ? 'border-l-yellow-500 hover:bg-gray-50 dark:hover:bg-gray-800'
                                        : 'border-l-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                                            upload.status === 'active' 
                                                ? 'bg-green-100 dark:bg-green-900/30' 
                                                : upload.status === 'processing'
                                                ? 'bg-yellow-100 dark:bg-yellow-900/30'
                                                : 'bg-gray-100 dark:bg-gray-800'
                                        }`}>
                                            <FileSpreadsheet className={`h-5 w-5 ${
                                                upload.status === 'active'
                                                    ? 'text-green-600'
                                                    : upload.status === 'processing'
                                                    ? 'text-yellow-600'
                                                    : 'text-gray-600'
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
                                                        upload.status === 'processing' ? 'warning' :
                                                        'secondary'
                                                    }
                                                    className="text-xs px-1.5 py-0"
                                                >
                                                    {upload.status === 'active' ? 'Success' :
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
                )}
            </div>
        </IQPanelView>
    );
};