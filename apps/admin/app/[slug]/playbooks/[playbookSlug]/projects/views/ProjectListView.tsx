'use client';

import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { ProjectList } from '@/src/features/capex/projects/ui/ProjectList';
import { ProjectsSpreadsheetView } from '@/src/features/capex/projects/ui/ProjectsSpreadsheetView';
import { useProjectIQ } from '@/src/capex/providers/ProjectIQContext';
import { ProjectDetailsTabWrapper } from '../sidebars/ProjectDetailsTabWrapper';
import { ProjectInsightsSidebar } from '../sidebars/ProjectInsightsSidebar';
import { useFilteredQuickActions } from '@/src/shared/hooks/use-filtered-quick-actions';
import { Button, IQFilterBar, useMetadataFilters } from '@synteraiq/design-system';
import { List, Table, Download, Loader2 } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useFetchAOPProjectMetadata } from '@/src/features/capex/projects/api/useFetchAOPProjectMetadata';
import { useFetchDepartments } from '@/src/features/shared/departments/api/useFetchDepartments';
import { fetchClient } from '@/src/shared/utils/api-client';
import type { AopProject } from '@/src/features/capex/projects/model/types';
import { toast } from 'sonner';
// Removed: exportWithPermissions, PERMISSIONS - READ is public to all authenticated users

type ViewMode = 'list' | 'spreadsheet';

export const ProjectListViewComponent = () => {
    const params = useParams();
    const playbookSlug = params?.playbookSlug as string;
    const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;

    const [viewMode, setViewMode] = useState<ViewMode>('list');
    const [isExporting, setIsExporting] = useState(false);

    const {
        projects,
        selectedProject,
        handleProjectClick,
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
    const { data: metadata } = useFetchAOPProjectMetadata({
        playbookSlug,
        workspaceSlug,
    });

    // Generate filter configs from metadata (exclude statuses and types per UI requirements)
    const allFilterConfigs = useMetadataFilters(metadata);
    const filterConfigs = allFilterConfigs.filter(f => f.key !== 'statuses' && f.key !== 'types');

    // Get rich quick actions for Project IQ filtered by permissions
    const quickActions = useFilteredQuickActions('project');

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
            XLSX.utils.book_append_sheet(wb, ws, 'Projects');

            // Download
            const fileName = `projects-${new Date().toISOString().split('T')[0]}.xlsx`;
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
            inputPlaceholder="Ask about projects, budgets, timelines, or get insights..."
            quickActions={quickActions} isSidebarOpenByDefault={true}
            sidebarTabs={[
                { id: 'insights', label: 'Insights', component: <ProjectInsightsSidebar /> },
                { id: 'details', label: 'Details', component: <ProjectDetailsTabWrapper /> },
            ]}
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

                {/* Export Button - On the right */}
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
        </PlaybookIQPanelView>
    );
}

// No permission protection on the view itself - READ is public to all authenticated users
// CREATE/UPDATE/DELETE permissions are checked for action buttons within the component
export const ProjectListView = ProjectListViewComponent;
