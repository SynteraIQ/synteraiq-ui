'use client';

import { useState } from 'react';
import { Button, Header, useIqPanel, When, IQPanelView, Card, Badge } from '@synteraiq/design-system';
import { ChartBar, FolderOpen, Upload, FileUp, AlertCircle, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useProjectsIQ } from '../ProjectsIQContext';
import { ProjectsInsightsView } from './ProjectsInsightsView';
import { ProjectsDetailsView } from './ProjectsDetailsView';

export const ProjectsListView = () => {
    const [isDragging, setIsDragging] = useState(false);
    
    const quickActions = [
        {
            id: 'upload-projects',
            label: '📁 Upload Projects',
            userPrompt: 'Upload new projects file',
        },
        {
            id: 'create-project',
            label: '➕ Create Project',
            userPrompt: 'Create a new project',
        },
        {
            id: 'view-analytics',
            label: '📈 View Analytics',
            userPrompt: 'View projects analytics',
            href: '/finance/capex/analytics',
        }
    ];

    const sidebarTabs = [
        { id: 'insights', label: 'Insights', component: <ProjectsInsightsView /> },
        { id: 'details', label: 'Details', component: <ProjectsDetailsView /> },
    ];

    const { 
        projects, 
        selectedProject, 
        handleProjectClick, 
        isLoadingProjects,
        filterMetadata,
        isLoadingMetadata,
        searchQuery,
        setSearchQuery,
        filters,
        setFilters,
        selectedFile,
        setSelectedFile,
        financialYear,
        setFinancialYear,
        isUploading,
        uploadProgress
    } = useProjectsIQ();
    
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

    const formatBudget = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const getStatusColor = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'approved': return 'success';
            case 'pending': return 'warning';
            case 'rejected': return 'destructive';
            case 'in-progress': return 'secondary';
            default: return 'default';
        }
    };

    return (
        <IQPanelView 
            quickActions={quickActions} 
            sidebarTabs={sidebarTabs} 
            inputPlaceholder="Ask about projects, upload files, or create new projects..."
        >
            <Header
                backButton
                onBack={handleGoBack}
                title="Projects IQ"
                description="AI-powered project management and analysis"
                icon={<FolderOpen className="h-4 w-4 text-blue-600" />}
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
            <div className="flex-1 overflow-auto p-4">
                {/* Upload Section - Always Visible */}
                <Card className="mb-4 p-4">
                    <div className="mb-3">
                        <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-1">
                            Upload Projects Data
                        </h2>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                            Import project data from Excel or CSV files
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
                        {/* Financial Year Selection */}
                        <div>
                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Financial Year *
                            </label>
                            <select
                                value={financialYear}
                                onChange={(e) => setFinancialYear(e.target.value)}
                                className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="2024">FY 2024</option>
                                <option value="2025">FY 2025</option>
                                <option value="2026">FY 2026</option>
                            </select>
                        </div>

                        {/* Department Selection */}
                        <div>
                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Department
                            </label>
                            <select
                                className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="">All Departments</option>
                                {filterMetadata?.departments?.map((dept: string) => (
                                    <option key={dept} value={dept}>{dept}</option>
                                ))}
                            </select>
                        </div>

                        {/* Project Type */}
                        <div>
                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Project Type
                            </label>
                            <select
                                className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="">All Types</option>
                                {filterMetadata?.project_types?.map((type: string) => (
                                    <option key={type} value={type}>{type}</option>
                                ))}
                            </select>
                        </div>

                        {/* Data Source */}
                        <div>
                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Data Source
                            </label>
                            <select
                                className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="aop">AOP Data</option>
                                <option value="manual">Manual Entry</option>
                                <option value="integration">System Integration</option>
                            </select>
                        </div>
                    </div>

                    {/* File Upload Area */}
                    <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`border border-dashed rounded-md p-4 text-center transition-colors ${
                            isDragging 
                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                                : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                        }`}
                    >
                        {selectedFile ? (
                            <div className="flex items-center justify-center gap-3">
                                <FolderOpen className="h-5 w-5 text-green-600 dark:text-green-400" />
                                <div className="text-left">
                                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                        {selectedFile.name}
                                    </p>
                                    <p className="text-xs text-gray-600 dark:text-gray-400">
                                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                                    </p>
                                </div>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setSelectedFile(null)}
                                    className="text-xs text-red-600 hover:text-red-700 h-7 px-2"
                                >
                                    Remove
                                </Button>
                            </div>
                        ) : (
                            <div className="py-2">
                                <FileUp className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                                <p className="text-xs font-medium text-gray-900 dark:text-gray-100 mb-1">
                                    Drag and drop your projects file here or
                                </p>
                                <label className="cursor-pointer">
                                    <input
                                        type="file"
                                        accept=".xlsx,.xls,.csv"
                                        onChange={handleFileSelect}
                                        className="hidden"
                                    />
                                    <span className="inline-flex items-center justify-center rounded-md text-xs font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-7 px-2">
                                        Browse Files
                                    </span>
                                </label>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                                    .xlsx, .xls, .csv (max 50MB)
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Upload Button and Info */}
                    <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                            <AlertCircle className="h-3 w-3" />
                            <span>Projects will be validated and deduplicated</span>
                        </div>
                        <Button
                            onClick={handleUpload}
                            disabled={!selectedFile || !financialYear || isUploading}
                            variant="default"
                            size="sm"
                        >
                            {isUploading ? (
                                <>
                                    <Upload className="h-3 w-3 mr-1 animate-pulse" />
                                    Uploading {uploadProgress}%
                                </>
                            ) : (
                                <>
                                    <Upload className="h-3 w-3 mr-1" />
                                    Upload
                                </>
                            )}
                        </Button>
                    </div>
                </Card>

                {/* Filters and Search */}
                <div className="mb-3 flex gap-2">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search projects..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-8 pr-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                    
                    <select
                        className="px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                        value={filters.department}
                        onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                    >
                        <option value="all">All Departments</option>
                        {filterMetadata?.departments?.map((dept: string) => (
                            <option key={dept} value={dept}>{dept}</option>
                        ))}
                    </select>

                    <select
                        className="px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800"
                        value={filters.status}
                        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    >
                        <option value="all">All Status</option>
                        {filterMetadata?.statuses?.map((status: string) => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
                </div>

                {/* Projects List Section */}
                <div className="mb-3">
                    <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-1">
                        Projects
                    </h2>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                        Active projects and their current status
                    </p>
                </div>

                {isLoadingProjects ? (
                    <Card className="flex items-center justify-center py-8">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                    </Card>
                ) : projects.length === 0 ? (
                    <Card className="text-center py-8">
                        <FolderOpen className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                            No projects found
                        </h3>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                            Upload a projects file or adjust your filters
                        </p>
                    </Card>
                ) : (
                    <div className="space-y-2">
                        {projects.map((project: any) => (
                            <div
                                key={project.id}
                                onClick={() => handleProjectClick(project)}
                                className={`p-3 rounded-md border cursor-pointer transition-all hover:shadow-sm ${
                                    selectedProject?.id === project.id
                                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                        : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className={`h-8 w-8 rounded-md flex items-center justify-center bg-blue-100 dark:bg-blue-900/20`}>
                                            <FolderOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                                    {project.project_no}
                                                </span>
                                                <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                                    {project.name}
                                                </h3>
                                            </div>
                                            <div className="flex items-center gap-3 mt-0.5">
                                                <span className="text-xs text-gray-600 dark:text-gray-400">
                                                    {project.department}
                                                </span>
                                                <span className="text-xs text-gray-600 dark:text-gray-400">
                                                    {project.type}
                                                </span>
                                                <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                                    {formatBudget(project.total_budget)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <Badge variant={getStatusColor(project.status)} className="text-xs">
                                        {project.status}
                                    </Badge>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </IQPanelView>
    );
};