'use client';

import React, { useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import {
  MetricCard,
  getPlaybookColors,
  Button,
  Select,
  LinearTable,
  type LinearTableColumn,
  Input,
  Pagination,
} from '@synteraiq/design-system';
import { useBudgetIQ } from '@/src/capex/providers/BudgetIQContext';
import { BudgetSpreadsheetView } from '@/src/features/shared/budget/ui/BudgetSpreadsheetView';
import { Search, X, List, Table, Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

type ViewMode = 'list' | 'spreadsheet';

export function BudgetAllocationsView() {
  const colors = getPlaybookColors('capex');

  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [isExporting, setIsExporting] = useState(false);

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
    fiscalYears,
    setSearchQuery,
    setDepartmentFilter,
    setSelectedFiscalYear,
    handleBudgetClick,
    handlePageChange,
    handlePageSizeChange,
    handleSort,
  } = useBudgetIQ();

  // Get unique departments for filter
  const departments = useMemo(() => {
    const deptSet = new Set(budgetData.map((b) => b.department_name));
    return Array.from(deptSet).sort();
  }, [budgetData]);

  // Use selected fiscal year for displaying budget values
  const currentYear = selectedFiscalYear;

  // Excel export handler
  const handleExport = async () => {
    if (isExporting) return;

    setIsExporting(true);
    const toastId = toast.loading('Preparing export...');

    try {
      if (budgetData.length === 0) {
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
      const dataRows = budgetData.map((row) => {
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
        description: `Exported ${budgetData.length} records to Excel`,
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

  // Helper to remove currency symbols from display strings
  const removeCurrencySymbol = (displayValue: string) => {
    return displayValue.replace(/[₹$£€¥]/g, '').trim();
  };

  return (
    <div className="space-y-3">
      {/* Summary Cards - Compact */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-muted-foreground">Total Budget</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-lg font-semibold">{removeCurrencySymbol(summary.total_budget_display || '0')}</span>
            <span className="text-xs px-1.5 py-0.5 rounded-full bg-accent text-accent-foreground">
              FY {currentYear}
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-muted-foreground">Allocated</span>
          </div>
          <div className="text-lg font-semibold text-green-600 mb-1">
            {removeCurrencySymbol(summary.total_allocated_display || '0')}
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-green-600 rounded-full"
              style={{
                width: `${summary.total_budget > 0 ? (summary.total_allocated / summary.total_budget) * 100 : 0}%`
              }}
            />
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-muted-foreground">Reserved</span>
          </div>
          <div className="text-lg font-semibold text-amber-600 mb-1">
            {removeCurrencySymbol(summary.total_reserved_display || '0')}
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-600 rounded-full"
              style={{
                width: `${summary.total_budget > 0 ? (summary.total_reserved / summary.total_budget) * 100 : 0}%`
              }}
            />
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-muted-foreground">Available</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-lg font-semibold">{removeCurrencySymbol(summary.total_available_display || '0')}</span>
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${summary.total_available > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {summary.total_budget > 0 ? `${((summary.total_available / summary.total_budget) * 100).toFixed(0)}%` : '0%'}
            </span>
          </div>
        </div>
      </div>

      {/* Unified Toolbar: Search + Fiscal Year + Department Filter + View Toggle + Export */}
      <div className="flex items-center gap-3 mb-4">
        {/* Search Bar - takes remaining space */}
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by Project No, Name, or Department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-9"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Fiscal Year Selector */}
        <Select
          value={selectedFiscalYear.toString()}
          onValueChange={(value) => setSelectedFiscalYear(parseInt(value))}
          options={fiscalYears.map((year) => ({ value: year.toString(), label: `FY ${year}` }))}
          className="h-9 w-32 text-xs"
        />

        {/* Department Filter */}
        <Select
          value={departmentFilter}
          onValueChange={setDepartmentFilter}
          options={[
            { value: 'all', label: 'All Departments' },
            ...departments.map((dept) => ({ value: dept, label: dept })),
          ]}
          className="h-9 w-48 text-xs"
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
            render: (budget) => (
              <div className="text-sm text-foreground">
                {budget.project_name || '—'}
              </div>
            ),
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
          {
            key: 'total',
            label: 'Total Budget',
            sortable: true,
            sortKey: 'total',
            align: 'right',
            render: (budget) => {
              const yearData = budget.years[currentYear];
              return (
                <div className="font-semibold text-right">
                  {yearData?.budget_display || '₹0'}
                </div>
              );
            },
          },
          {
            key: 'allocated',
            label: 'Allocated',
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
            key: 'reserved',
            label: 'Reserved',
            sortable: true,
            sortKey: 'reserved',
            align: 'right',
            render: (budget) => {
              const yearData = budget.years[currentYear];
              return (
                <div className="text-amber-600 font-medium text-right">
                  {yearData?.reserved_display || '₹0'}
                </div>
              );
            },
          },
          {
            key: 'available',
            label: 'Available',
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
              const yearData = budget.years[currentYear];
              const total = yearData?.budget || 0;
              const allocated = yearData?.allocated || 0;
              const reserved = yearData?.reserved || 0;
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

      {/* Pagination Footer */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        totalCount={totalCount}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
      />
    </div>
  );
}
