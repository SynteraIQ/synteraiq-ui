'use client';

import { Button, Header, useIqPanel, When, IQPanelView } from '@synteraiq/design-system';
import { ChartBar, FileSpreadsheet, Upload, Calendar } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAopIQ } from '../AopIQContext';
import { AopInsightsView } from './AopInsightsView';
import { AopDetailsView } from './AopDetailsView';

export const AopListView = () => {
    const quickActions = [
        {
            id: 'upload-aop',
            label: '📊 Upload AOP',
            userPrompt: 'Upload new AOP file',
        },
        {
            id: 'schedule-upload',
            label: '⏰ Schedule Upload',
            userPrompt: 'Schedule recurring AOP upload',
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

    const { uploadHistory, selectedUpload, handleUploadClick, isUploading, uploadProgress } = useAopIQ();
    const { isSidebarOpen, setIsSidebarOpen, setActiveSidebarTabById } = useIqPanel();
    const router = useRouter();

    const handleInsightsClick = () => {
        setIsSidebarOpen(true);
        setActiveSidebarTabById('insights');
    };

    const handleGoBack = () => {
        router.push('/finance/capex');
    };

    const handleUploadButtonClick = () => {
        // Trigger file upload dialog
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.xlsx,.xls,.csv';
        input.onchange = async (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (file) {
                // Handle file upload logic here
                console.log('Uploading file:', file.name);
            }
        };
        input.click();
    };

    return (
        <IQPanelView 
            quickActions={quickActions} 
            sidebarTabs={sidebarTabs} 
            inputPlaceholder="Ask about AOP data, upload files, or schedule imports..."
        >
            <Header
                backButton
                onBack={handleGoBack}
                title="AOP IQ"
                description="Annual Operating Plan data management"
                icon={<FileSpreadsheet className="h-4 w-4 text-blue-600" />}
                rightElements={
                    <div className="flex gap-2">
                        <Button
                            size="sm"
                            variant="default"
                            onClick={handleUploadButtonClick}
                            disabled={isUploading}
                        >
                            <Upload className="h-4 w-4 mr-1" />
                            {isUploading ? `Uploading... ${uploadProgress}%` : 'Upload AOP'}
                        </Button>
                        <When condition={!isSidebarOpen}>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={handleInsightsClick}
                                className="text-xs"
                            >
                                <ChartBar className="h-4 w-4 mr-1" />
                                Insights
                            </Button>
                        </When>
                    </div>
                }
            />

            {/* Upload History List */}
            <div className="flex-1 overflow-auto p-6">
                <div className="mb-6">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                        Upload History
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Recent AOP file uploads and processing status
                    </p>
                </div>

                {uploadHistory.length === 0 ? (
                    <div className="text-center py-12">
                        <FileSpreadsheet className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                            No uploads yet
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                            Upload your first AOP file to get started
                        </p>
                        <Button onClick={handleUploadButtonClick} variant="default">
                            <Upload className="h-4 w-4 mr-2" />
                            Upload AOP File
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {uploadHistory.map((upload, index) => (
                            <div
                                key={index}
                                onClick={() => handleUploadClick(upload)}
                                className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                                    selectedUpload?.fileName === upload.fileName
                                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                        : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                                            upload.status === 'active' 
                                                ? 'bg-green-100 dark:bg-green-900/20' 
                                                : upload.status === 'processing'
                                                ? 'bg-yellow-100 dark:bg-yellow-900/20'
                                                : 'bg-gray-100 dark:bg-gray-700'
                                        }`}>
                                            <FileSpreadsheet className={`h-5 w-5 ${
                                                upload.status === 'active'
                                                    ? 'text-green-600 dark:text-green-400'
                                                    : upload.status === 'processing'
                                                    ? 'text-yellow-600 dark:text-yellow-400'
                                                    : 'text-gray-600 dark:text-gray-400'
                                            }`} />
                                        </div>
                                        <div>
                                            <h3 className="font-medium text-gray-900 dark:text-gray-100">
                                                {upload.fileName}
                                            </h3>
                                            <div className="flex items-center gap-4 mt-1">
                                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                                    {upload.projectCount} projects
                                                </span>
                                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                                    {upload.totalBudget}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="text-right">
                                            <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
                                                <Calendar className="h-3 w-3" />
                                                {upload.uploadDate}
                                            </div>
                                            <div className={`text-xs mt-1 font-medium ${
                                                upload.status === 'active'
                                                    ? 'text-green-600 dark:text-green-400'
                                                    : upload.status === 'processing'
                                                    ? 'text-yellow-600 dark:text-yellow-400'
                                                    : 'text-gray-600 dark:text-gray-400'
                                            }`}>
                                                {upload.status.charAt(0).toUpperCase() + upload.status.slice(1)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </IQPanelView>
    );
};