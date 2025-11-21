/**
 * AOP Merged View (Option D)
 *
 * Combined AOP + Projects page with projects as primary focus
 * - Projects grid/list (main content)
 * - Current AOP info card (header)
 * - Upload button (opens dialog)
 * - History button (opens side panel)
 */

'use client';

import React from 'react';
import * as XLSX from 'xlsx';
import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { ProjectList } from '@/src/features/capex/projects/ui/ProjectList';
import { ProjectsSpreadsheetView } from '@/src/features/capex/projects/ui/ProjectsSpreadsheetView';
import { useProjectIQ } from '@/src/capex/providers/ProjectIQContext';
import { useAopIQ } from '@/src/capex/providers/AopIQContext';
import { ProjectDetailsTabWrapper } from '../../projects/sidebars/ProjectDetailsTabWrapper';
import { ProjectInsightsSidebar } from '../../projects/sidebars/ProjectInsightsSidebar';
import { AopDetailsSidebar } from '../sidebars/AopDetailsSidebar';
import { AopInsightsSidebar } from '../sidebars/AopInsightsSidebar';
import { useFilteredQuickActions } from '@/src/shared/hooks/use-filtered-quick-actions';
// Removed: exportWithPermissions, PERMISSIONS - READ is public to all authenticated users
import { Button, Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, IQFilterBar, useMetadataFilters } from '@synteraiq/design-system';
import { Upload, History, FileUp, FileText, X, List, Table, Download, Loader2 } from 'lucide-react';
import { useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { useMutateUploadAopProject } from '@/src/features/capex/aop/api/useMutateUploadAopProject';
import { toast } from 'sonner';
import { AopUploadHistoryList } from '@/src/features/capex/aop/ui/AopUploadHistoryList';
import { usePermissions } from '@/src/features/shared/compliance/hooks/use-permissions';
import { useCurrencyUnit, useCurrencySymbol } from '@/src/shared/hooks/useAccountSettings';
import { useFetchAOPProjectMetadata } from '@/src/features/capex/projects/api/useFetchAOPProjectMetadata';
import { useFetchDepartments } from '@/src/features/shared/departments/api/useFetchDepartments';
import { fetchClient } from '@/src/shared/utils/api-client';
import type { AopProject } from '@/src/features/capex/projects/model/types';

type ViewMode = 'list' | 'spreadsheet';

export const AopMergedViewComponent = () => {
    const params = useParams();
    const playbookSlug = params?.playbookSlug as string;
    const { hasPermissions } = usePermissions();
    const [viewMode, setViewMode] = useState<ViewMode>('list');

    // Get currency settings for upload guidance
    const currencyUnit = useCurrencyUnit();
    const currencySymbol = useCurrencySymbol();

    // Check if user has permission to upload/create projects
    const canUpload = hasPermissions('capex.project.create');

    // Project state
    const {
        projects,
        selectedProject,
        handleProjectClick,
        refreshProjects,
        sortBy,
        sortOrder,
        handleSort,
        totalCount,
        currentPage,
        totalPages,
        pageSize,
        handlePageChange,
        handlePageSizeChange,
        filterValues,
        handleFilterChange,
        setSearchQuery,
        searchQuery,
    } = useProjectIQ();

    // Fetch departments to get department ID for export
    const { data: departmentsResponse } = useFetchDepartments({ page_size: 100 });
    const departments = departmentsResponse?.items || [];

    // Map department name to ID for export
    const departmentId = React.useMemo(() => {
        if (filterValues.departments === 'all' || !departments.length) {
            return undefined;
        }
        const dept = departments.find((d: any) => {
            const name = d.name || (d as any).department_name;
            return name === filterValues.departments;
        });
        return dept?.id || undefined;
    }, [filterValues.departments, departments]);

    // Fetch metadata for filter options
    const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
    const { data: metadata } = useFetchAOPProjectMetadata({
        playbookSlug,
        workspaceSlug,
    });

    // Generate filter configs from metadata (exclude statuses and types per UI requirements)
    const allFilterConfigs = useMetadataFilters(metadata);
    const filterConfigs = allFilterConfigs.filter(f => f.key !== 'statuses' && f.key !== 'types');

    // AOP state
    const {
        uploadHistory,
        selectedUpload,
        handleUploadClick,
        refreshHistory,
    } = useAopIQ();

    // Upload dialog state
    const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [financialYear, setFinancialYear] = useState<string>(new Date().getFullYear().toString());
    const [isDragging, setIsDragging] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [uploadProgressValue, setUploadProgressValue] = useState(0);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const uploadMutation = useMutateUploadAopProject();

    // Export state
    const [isExporting, setIsExporting] = useState(false);

    // Get the latest upload for display
    const latestUpload = uploadHistory && uploadHistory.length > 0 ? uploadHistory[0] : null;

    // Quick actions - focused on projects (primary content)
    const projectQuickActions = useFilteredQuickActions('project');

    // Add just 1-2 key AOP actions (only if user has upload permission)
    const customAopActions = canUpload ? [
        {
            id: 'upload-aop',
            label: 'Upload AOP',
            description: 'Import Annual Operating Plan',
            onClick: () => setIsUploadDialogOpen(true),
        },
    ] : [];

    const quickActions = [...projectQuickActions, ...customAopActions];

    // File validation
    const validateFile = (file: File): boolean => {
        if (file.size > 50 * 1024 * 1024) {
            toast.error('File too large', {
                description: `Maximum file size is 50MB. Your file is ${(file.size / 1024 / 1024).toFixed(2)}MB`,
            });
            return false;
        }

        const validTypes = ['.xlsx', '.xls', '.csv'];
        const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
        if (!validTypes.includes(fileExtension)) {
            toast.error('Invalid file format', {
                description: 'Please upload Excel (.xlsx, .xls) or CSV (.csv) files only',
            });
            return false;
        }

        return true;
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && validateFile(file)) {
            setSelectedFile(file);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file && validateFile(file)) {
            setSelectedFile(file);
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) return;

        setIsProcessing(true);
        const uploadToastId = toast.loading('Uploading AOP data...', {
            description: 'Processing your file. This may take a few minutes.',
        });

        let progressInterval: NodeJS.Timeout | null = null;
        let uploadTimeout: NodeJS.Timeout | null = null;

        try {
            // Simulate progress
            progressInterval = setInterval(() => {
                setUploadProgressValue((prev) => {
                    if (prev >= 90) return prev;
                    return prev + Math.random() * 10;
                });
            }, 500);

            uploadTimeout = setTimeout(() => {
                if (progressInterval) clearInterval(progressInterval);
                setUploadProgressValue(95);
            }, 120000);

            const result = await uploadMutation.mutateAsync({
                file: selectedFile,
                playbookSlug: playbookSlug,
                workspaceSlug: undefined,
                fiscalYear: parseInt(financialYear),
                versionNote: `AOP Upload for FY ${financialYear}`,
            });

            if (progressInterval) clearInterval(progressInterval);
            if (uploadTimeout) clearTimeout(uploadTimeout);
            setUploadProgressValue(100);
            toast.dismiss(uploadToastId);

            const hasErrors = result.errors && result.errors.length > 0;
            const hasSuccesses = (result.projects_created + result.projects_updated) > 0;

            if (hasSuccesses && !hasErrors) {
                toast.success('✅ AOP Upload Successful!', {
                    description: `Created ${result.projects_created} new projects, Updated ${result.projects_updated} existing projects`,
                    duration: 5000,
                });
                setSelectedFile(null);
                setIsUploadDialogOpen(false);
                refreshHistory();
                refreshProjects(); // Refresh the projects list to show newly uploaded projects
            } else if (hasSuccesses && hasErrors) {
                toast.warning('⚠️ Partial Upload Success', {
                    description: `Created: ${result.projects_created}, Updated: ${result.projects_updated}, Skipped: ${result.projects_skipped}`,
                    duration: 7000,
                });
                refreshHistory();
                refreshProjects(); // Refresh the projects list to show newly uploaded projects
            } else {
                toast.error('❌ Upload Failed', {
                    description: 'Failed to process projects. Please check your file format and try again.',
                    duration: 7000,
                });
            }
        } catch (error: unknown) {
            console.error('Upload error:', error);
            if (progressInterval) clearInterval(progressInterval);
            if (uploadTimeout) clearTimeout(uploadTimeout);

            const errorMessage = (error as any)?.response?.data?.message || (error as Error)?.message || 'Unknown error occurred';
            toast.error('❌ Upload Error', {
                id: uploadToastId,
                description: errorMessage,
                duration: 7000,
            });
        } finally {
            if (progressInterval) clearInterval(progressInterval);
            if (uploadTimeout) clearTimeout(uploadTimeout);
            setIsProcessing(false);
            setUploadProgressValue(0);
        }
    };

    // Export handler - exports all projects to Excel
    const handleExport = async () => {
        if (isExporting) return;

        setIsExporting(true);
        const toastId = toast.loading('Preparing export...', {
            description: `Total records: ${totalCount || 0}`,
        });

        try {
            // Calculate batches needed (1000 records per batch)
            const batchSize = 1000;
            const recordCount = totalCount || 0;
            const totalBatches = Math.ceil(recordCount / batchSize);

            if (recordCount === 0) {
                toast.error('No records to export', { id: toastId });
                return;
            }

            // Fetch all batches
            const allProjects: AopProject[] = [];

            for (let batch = 1; batch <= totalBatches; batch++) {
                // Calculate remaining records for this batch
                const remainingRecords = recordCount - allProjects.length;
                const currentBatchSize = Math.min(batchSize, remainingRecords);

                toast.loading(`Fetching records...`, {
                    id: toastId,
                    description: `Batch ${batch} of ${totalBatches} (${allProjects.length}/${recordCount})`,
                });

                // Build search params with smart batch size
                const searchParams = new URLSearchParams();

                if (workspaceSlug) {
                    searchParams.set('workspace_slug', workspaceSlug);
                }

                if (searchQuery) {
                    searchParams.set('search_term', searchQuery);
                }

                // Add current filters
                if (filterValues.statuses && filterValues.statuses !== 'all') {
                    searchParams.set('status', filterValues.statuses);
                }
                if (filterValues.types && filterValues.types !== 'all') {
                    searchParams.set('type', filterValues.types);
                }
                if (filterValues.priorities && filterValues.priorities !== 'all') {
                    searchParams.set('priority', filterValues.priorities);
                }
                if (departmentId) {
                    searchParams.set('department_id', departmentId);
                }

                searchParams.set('page', batch.toString());
                searchParams.set('page_size', currentBatchSize.toString());
                searchParams.set('sort_by', sortBy || 'created_at');
                searchParams.set('sort_order', sortOrder || 'asc');

                const url = `/playbooks/${playbookSlug}/aop/projects/search?${searchParams.toString()}`;
                const response = await fetchClient(url);

                if (!response.ok) {
                    throw new Error(`Failed to fetch batch ${batch}`);
                }

                const result = await response.json();
                const batchProjects = result.items || [];
                allProjects.push(...batchProjects);

                // Stop if we got all records
                if (allProjects.length >= recordCount) {
                    break;
                }
            }

            toast.loading('Generating Excel file...', {
                id: toastId,
                description: `Processing ${allProjects.length} projects`,
            });

            // Collect all unique fiscal years from ALL projects
            const allFiscalYears = new Set<number>();
            const projectYearsMap = new Map<string, any[]>();

            allProjects.forEach((project: AopProject) => {
                if (project.years && Array.isArray(project.years)) {
                    const years = project.years as any[];
                    projectYearsMap.set(project.id, years);
                    years.forEach(y => allFiscalYears.add(y.fiscal_year));
                }
            });

            const fiscalYears = Array.from(allFiscalYears).sort();

            // Build dynamic columns for ALL years found
            const baseColumnKeys = [
                'project_no', 'name', 'department', 'type', 'nature', 'priority', 'status',
                'project_cost', 'total_budget', 'total_approved', 'total_available',
                'description', 'wbs_number', 'io_wbs_issued', 'covered_in_mytp'
            ];

            const baseHeaders = [
                'Project No', 'Project Name', 'Department', 'Type', 'Nature', 'Priority', 'Status',
                'Project Cost', 'Total Budget', 'Total Approved', 'Available',
                'Description', 'WBS Number', 'IO/WBS Issued', 'Covered in MYTP'
            ];

            // Add year columns dynamically
            const yearHeaders: string[] = [];
            const yearKeys: string[] = [];
            fiscalYears.forEach(fy => {
                yearHeaders.push(`FY${fy} Planned`, `FY${fy} Approved`, `FY${fy} Actuals`);
                yearKeys.push(`fy${fy}_planned`, `fy${fy}_approved`, `fy${fy}_actuals`);
            });

            const allHeaders = [...baseHeaders, ...yearHeaders];
            const allColumnKeys = [...baseColumnKeys, ...yearKeys];

            // Build data rows
            const dataRows = allProjects.map((row: AopProject) => {
                return allColumnKeys.map(colKey => {
                    // Handle year columns
                    if (colKey.startsWith('fy')) {
                        const match = colKey.match(/^fy(\d+)_(planned|approved|actuals)$/);
                        if (match) {
                            const [, yearStr, field] = match;
                            const fy = parseInt(yearStr);
                            const years = projectYearsMap.get(row.id) || [];
                            const yearInfo = years.find(y => y.fiscal_year === fy);

                            if (!yearInfo) return 0;

                            if (field === 'planned') return yearInfo.planned || 0;
                            if (field === 'approved') return yearInfo.approved || 0;
                            if (field === 'actuals') return yearInfo.actuals_till_date || 0;
                        }
                        return 0;
                    }

                    // Handle boolean columns
                    if (colKey === 'io_wbs_issued' || colKey === 'covered_in_mytp') {
                        return (row as any)[colKey] ? 'Yes' : 'No';
                    }

                    // Handle status
                    if (colKey === 'status') {
                        return row.statusLabel || row.status || '—';
                    }

                    // Handle department
                    if (colKey === 'department') {
                        return row.department_name || row.department || '—';
                    }

                    // Handle numeric fields
                    if (colKey === 'project_cost' || colKey === 'total_budget' ||
                        colKey === 'total_approved' || colKey === 'total_available') {
                        const value = (row as any)[colKey];
                        return value != null ? Number(value) : 0;
                    }

                    // Get raw value
                    let value = (row as any)[colKey];
                    if (value === null || value === undefined) return '—';
                    return value;
                });
            });

            // Create worksheet
            const wsData = [allHeaders, ...dataRows];
            const ws = XLSX.utils.aoa_to_sheet(wsData);

            // Set column widths
            const colWidths = allColumnKeys.map(key => {
                if (key.startsWith('fy') || key.includes('budget') || key.includes('cost')) {
                    return { wch: 15 };
                }
                if (key === 'name' || key === 'description') {
                    return { wch: 40 };
                }
                return { wch: 12 };
            });
            ws['!cols'] = colWidths;

            // Create workbook
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'AOP Projects');

            // Download
            const fileName = `aop-projects-${new Date().toISOString().split('T')[0]}.xlsx`;
            XLSX.writeFile(wb, fileName);

            toast.success('Export successful!', {
                id: toastId,
                description: `Exported ${allProjects.length} projects to Excel`,
            });
        } catch (error) {
            console.error('Export error:', error);
            toast.error('Export failed', {
                id: toastId,
                description: error instanceof Error ? error.message : 'Failed to export projects',
            });
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <PlaybookIQPanelView
            quickActions={quickActions}
            sidebarTabs={[
                { id: 'insights', label: 'Insights', component: <ProjectInsightsSidebar /> },
                { id: 'details', label: 'Details', component: <ProjectDetailsTabWrapper /> },
            ]}
            inputPlaceholder="Ask about AOP projects, budgets, timelines, or get insights..."
            isSidebarOpenByDefault={true}
        >
            {/* Unified Toolbar: Filter Bar + View Toggle + Actions - All on Same Row */}
            <div className="flex items-center gap-3 mb-4">
                {/* Filter Bar - Takes up remaining space */}
                {metadata && (
                    <div className="flex-1 min-w-0">
                        <IQFilterBar
                            searchQuery={searchQuery}
                            onSearchChange={setSearchQuery}
                            filters={filterConfigs}
                            filterValues={filterValues}
                            onFilterChange={handleFilterChange}
                            data={projects}
                            filteredCount={projects.length}
                            totalCount={totalCount}
                        />
                    </div>
                )}
                
                {/* View Toggle - Middle */}
                <div className="flex-shrink-0 flex items-center gap-1 p-0.5 bg-muted/50 rounded-md border border-border/40">
                    <Button
                        variant={viewMode === 'list' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setViewMode('list')}
                        className="text-xs h-8 px-3"
                    >
                        <List className="h-4 w-4 mr-1.5" />
                        List
                    </Button>
                    <Button
                        variant={viewMode === 'spreadsheet' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setViewMode('spreadsheet')}
                        className="text-xs h-8 px-3"
                    >
                        <Table className="h-4 w-4 mr-1.5" />
                        Table
                    </Button>
                </div>
                
                {/* Actions Group - On the right */}
                <div className="flex-shrink-0 flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleExport}
                        disabled={isExporting || totalCount === 0}
                        className="h-8 px-3 text-xs border-border/60 hover:bg-muted/50"
                    >
                        {isExporting ? (
                            <>
                                <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                                Exporting...
                            </>
                        ) : (
                            <>
                                <Download className="h-3.5 w-3.5 mr-1.5" />
                                Export Excel
                            </>
                        )}
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsHistoryOpen(true)}
                        className="h-8 px-3 text-xs border-border/60 hover:bg-muted/50"
                    >
                        <History className="h-3.5 w-3.5 mr-1.5" />
                        History
                    </Button>
                    {canUpload && (
                        <Button
                            variant="default"
                            size="sm"
                            onClick={() => setIsUploadDialogOpen(true)}
                            className="h-8 px-3 text-xs shadow-sm"
                        >
                            <Upload className="h-3.5 w-3.5 mr-1.5" />
                            Upload AOP
                        </Button>
                    )}
                </div>
            </div>

            {/* Conditional Render */}
            {viewMode === 'list' ? (
                <ProjectList
                    project={projects}
                    selectedProject={selectedProject}
                    onSelectProject={handleProjectClick}
                    sortBy={sortBy}
                    sortOrder={sortOrder}
                    onSort={handleSort}
                    totalCount={totalCount}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    pageSize={pageSize}
                    onPageChange={handlePageChange}
                    onPageSizeChange={handlePageSizeChange}
                />
            ) : (
                <ProjectsSpreadsheetView
                    projects={projects}
                    selectedProject={selectedProject}
                    onSelectProject={handleProjectClick}
                    sortBy={sortBy}
                    sortOrder={sortOrder}
                    onSort={handleSort}
                    totalCount={totalCount}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    pageSize={pageSize}
                    onPageChange={handlePageChange}
                    onPageSizeChange={handlePageSizeChange}
                />
            )}

            {/* Upload Dialog */}
            <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Upload Annual Operating Plan</DialogTitle>
                        <DialogDescription>
                            Import your AOP data to create or update projects
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        {/* Fiscal Year Selector */}
                        <div>
                            <label className="text-sm font-medium text-foreground mb-2 block">
                                Fiscal Year
                            </label>
                            <select
                                value={financialYear}
                                onChange={(e) => setFinancialYear(e.target.value)}
                                className="w-full px-3 py-2 text-sm border border-input rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                            >
                                <option value="2024">FY 2024</option>
                                <option value="2025">FY 2025</option>
                                <option value="2026">FY 2026</option>
                            </select>
                        </div>

                        {/* File Drop Zone */}
                        <div>
                            <label className="text-sm font-medium text-foreground mb-2 block">
                                AOP File
                            </label>
                            <div
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                className={`relative border-2 border-dashed rounded-lg transition-all ${
                                    isDragging
                                        ? 'border-primary bg-primary/5'
                                        : selectedFile
                                        ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                                        : 'border-border hover:border-primary/50'
                                }`}
                            >
                                {selectedFile ? (
                                    <div className="p-4 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <FileText className="h-5 w-5 text-green-600" />
                                            <div>
                                                <p className="text-sm font-medium text-foreground">
                                                    {selectedFile.name}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => setSelectedFile(null)}
                                            className="p-1 hover:bg-destructive/10 rounded transition-colors"
                                        >
                                            <X className="h-4 w-4 text-destructive" />
                                        </button>
                                    </div>
                                ) : (
                                    <label className="block p-8 cursor-pointer">
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept=".xlsx,.xls,.csv"
                                            onChange={handleFileSelect}
                                            className="hidden"
                                        />
                                        <div className="flex flex-col items-center gap-2 text-center">
                                            <FileUp className="h-8 w-8 text-muted-foreground" />
                                            <div>
                                                <p className="text-sm font-medium text-foreground">
                                                    Drop file here or click to browse
                                                </p>
                                                <p className="text-xs text-muted-foreground mt-1">
                                                    Excel (.xlsx, .xls) or CSV (max 50MB)
                                                </p>
                                                {/* Currency unit guidance */}
                                                <div className="mt-3 p-2 bg-muted/50 rounded border border-border">
                                                    <p className="text-xs font-medium text-foreground">
                                                        Your account uses <strong>{currencyUnit}</strong> format
                                                    </p>
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        {currencyUnit === 'lakhs' && `Example: Enter 10.5 for ${currencySymbol}10.5 Lakhs (${currencySymbol}1,050,000)`}
                                                        {currencyUnit === 'crores' && `Example: Enter 1.5 for ${currencySymbol}1.5 Crores (${currencySymbol}15,000,000)`}
                                                        {currencyUnit === 'absolute' && `Example: Enter 50000 for ${currencySymbol}50,000`}
                                                        {currencyUnit === 'millions' && `Example: Enter 0.5 for ${currencySymbol}0.5 Million (${currencySymbol}500,000)`}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </label>
                                )}
                            </div>
                        </div>

                        {/* Progress Bar */}
                        {isProcessing && (
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs text-muted-foreground">Uploading...</span>
                                    <span className="text-xs font-medium text-foreground">{uploadProgressValue.toFixed(0)}%</span>
                                </div>
                                <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                                    <div
                                        className="bg-primary h-2 rounded-full transition-all duration-300"
                                        style={{ width: `${uploadProgressValue}%` }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setIsUploadDialogOpen(false)}
                            disabled={isProcessing}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleUpload}
                            disabled={!selectedFile || !financialYear || isProcessing}
                        >
                            <Upload className="h-3.5 w-3.5 mr-1.5" />
                            {isProcessing ? 'Uploading...' : 'Upload AOP'}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* History Side Panel */}
            <Dialog open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
                <DialogContent className="sm:max-w-[600px] max-h-[80vh]">
                    <DialogHeader>
                        <DialogTitle>AOP Upload History</DialogTitle>
                        <DialogDescription>
                            View all previous AOP uploads
                        </DialogDescription>
                    </DialogHeader>

                    <div className="overflow-auto max-h-[60vh]">
                        <AopUploadHistoryList
                            uploads={uploadHistory}
                            selectedUpload={selectedUpload}
                            onSelectUpload={handleUploadClick}
                        />
                    </div>
                </DialogContent>
            </Dialog>
        </PlaybookIQPanelView>
    );
};

// No permission protection on the view itself - READ is public to all authenticated users
// UPLOAD permission is checked for the upload actions within the component
export const AopMergedView = AopMergedViewComponent;
