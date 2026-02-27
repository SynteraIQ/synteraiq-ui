'use client';

import React, { useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Button,
  LinearTable,
  LinearTableColumn,
} from '@synteraiq/design-system';
import { FileSpreadsheet } from 'lucide-react';
import { useFetchAOPProjectDetail, type AOPProjectYear } from '@/src/features/playbooks/capex/aop/api/useFetchAOPProjectDetail';
import { useParams } from 'next/navigation';
import { Badge, getStatusBadgeVariant } from '@synteraiq/design-system';
import { CheckCircle, XCircle } from 'lucide-react';

interface ProjectSpreadsheetViewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string | null;
  projectName?: string;
}

// Extended type to match API response structure
interface ProjectYearResponse {
  fiscal_year: number;
  planned: number;
  actuals_till_date: number;
  estimate?: number;  // Optional field
  likely: number;
  balance: number;
  upload_unit: string;
  available_budget: number;
  allocated: number; // Budget allocated to approved proposals
  reserved: number;
  // Display fields (optional, backend formatted)
  planned_display?: string;
  actuals_till_date_display?: string;
  estimate_display?: string;
  likely_display?: string;
  available_budget_display?: string;
  reserved_display?: string;
  allocated_display?: string;
}

// Flattened project data with year allocations as columns
interface ProjectSpreadsheetRow {
  // Project fields
  project_no: string;
  name: string;
  department_name: string;
  type: string;
  nature: string;
  priority: string;
  status: string;
  category: string;
  description: string;
  location: string;
  wbs_number: string;
  io_wbs_issued: boolean;
  covered_in_mytp: boolean;
  // Year allocations as columns (dynamically added)
  [key: string]: any;
}

