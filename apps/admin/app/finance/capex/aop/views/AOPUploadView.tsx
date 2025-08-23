'use client';

import { Card, Header, Button, IQPanelView, useIqPanel, When } from '@synteraiq/design-system';
import { Upload, FileSpreadsheet, TrendingUp, Clock, ChartBar } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { SmartUploadComponent } from '@/components/SmartUploadComponent';
import { AopUploadHistoryComponent } from '@/components/AopUploadHistoryComponent';
import { useAopIQ } from '../AopIQContext';
import { AopInsightsView } from './AopInsightsView';
import { AopDetailsView } from './AopDetailsView';

export const AOPUploadView = () => {
    const router = useRouter();
    const { uploadHistory, handleUploadComplete, selectedUpload } = useAopIQ();
    const { isSidebarOpen, setIsSidebarOpen, setActiveSidebarTabById } = useIqPanel();

    const handleGoBack = () => {
        router.push('/finance');
    };

    const handleInsightsClick = () => {
        setIsSidebarOpen(true);
        setActiveSidebarTabById('insights');
    };

    const quickActions = [
        {
            id: 'aop-history',
            label: '📊 View Upload History',
            userPrompt: 'Show AOP upload history',
            viewHref: 'aop-history',
        },
        {
            id: 'schedule-upload',
            label: '⏰ Schedule Upload',
            userPrompt: 'Schedule recurring AOP upload',
        }
    ];

    const sidebarTabs = [
        { id: 'insights', label: 'Insights', component: <AopInsightsView /> },
        { id: 'details', label: 'Details', component: <AopDetailsView /> },
    ];

    return (
        <IQPanelView 
            quickActions={quickActions} 
            sidebarTabs={sidebarTabs} 
            inputPlaceholder="Ask about AOP uploads, view history, or get insights..."
            isSidebarOpen={isSidebarOpen}
        >
            <Header
                backButton
                onBack={handleGoBack}
                title="AOP Upload"
                description="Upload and manage Annual Operating Plan files"
                icon={<FileSpreadsheet className="h-5 w-5 text-blue-600" />}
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

            <div className="space-y-6">
                {/* Upload Section */}
                <Card className="border-0 shadow-sm">
                    <div className="p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                    Upload AOP File
                                </h2>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                    Select your Annual Operating Plan Excel file to upload
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button variant="outline" size="sm">
                                    <Clock className="h-4 w-4 mr-1" />
                                    Schedule Upload
                                </Button>
                            </div>
                        </div>

                        <SmartUploadComponent
                            onUploadComplete={handleUploadComplete}
                        />
                    </div>
                </Card>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="border-0 shadow-sm">
                        <div className="p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">Total Uploads</p>
                                    <p className="text-2xl font-semibold mt-1">{uploadHistory?.length || 0}</p>
                                </div>
                                <Upload className="h-8 w-8 text-blue-500 opacity-50" />
                            </div>
                        </div>
                    </Card>

                    <Card className="border-0 shadow-sm">
                        <div className="p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">Last Upload</p>
                                    <p className="text-sm font-medium mt-1">
                                        {uploadHistory?.[0]?.uploadDate || 'No uploads yet'}
                                    </p>
                                </div>
                                <Clock className="h-8 w-8 text-green-500 opacity-50" />
                            </div>
                        </div>
                    </Card>

                    <Card className="border-0 shadow-sm">
                        <div className="p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">Total Projects</p>
                                    <p className="text-2xl font-semibold mt-1">
                                        {uploadHistory?.reduce((sum, u) => sum + (u.projectCount || 0), 0) || 0}
                                    </p>
                                </div>
                                <TrendingUp className="h-8 w-8 text-purple-500 opacity-50" />
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Recent Upload History - Clickable */}
                <Card className="border-0 shadow-sm">
                    <div className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                Recent Uploads
                            </h3>
                            <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => router.push('/finance/capex/aop?view=aop-history')}
                            >
                                View All
                            </Button>
                        </div>
                        <AopUploadHistoryComponent />
                    </div>
                </Card>
            </div>
        </IQPanelView>
    );
}