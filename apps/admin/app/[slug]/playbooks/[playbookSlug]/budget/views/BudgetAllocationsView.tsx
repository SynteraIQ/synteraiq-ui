'use client';

import React, { useState, useMemo } from 'react';
import {
  MetricCard,
  Select,
  getPlaybookColors,
  Button,
} from '@synteraiq/design-system';
import { useFetchBudgetAllocations } from '@/src/features/shared/budget/api/use-fetch-budget-allocations';
import { AlertCircle, DollarSign, ChevronLeft, ChevronRight } from 'lucide-react';
import type { BudgetAllocation } from '@/src/features/shared/budget/model/budget-types';

export function BudgetAllocationsView() {
  const colors = getPlaybookColors('capex');

  // Get current fiscal year (default to current year)
  const currentYear = new Date().getFullYear();
  const [fiscalYear, setFiscalYear] = useState<string>(currentYear.toString());
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);

  // Fetch budget allocations
  const { data: allocationsData, isLoading } = useFetchBudgetAllocations({
    fiscal_year: fiscalYear,
    department_id: selectedDepartment !== 'all' ? selectedDepartment : undefined,
    budget_type: selectedType !== 'all' ? (selectedType as 'capex' | 'opex') : undefined,
    page: currentPage,
    page_size: pageSize,
  });

  // Get unique departments for filter
  const departments = useMemo(() => {
    if (!allocationsData?.allocations) return [];
    const deptMap = new Map<string, string>();
    allocationsData.allocations.forEach(a => {
      deptMap.set(a.department_id, a.department_name);
    });
    return Array.from(deptMap.entries()).map(([id, name]) => ({
      value: id,
      label: name,
    }));
  }, [allocationsData]);

  // Get summary from API response
  const summary = useMemo(() => {
    if (!allocationsData?.summary) {
      return {
        total: 0,
        allocated: 0,
        reserved: 0,
        available: 0,
      };
    }

    return {
      total: allocationsData.summary.total_budget,
      allocated: allocationsData.summary.total_allocated,
      reserved: allocationsData.summary.total_reserved,
      available: allocationsData.summary.total_available,
    };
  }, [allocationsData]);

  // Helper to format currency if display value not available
  const formatAmount = (amount: number) => {
    if (amount >= 10000000) { // 1 Crore = 10,000,000
      return `₹${(amount / 10000000).toFixed(2)} Cr`;
    } else if (amount >= 100000) { // 1 Lakh = 100,000
      return `₹${(amount / 100000).toFixed(2)} L`;
    } else {
      return `₹${amount.toFixed(2)}`;
    }
  };

  // Reset to page 1 when filters change
  const handleFilterChange = (setter: React.Dispatch<React.SetStateAction<string>>) => (value: string) => {
    setter(value);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (value: string) => {
    setPageSize(Number(value));
    setCurrentPage(1);
  };

  const handlePreviousPage = () => {
    if (allocationsData?.has_prev) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const handleNextPage = () => {
    if (allocationsData?.has_next) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  // Use server-side filtered allocations directly
  const allocations = allocationsData?.allocations || [];

  // Fiscal year options (current year ± 2)
  const fiscalYearOptions = [
    { value: (currentYear - 2).toString(), label: `FY ${currentYear - 2}` },
    { value: (currentYear - 1).toString(), label: `FY ${currentYear - 1}` },
    { value: currentYear.toString(), label: `FY ${currentYear}` },
    { value: (currentYear + 1).toString(), label: `FY ${currentYear + 1}` },
    { value: (currentYear + 2).toString(), label: `FY ${currentYear + 2}` },
  ];

  const getUtilizationColor = (rate: number) => {
    if (rate < 70) return 'text-green-600';
    if (rate < 90) return 'text-amber-600';
    return 'text-red-600';
  };

  const getProgressBarColor = (rate: number) => {
    if (rate < 70) return '#10b981'; // green
    if (rate < 90) return '#f59e0b'; // amber
    return '#ef4444'; // red
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h2 className="text-sm font-semibold text-foreground mb-0.5">
          Budget Allocations
        </h2>
        <p className="text-xs text-muted-foreground">
          Overview of budget allocations from approved and pending proposals
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <MetricCard
            label="Total Budget"
            value={allocationsData?.summary?.total_budget_display || formatAmount(summary.total)}
            icon={<DollarSign className="h-4 w-4" />}
            badge={{
              text: `FY ${fiscalYear}`,
              color: colors.hex,
            }}
          />

          <MetricCard
            label="Allocated"
            value={allocationsData?.summary?.total_allocated_display || formatAmount(summary.allocated)}
            subtext="From approved proposals"
            progress={{
              value: summary.total > 0 ? (summary.allocated / summary.total) * 100 : 0,
              color: '#10b981',
            }}
          />

          <MetricCard
            label="Reserved"
            value={allocationsData?.summary?.total_reserved_display || formatAmount(summary.reserved)}
            subtext="From pending proposals"
            progress={{
              value: summary.total > 0 ? (summary.reserved / summary.total) * 100 : 0,
              color: '#f59e0b',
            }}
          />

          <MetricCard
            label="Available"
            value={allocationsData?.summary?.total_available_display || formatAmount(summary.available)}
            subtext="Remaining budget"
            badge={{
              text: summary.total > 0 ? `${((summary.available / summary.total) * 100).toFixed(0)}%` : '0%',
              color: summary.available > 0 ? '#10b981' : '#ef4444',
            }}
          />
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
              Fiscal Year
            </label>
            <Select
              value={fiscalYear}
              onValueChange={handleFilterChange(setFiscalYear)}
              options={fiscalYearOptions}
              className="h-9 text-sm"
            />
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
              Department
            </label>
            <Select
              value={selectedDepartment}
              onValueChange={handleFilterChange(setSelectedDepartment)}
              options={[
                { value: 'all', label: 'All Departments' },
                ...departments,
              ]}
              className="h-9 text-sm"
            />
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
              Type
            </label>
            <Select
              value={selectedType}
              onValueChange={handleFilterChange(setSelectedType)}
              options={[
                { value: 'all', label: 'All Types' },
                { value: 'capex', label: 'CapEx' },
                { value: 'opex', label: 'OpEx' },
              ]}
              className="h-9 text-sm"
            />
          </div>
      </div>

      {/* Allocations Table */}
      <div>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Allocations by Department
          </h2>

          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-sm text-muted-foreground">Loading allocations...</p>
            </div>
          ) : allocations.length === 0 ? (
            <div className="text-center py-12 border border-border rounded-lg">
              <AlertCircle className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No allocations found for the selected filters</p>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                {allocations.map((allocation) => {
                const utilizationRate = allocation.total > 0
                  ? ((allocation.allocated_amount + allocation.reserved) / allocation.total) * 100
                  : 0;

                return (
                  <div
                    key={allocation.id}
                    className="p-4 rounded-lg border bg-card hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="text-sm font-semibold text-foreground">
                          {allocation.department_name}
                        </h3>
                        {allocation.aop_project_name && allocation.aop_project_name !== 'N/A' && (
                          <p className="text-xs text-muted-foreground">
                            {allocation.aop_project_name}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-foreground">
                          {allocation.total_display || formatAmount(allocation.total)}
                        </p>
                        <p className={`text-xs font-medium ${getUtilizationColor(utilizationRate)}`}>
                          {utilizationRate.toFixed(0)}% utilized
                        </p>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${Math.min(utilizationRate, 100)}%`,
                              backgroundColor: getProgressBarColor(utilizationRate),
                            }}
                          />
                        </div>
                      </div>

                      {/* Breakdown */}
                      <div className="grid grid-cols-3 gap-3 text-xs">
                        <div>
                          <span className="text-muted-foreground">Allocated: </span>
                          <span className="font-medium text-green-600">
                            {allocation.allocated_display || formatAmount(allocation.allocated_amount)}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Reserved: </span>
                          <span className="font-medium text-amber-600">
                            {allocation.reserved_display || formatAmount(allocation.reserved)}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Available: </span>
                          <span className="font-medium">
                            {allocation.available_display || formatAmount(allocation.available_budget)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              </div>

              {/* Pagination Controls */}
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    Showing {allocations.length} of {allocationsData?.total_count || 0} allocations
                  </span>
                  {allocationsData?.total_pages && allocationsData.total_pages > 1 && (
                    <span className="text-xs text-muted-foreground">
                      • Page {currentPage} of {allocationsData.total_pages}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {/* Page size selector */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Rows per page:</span>
                    <Select
                      value={pageSize.toString()}
                      onValueChange={handlePageSizeChange}
                      options={[
                        { value: '10', label: '10' },
                        { value: '20', label: '20' },
                        { value: '50', label: '50' },
                        { value: '100', label: '100' },
                      ]}
                      className="h-8 text-xs w-[70px]"
                    />
                  </div>

                  {/* Previous/Next buttons */}
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handlePreviousPage}
                      disabled={!allocationsData?.has_prev || isLoading}
                      className="h-8 w-8 p-0"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleNextPage}
                      disabled={!allocationsData?.has_next || isLoading}
                      className="h-8 w-8 p-0"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
      </div>
    </div>
  );
}
