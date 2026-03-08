'use client';

import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import {
  MetricCard,
  getPlaybookColors,
  Button,
  Select,
  LinearTable,
  type LinearTableColumn,
  SearchBar,
} from '@synteraiq/design-system';
import { useParams } from 'next/navigation';
import { useBudgetIQ } from '@/src/features/playbooks/capex/providers/BudgetIQContext';
import { BudgetSpreadsheetView } from '@/src/features/platform/budget/ui/BudgetSpreadsheetView';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { List, Table, Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { MergedBudgetData } from '@/src/features/playbooks/capex/providers/BudgetIQContext';

type ViewMode = 'list' | 'spreadsheet';

export function BudgetAllocationsView() {
  const colors = getPlaybookColors('capex');

  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [isExporting, setIsExporting] = useState(false);

  const params = useParams();
  const playbookSlug = (params?.playbookSlug as string) || 'capex';

  const {
    budgetData,
    selectedBudget,
    isLoading,
    searchQuery,
    departmentFilter,
    totalCount,
    currentPage,
    totalPages,
    pageSize,
    sortBy,
    sortOrder,
    selectedFiscalYear,
    summary,
    summaryByFiscalYear,
    fiscalYears,
    setSearchQuery,
    setSelectedFiscalYear,
    handleBudgetClick,
    handlePageChange,
    handlePageSizeChange,
    handleSort,
  } = useBudgetIQ();

  // Use selected fiscal year for displaying budget values
  // Default to first available fiscal year if none selected
  const currentYear = selectedFiscalYear || fiscalYears[0];

  // FY-specific summary from backend (with fallback)
  const fySummary = summaryByFiscalYear[currentYear] || {
    total_budget: 0,
    total_allocated: 0,
    total_reserved: 0,
    total_available: 0,
    total_budget_display: '₹0',
    total_allocated_display: '₹0',
    total_reserved_display: '₹0',
    total_available_display: '₹0',
  };

  // Excel export handler - fetches complete dataset (all pages) before export
  const handleExport = async () => {
    if (isExporting) return;
    if (totalCount === 0) {
      toast.error('No data to export');
      return;
    }

    setIsExporting(true);
    const toastId = toast.loading('Preparing export...', {
      description: `Fetching ${totalCount.toLocaleString()} records...`,
    });

    try {
      // Fetch all data for export - paginate through pages (API max page_size is 1000)
      const PAGE_SIZE = 1000;
      const allocations: any[] = [];
      let page = 1;
      let hasMore = true;

      while (hasMore) {
        const queryParams = new URLSearchParams();
        queryParams.set('page', String(page));
        queryParams.set('page_size', String(PAGE_SIZE));
        queryParams.set('sort_by', sortBy);
        queryParams.set('sort_order', sortOrder);
        if (searchQuery) queryParams.set('search', searchQuery);
        if (departmentFilter !== 'all') queryParams.set('department_id', departmentFilter);

        const response = await fetchClient(
          `/playbooks/${playbookSlug}/budget/allocations?${queryParams.toString()}`,
          { authRequired: true }
        );
        if (!response.ok) {
          throw new Error('Failed to fetch budget data for export');
        }

        const apiResponse = await response.json();
        const pageAllocations = Array.isArray(apiResponse.data)
          ? apiResponse.data
          : apiResponse.data?.allocations || [];
        allocations.push(...pageAllocations);

        const totalPages = apiResponse.meta?.pagination?.total_pages ?? 1;
        hasMore = page < totalPages && pageAllocations.length === PAGE_SIZE;
        page += 1;
      }

      const dataToExport: MergedBudgetData[] = allocations.map((allocation: any) => {
        const isProject = !!allocation.project_no;
        return {
          id: allocation.id,
          type: isProject ? 'project' : 'department',
          project_no: allocation.project_no,
          project_name: allocation.project_name,
          department_id: allocation.department_id,
          department_name: allocation.department_name,
          total_budget: allocation.total_budget || 0,
          total_allocated: allocation.total_allocated || 0,
          total_reserved: allocation.total_reserved || 0,
          total_available: allocation.total_available || 0,
          total_budget_display: allocation.total_budget_display || '₹0',
          total_allocated_display: allocation.total_allocated_display || '₹0',
          total_reserved_display: allocation.total_reserved_display || '₹0',
          total_available_display: allocation.total_available_display || '₹0',
          years: allocation.years || {},
        } as MergedBudgetData;
      });

      if (dataToExport.length === 0) {
        toast.error('No data to export', { id: toastId });
        return;
      }

      // Build base columns
      const baseHeaders = ['Project No', 'Project Name', 'Department', 'Type'];
      const baseKeys = ['project_no', 'project_name', 'department', 'type'];

      // Add year columns dynamically
      const yearHeaders: string[] = [];
      const yearKeys: string[] = [];
      fiscalYears.forEach((fy) => {
        yearHeaders.push(
          `FY${fy} Budget`,
          `FY${fy} Allocated`,
          `FY${fy} Reserved`,
          `FY${fy} Available`
        );
        yearKeys.push(
          `fy${fy}_budget`,
          `fy${fy}_allocated`,
          `fy${fy}_reserved`,
          `fy${fy}_available`
        );
      });

      const allHeaders = [...baseHeaders, ...yearHeaders];
      const allColumnKeys = [...baseKeys, ...yearKeys];

      // Build data rows
      const dataRows = dataToExport.map((row) => {
        return allColumnKeys.map((colKey) => {
          // Handle year columns
          if (colKey.startsWith('fy')) {
            const match = colKey.match(/^fy(\d+)_(budget|allocated|reserved|available)$/);
            if (match) {
              const [, yearStr, field] = match;
              const fy = parseInt(yearStr);
              const yearData = row.years[fy];

              if (!yearData) return 0;

              if (field === 'budget') return yearData.budget;
              if (field === 'allocated') return yearData.allocated;
              if (field === 'reserved') return yearData.reserved;
              if (field === 'available') return yearData.available;
            }
            return 0;
          }

          // Handle base columns
          if (colKey === 'project_no') return row.project_no || '—';
          if (colKey === 'project_name') return row.project_name || '—';
          if (colKey === 'department') return row.department_name;
          if (colKey === 'type') return row.type === 'project' ? 'Project' : 'Department';

          return '—';
        });
      });

      // Create worksheet
      const wsData = [allHeaders, ...dataRows];
      const ws = XLSX.utils.aoa_to_sheet(wsData);

      // Set column widths
      const colWidths = allColumnKeys.map((key) => {
        if (key.startsWith('fy')) return { wch: 15 };
        if (key === 'project_name') return { wch: 40 };
        return { wch: 12 };
      });
      ws['!cols'] = colWidths;

      // Create workbook
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Budget Allocations');

      // Download
      const fileName = `budget-allocations-${new Date().toISOString().split('T')[0]}.xlsx`;
      XLSX.writeFile(wb, fileName);

      toast.success('Export successful!', {
        id: toastId,
        description: `Exported ${dataToExport.length} records to Excel`,
      });
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Export failed', {
        id: toastId,
        description: error instanceof Error ? error.message : 'Failed to export budget data',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const getUtilizationColor = (rate: number) => {
    if (rate <= 100) return 'text-green-600'; // Good: within budget
    return 'text-red-600'; // Bad: over budget
  };

  const getProgressBarColor = (rate: number) => {
    if (rate <= 100) return '#10b981'; // green
    return '#ef4444'; // red
  };

  return (
    <div className="space-y-3">
      {/* Summary Cards - Two Rows: All Years + Highlighted FY */}
      <div className="space-y-2">
        {/* Row 1: All Years Aggregated */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-muted-foreground">Total Budget</span>
              <span className="text-xs px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700">
                All Years
              </span>
            </div>
            <div className="text-lg font-semibold text-blue-600">
              {summary.total_budget_display || '₹0'}
            </div>
          </div>

          <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-muted-foreground">Allocated</span>
            </div>
            <div className="text-lg font-semibold text-green-600 mb-1">
              {summary.total_allocated_display || '₹0'}
            </div>
            <div className="h-1.5 bg-blue-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-600 rounded-full"
                style={{
                  width: `${summary.total_budget > 0 ? (summary.total_allocated / summary.total_budget) * 100 : 0}%`
                }}
              />
            </div>
          </div>

          <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-muted-foreground">Reserved</span>
            </div>
            <div className="text-lg font-semibold text-amber-600 mb-1">
              {summary.total_reserved_display || '₹0'}
            </div>
            <div className="h-1.5 bg-blue-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-600 rounded-full"
                style={{
                  width: `${summary.total_budget > 0 ? (summary.total_reserved / summary.total_budget) * 100 : 0}%`
                }}
              />
            </div>
          </div>

          <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-muted-foreground">Available</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-lg font-semibold">{summary.total_available_display || '₹0'}</span>
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${summary.total_available > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {summary.total_budget > 0 ? `${((summary.total_available / summary.total_budget) * 100).toFixed(0)}%` : '0%'}
              </span>
            </div>
          </div>
        </div>

        {/* Row 2: Highlighted Fiscal Year */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-muted-foreground">FY Budget</span>
              <span className="text-xs px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700">
                FY {currentYear}
              </span>
            </div>
            <div className="text-lg font-semibold text-amber-600">
              {fySummary.total_budget_display}
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-muted-foreground">Allocated</span>
            </div>
            <div className="text-lg font-semibold text-green-600 mb-1">
              {fySummary.total_allocated_display}
            </div>
            <div className="h-1.5 bg-amber-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-600 rounded-full"
                style={{
                  width: `${fySummary.total_budget > 0 ? (fySummary.total_allocated / fySummary.total_budget) * 100 : 0}%`
                }}
              />
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-muted-foreground">Reserved</span>
            </div>
            <div className="text-lg font-semibold text-amber-600 mb-1">
              {fySummary.total_reserved_display}
            </div>
            <div className="h-1.5 bg-amber-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-600 rounded-full"
                style={{
                  width: `${fySummary.total_budget > 0 ? (fySummary.total_reserved / fySummary.total_budget) * 100 : 0}%`
                }}
              />
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-muted-foreground">Available</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-lg font-semibold">{fySummary.total_available_display}</span>
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${fySummary.total_available > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {fySummary.total_budget > 0 ? `${((fySummary.total_available / fySummary.total_budget) * 100).toFixed(0)}%` : '0%'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Unified Toolbar: Search + Fiscal Year + Department Filter + View Toggle + Export */}
      <div className="flex items-center gap-3 mb-4">
        {/* Search Bar - takes remaining space */}
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by Project No, Name, or Department..."
        />

        {/* Fiscal Year Highlight Selector - Changes which FY columns are shown */}
        <Select
          value={selectedFiscalYear?.toString() || fiscalYears[0]?.toString() || ''}
          onValueChange={(value) => setSelectedFiscalYear(parseInt(value))}
          options={fiscalYears.map((year) => ({ value: year.toString(), label: `Highlight: FY ${year}` }))}
          className="h-9 w-40 text-xs"
        />

        {/* View Toggle */}
        <div className="flex items-center gap-1 p-0.5 bg-muted/50 rounded-md border border-border/40">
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
            Spreadsheet
          </Button>
        </div>

        {/* Export Button */}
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
              Export
            </>
          )}
        </Button>
      </div>

      {/* Conditional Render: List or Spreadsheet View */}
      {viewMode === 'list' ? (
        <LinearTable
          data={budgetData}
          columns={[
          {
            key: 'project_no',
            label: 'Project No',
            sortable: true,
            sortKey: 'project_no',
            render: (budget) => (
              <div className="text-sm font-medium text-foreground">
                {budget.project_no || '—'}
              </div>
            ),
          },
          {
            key: 'project_name',
            label: 'Project Name',
            sortable: true,
            sortKey: 'project_name',
            render: (budget) => {
              const name = budget.project_name || '—';
              const truncated = name.length > 15 ? `${name.substring(0, 15)}...` : name;
              return (
                <div className="text-sm text-foreground" title={name}>
                  {truncated}
                </div>
              );
            },
          },
          {
            key: 'department_name',
            label: 'Department',
            sortable: true,
            sortKey: 'department_name',
            render: (budget) => (
              <div className="text-sm text-foreground">{budget.department_name}</div>
            ),
          },
          // === Total columns (aggregated across ALL fiscal years) ===
          {
            key: 'total_budget',
            label: 'Total Budget',
            sortable: true,
            sortKey: 'total_budget',
            align: 'right',
            render: (budget) => (
              <div className="font-semibold text-right text-blue-600">
                {budget.total_budget_display || '₹0'}
              </div>
            ),
          },
          {
            key: 'total_allocated',
            label: 'Total Allocated',
            sortable: true,
            sortKey: 'total_allocated',
            align: 'right',
            render: (budget) => (
              <div className="text-green-600 font-medium text-right">
                {budget.total_allocated_display || '₹0'}
              </div>
            ),
          },
          {
            key: 'total_available',
            label: 'Total Available',
            sortable: true,
            sortKey: 'total_available',
            align: 'right',
            render: (budget) => (
              <div className="font-medium text-right">
                {budget.total_available_display || '₹0'}
              </div>
            ),
          },
          // === FY-specific columns (highlighted fiscal year) ===
          {
            key: 'fy_budget',
            label: `FY${currentYear} Budget`,
            sortable: true,
            sortKey: 'budget',
            align: 'right',
            render: (budget) => {
              const yearData = budget.years[currentYear];
              return (
                <div className="font-medium text-right text-amber-600">
                  {yearData?.budget_display || '₹0'}
                </div>
              );
            },
          },
          {
            key: 'fy_allocated',
            label: `FY${currentYear} Allocated`,
            sortable: true,
            sortKey: 'allocated',
            align: 'right',
            render: (budget) => {
              const yearData = budget.years[currentYear];
              return (
                <div className="text-green-600 font-medium text-right">
                  {yearData?.allocated_display || '₹0'}
                </div>
              );
            },
          },
          {
            key: 'fy_available',
            label: `FY${currentYear} Available`,
            sortable: true,
            sortKey: 'available',
            align: 'right',
            render: (budget) => {
              const yearData = budget.years[currentYear];
              return (
                <div className="font-medium text-right">
                  {yearData?.available_display || '₹0'}
                </div>
              );
            },
          },
          {
            key: 'utilization',
            label: 'Utilization',
            render: (budget) => {
              // Utilization based on total (all years)
              const total = budget.total_budget || 0;
              const allocated = budget.total_allocated || 0;
              const reserved = budget.total_reserved || 0;
              const utilizationRate = total > 0
                ? ((allocated + reserved) / total) * 100
                : 0;

              return (
                <div className="flex items-center gap-2 min-w-[120px]">
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(utilizationRate, 100)}%`,
                        backgroundColor: getProgressBarColor(utilizationRate),
                      }}
                    />
                  </div>
                  <span className={`text-xs font-medium ${getUtilizationColor(utilizationRate)} whitespace-nowrap`}>
                    {utilizationRate.toFixed(0)}%
                  </span>
                </div>
              );
            },
          },
        ]}
        itemName="budget"
        getItemId={(budget) => budget.id}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
        onRowClick={handleBudgetClick}
        selectedItem={selectedBudget}
        // Built-in pagination
        pagination={{
          currentPage,
          totalPages,
          pageSize,
          totalCount,
          onPageChange: handlePageChange,
          onPageSizeChange: handlePageSizeChange,
        }}
      />
      ) : (
        <BudgetSpreadsheetView
          budgetData={budgetData}
          selectedBudget={selectedBudget}
          onSelectBudget={handleBudgetClick}
          fiscalYears={fiscalYears}
          selectedFiscalYear={selectedFiscalYear}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
        />
      )}
    </div>
  );
}