export function ProjectSpreadsheetView({
  open,
  onOpenChange,
  projectId,
  projectName,
}: ProjectSpreadsheetViewProps) {
  const params = useParams();
  const playbookSlug = (params?.playbookSlug as string) || 'capex';
  const workspaceSlug = params?.workspaceSlug as string | undefined;

  // Fetch project details with years
  const { data: projectDetail, isLoading } = useFetchAOPProjectDetail({
    projectId: projectId || '',
    playbookSlug,
    workspaceSlug,
    includeBudgetSummary: false,
    includeLinkedProposals: false,
    enabled: open && !!projectId,
  });

  // Build columns: project fields + dynamic year allocation columns
  const { columns, rowData } = useMemo(() => {
    if (!projectDetail) {
      return { columns: [], rowData: null };
    }

    // Map AopProjectYear to ProjectYearResponse format
    const years: ProjectYearResponse[] = (projectDetail.years || []).map((year: any) => ({
      ...year,
      allocated: year.allocated || year.allocated_amount || 0,
      reserved: year.reserved || year.reserved_amount || 0,
    })) as ProjectYearResponse[];
    
    // Get unique fiscal years and sort them
    const fiscalYears = [...new Set(years.map(y => y.fiscal_year))].sort();
    
    // Build base project columns (matching Excel order)
    const baseColumns: LinearTableColumn<ProjectSpreadsheetRow>[] = [
      {
        key: 'project_no',
        label: 'Project No',
        className: 'w-32',
        render: (row: ProjectSpreadsheetRow) => (
          <div className="text-sm font-medium text-foreground py-1">{row.project_no || '—'}</div>
        ),
      },
      {
        key: 'name',
        label: 'Project Name',
        className: 'w-48',
        render: (row: ProjectSpreadsheetRow) => (
          <div className="text-sm text-foreground py-1">{row.name || '—'}</div>
        ),
      },
      {
        key: 'department',
        label: 'Department',
        className: 'w-32',
        render: (row: ProjectSpreadsheetRow) => (
          <div className="text-sm text-foreground py-1">{row.department_name || '—'}</div>
        ),
      },
      {
        key: 'budget_type',
        label: 'Budget type',
        className: 'w-28',
        render: (row: ProjectSpreadsheetRow) => {
          const bt = (row.budget_type || 'budgeted').toString().toLowerCase();
          return (
            <div className="py-1">
              <Badge variant={bt === 'unbudgeted' ? 'outline' : 'secondary'} className="text-xs font-normal">
                {bt === 'unbudgeted' ? 'Unbudgeted' : 'Budgeted'}
              </Badge>
            </div>
          );
        },
      },
      {
        key: 'type',
        label: 'Type',
        className: 'w-24',
        render: (row: ProjectSpreadsheetRow) => (
          <div className="text-sm text-foreground py-1">{row.type || '—'}</div>
        ),
      },
      {
        key: 'nature',
        label: 'Nature',
        className: 'w-24',
        render: (row: ProjectSpreadsheetRow) => (
          <div className="text-sm text-foreground py-1">{row.nature || '—'}</div>
        ),
      },
      {
        key: 'priority',
        label: 'Priority',
        className: 'w-24',
        render: (row: ProjectSpreadsheetRow) => (
          <div className="py-1">
            <Badge variant="outline" className="text-xs">
              {row.priority || 'Medium'}
            </Badge>
          </div>
        ),
      },
      {
        key: 'status',
        label: 'Status',
        className: 'w-28',
        render: (row: ProjectSpreadsheetRow) => {
          const semantic = (projectDetail as any).statusSemantic || 'neutral';
          return (
            <div className="py-1">
              <Badge variant={getStatusBadgeVariant(semantic)} className="text-xs">
                {row.status || '—'}
              </Badge>
            </div>
          );
        },
      },
      {
        key: 'category',
        label: 'Category',
        className: 'w-32',
        render: (row: ProjectSpreadsheetRow) => (
          <div className="text-sm text-foreground py-1">{row.category || '—'}</div>
        ),
      },
      {
        key: 'description',
        label: 'Description',
        className: 'w-64',
        render: (row: ProjectSpreadsheetRow) => (
          <div className="text-sm text-muted-foreground py-1" title={row.description || ''}>
            <div className="line-clamp-2">{row.description || '—'}</div>
          </div>
        ),
      },
      {
        key: 'location',
        label: 'Location',
        className: 'w-32',
        render: (row: ProjectSpreadsheetRow) => (
          <div className="text-sm text-foreground py-1">{row.location || '—'}</div>
        ),
      },
      {
        key: 'wbs_number',
        label: 'WBS Number',
        className: 'w-32',
        render: (row: ProjectSpreadsheetRow) => (
          <div className="text-sm text-foreground py-1">{row.wbs_number || '—'}</div>
        ),
      },
      {
        key: 'io_wbs_issued',
        label: 'IO/WBS Issued',
        className: 'w-28',
        render: (row: ProjectSpreadsheetRow) => (
          <div className="py-1">
            <div className="flex items-center gap-1.5">
              {row.io_wbs_issued ? (
                <>
                  <CheckCircle className="h-3 w-3 text-green-600" />
                  <span className="text-xs text-foreground">Yes</span>
                </>
              ) : (
                <>
                  <XCircle className="h-3 w-3 text-gray-400" />
                  <span className="text-xs text-muted-foreground">No</span>
                </>
              )}
            </div>
          </div>
        ),
      },
      {
        key: 'covered_in_mytp',
        label: 'Covered in MYTP',
        className: 'w-32',
        render: (row: ProjectSpreadsheetRow) => (
          <div className="py-1">
            <div className="flex items-center gap-1.5">
              {row.covered_in_mytp ? (
                <>
                  <CheckCircle className="h-3 w-3 text-green-600" />
                  <span className="text-xs text-foreground">Yes</span>
                </>
              ) : (
                <>
                  <XCircle className="h-3 w-3 text-gray-400" />
                  <span className="text-xs text-muted-foreground">No</span>
                </>
              )}
            </div>
          </div>
        ),
      },
    ];

    // Add dynamic year allocation columns
    const yearColumns: LinearTableColumn<ProjectSpreadsheetRow>[] = [];
    const yearRowData: Record<string, any> = {};

    fiscalYears.forEach((fy) => {
      const yearInfo = years.find(y => y.fiscal_year === fy);
      if (!yearInfo) return;

      // Planned
      yearColumns.push({
        key: `fy${fy}_planned`,
        label: `FY${fy} Planned`,
        className: 'w-32 text-right',
        render: (row: ProjectSpreadsheetRow) => (
          <div className="text-sm text-foreground py-1 text-right">
            {yearInfo.planned_display || `₹${Number(yearInfo.planned || 0).toLocaleString('en-IN')}`}
          </div>
        ),
      });

      // Approved
      yearColumns.push({
        key: `fy${fy}_allocated`,
        label: `FY${fy} Allocated`,
        className: 'w-32 text-right',
        render: (row: ProjectSpreadsheetRow) => (
          <div className="text-sm font-medium text-orange-600 py-1 text-right">
            {yearInfo.allocated_display || `₹${Number(yearInfo.allocated || 0).toLocaleString('en-IN')}`}
          </div>
        ),
      });

      // Actuals
      yearColumns.push({
        key: `fy${fy}_actuals`,
        label: `FY${fy} Actuals`,
        className: 'w-32 text-right',
        render: (row: ProjectSpreadsheetRow) => (
          <div className="text-sm text-foreground py-1 text-right">
            {yearInfo.actuals_till_date_display || `₹${Number(yearInfo.actuals_till_date || 0).toLocaleString('en-IN')}`}
          </div>
        ),
      });

      // Store year data for row
      yearRowData[`fy${fy}_planned`] = yearInfo.planned_display || `₹${Number(yearInfo.planned || 0).toLocaleString('en-IN')}`;
      yearRowData[`fy${fy}_allocated`] = yearInfo.allocated_display || `₹${Number(yearInfo.allocated || 0).toLocaleString('en-IN')}`;
      yearRowData[`fy${fy}_actuals`] = yearInfo.actuals_till_date_display || `₹${Number(yearInfo.actuals_till_date || 0).toLocaleString('en-IN')}`;
    });

    // Add separator column between base and year columns if we have year columns
    const separatorColumn: LinearTableColumn<ProjectSpreadsheetRow> | null = yearColumns.length > 0 ? {
      key: '_separator',
      label: '',
      className: 'w-1 bg-border/60',
      render: () => <div className="w-full h-full bg-border/60" />,
    } : null;

    // Combine all columns with separator
    const allColumns = separatorColumn 
      ? [...baseColumns, separatorColumn, ...yearColumns]
      : [...baseColumns, ...yearColumns];

    // Build row data
    const row: ProjectSpreadsheetRow = {
      project_no: projectDetail.project_no || '',
      name: projectDetail.name || '',
      department_name: projectDetail.department_name || '',
      budget_type: projectDetail.budget_type || 'budgeted',
      type: projectDetail.type || '',
      nature: projectDetail.nature || '',
      priority: projectDetail.priority || 'Medium',
      status: projectDetail.status || '',
      category: projectDetail.category || '',
      description: projectDetail.description || '',
      location: projectDetail.location || '',
      wbs_number: projectDetail.wbs_number || '',
      io_wbs_issued: projectDetail.io_wbs_issued || false,
      covered_in_mytp: projectDetail.covered_in_mytp || false,
      ...yearRowData,
    };

    return { columns: allColumns, rowData: row };
  }, [projectDetail]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[95vw] max-w-[95vw] max-h-[90vh] flex flex-col">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4" />
            Project Details - Excel View
          </DialogTitle>
          <DialogDescription>
            {projectName ? `Complete project information for: ${projectName}` : 'Complete project information with year allocations'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden pt-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-sm text-muted-foreground">Loading project details...</div>
            </div>
          ) : !rowData ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-sm text-muted-foreground">No project data available</div>
            </div>
          ) : (
            <div className="overflow-x-auto overflow-y-auto max-h-[75vh] border border-border/40 rounded-lg bg-background" style={{ scrollbarWidth: 'thin' }}>
              {/* Excel-like table with grid lines */}
              <div className="inline-block min-w-full">
                <table className="w-full border-collapse min-w-max">
                  <thead className="sticky top-0 z-10 bg-muted/60 border-b-2 border-border shadow-sm">
                    <tr>
                      {columns.map((column, idx) => {
                        const isSeparator = column.key === '_separator';
                        const isFirstColumn = idx === 0;
                        const isLastColumn = idx === columns.length - 1;
                        const isYearColumn = column.key.startsWith('fy');
                        
                        return (
                          <th
                            key={column.key}
                            className={`
                              ${isSeparator ? 'bg-border/60 p-0' : 'border-r border-border/60 bg-muted/60'}
                              ${!isSeparator ? 'px-3 py-2.5 text-left text-xs font-semibold text-foreground' : ''}
                              ${column.className || ''}
                              ${isFirstColumn ? 'border-l-0' : ''}
                              ${isLastColumn ? 'border-r-0' : ''}
                              ${isYearColumn ? 'bg-muted/40' : ''}
                            `}
                            style={{ 
                              minWidth: isSeparator ? '1px' : (column.className?.includes('w-') ? undefined : '120px'),
                              whiteSpace: isSeparator ? 'nowrap' : 'nowrap',
                              position: 'sticky',
                              top: 0,
                              zIndex: 10
                            }}
                          >
                            {!isSeparator && (
                              <div className="flex items-center gap-1.5">
                                <span className={isYearColumn ? 'text-orange-600/80' : ''}>{column.label}</span>
                              </div>
                            )}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-background hover:bg-muted/10 transition-colors border-b border-border/40">
                      {columns.map((column, idx) => {
                        const isSeparator = column.key === '_separator';
                        const isFirstColumn = idx === 0;
                        const isLastColumn = idx === columns.length - 1;
                        const isYearColumn = column.key.startsWith('fy');
                        
                        return (
                          <td
                            key={column.key}
                            className={`
                              ${isSeparator ? 'bg-border/60 p-0' : 'border-r border-border/40'}
                              ${!isSeparator ? 'px-3 py-2.5' : ''}
                              ${column.className || ''}
                              ${isFirstColumn ? 'border-l-0' : ''}
                              ${isLastColumn ? 'border-r-0' : ''}
                              ${isYearColumn ? 'bg-muted/5' : ''}
                            `}
                          >
                            {column.render(rowData)}
                          </td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="pt-4 border-t">
          <Button variant="outline" className="h-9 text-sm" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

