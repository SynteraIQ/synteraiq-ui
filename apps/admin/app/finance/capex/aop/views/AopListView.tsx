'use client';

import { useState } from 'react';
import { Button, Header, useIqPanel, When, IQPanelView, Card } from '@synteraiq/design-system';
import { ChartBar, FileSpreadsheet, Upload, Calendar, FileUp, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAopIQ } from '../AopIQContext';
import { AopInsightsView } from './AopInsightsView';
import { AopDetailsView } from './AopDetailsView';

export const AopListView = () => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [financialYear, setFinancialYear] = useState<string>(new Date().getFullYear().toString());
    const [isDragging, setIsDragging] = useState(false);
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

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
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
        if (file && (file.name.endsWith('.xlsx') || file.name.endsWith('.xls') || file.name.endsWith('.csv'))) {
            setSelectedFile(file);
        }
    };

    const handleUpload = async () => {
        if (!selectedFile || !financialYear) return;
        
        // Handle upload logic here
        console.log('Uploading:', selectedFile.name, 'for FY:', financialYear);
        
        // Reset after upload
        setSelectedFile(null);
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
                }
            />

            {/* Main Content */}
            <div className="flex-1 overflow-auto p-6">
                {/* Upload Section - Always Visible */}
                <Card className="mb-6 p-6">
                    <div className="mb-4">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                            Upload AOP Data
                        </h2>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Upload your Annual Operating Plan data for analysis and tracking
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        {/* Financial Year Selection */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Financial Year
                            </label>
                            <select
                                value={financialYear}
                                onChange={(e) => setFinancialYear(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="2024">FY 2024</option>
                                <option value="2025">FY 2025</option>
                                <option value="2026">FY 2026</option>
                            </select>
                        </div>

                        {/* Quarter Selection (Optional) */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Quarter (Optional)
                            </label>
                            <select
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="">Full Year</option>
                                <option value="Q1">Q1</option>
                                <option value="Q2">Q2</option>
                                <option value="Q3">Q3</option>
                                <option value="Q4">Q4</option>
                            </select>
                        </div>

                        {/* Department/Division (Optional) */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Department (Optional)
                            </label>
                            <select
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="">All Departments</option>
                                <option value="it">IT</option>
                                <option value="operations">Operations</option>
                                <option value="marketing">Marketing</option>
                                <option value="hr">HR</option>
                            </select>
                        </div>
                    </div>

                    {/* File Upload Area */}
                    <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                            isDragging 
                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                                : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                        }`}
                    >
                        {selectedFile ? (
                            <div className="flex items-center justify-center gap-4">
                                <FileSpreadsheet className="h-8 w-8 text-green-600 dark:text-green-400" />
                                <div className="text-left">
                                    <p className="font-medium text-gray-900 dark:text-gray-100">
                                        {selectedFile.name}
                                    </p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                                    </p>
                                </div>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setSelectedFile(null)}
                                    className="text-red-600 hover:text-red-700"
                                >
                                    Remove
                                </Button>
                            </div>
                        ) : (
                            <div>
                                <FileUp className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                                    Drag and drop your AOP file here
                                </p>
                                <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                                    or
                                </p>
                                <label className="cursor-pointer">
                                    <input
                                        type="file"
                                        accept=".xlsx,.xls,.csv"
                                        onChange={handleFileSelect}
                                        className="hidden"
                                    />
                                    <span className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3">
                                        Browse Files
                                    </span>
                                </label>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
                                    Supports: .xlsx, .xls, .csv (max 50MB)
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Upload Button and Info */}
                    <div className="mt-4 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <AlertCircle className="h-4 w-4" />
                            <span>Data will be validated before import</span>
                        </div>
                        <Button
                            onClick={handleUpload}
                            disabled={!selectedFile || !financialYear || isUploading}
                            variant="default"
                        >
                            {isUploading ? (
                                <>
                                    <Upload className="h-4 w-4 mr-2 animate-pulse" />
                                    Uploading... {uploadProgress}%
                                </>
                            ) : (
                                <>
                                    <Upload className="h-4 w-4 mr-2" />
                                    Upload AOP
                                </>
                            )}
                        </Button>
                    </div>
                </Card>

                {/* Upload History Section */}
                <div className="mb-4">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                        Upload History
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Recent AOP file uploads and processing status
                    </p>
                </div>

                {uploadHistory.length === 0 ? (
                    <Card className="text-center py-12">
                        <FileSpreadsheet className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                            No uploads yet
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Use the upload form above to import your first AOP file
                        </p>
                    </Card>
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