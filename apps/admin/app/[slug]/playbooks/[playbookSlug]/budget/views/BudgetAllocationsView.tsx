'use client';

import React, { useState, useMemo } from 'react';
import {
  MetricCard,
  getPlaybookColors,
  Button,
  Select,
  LinearTable,
  type LinearTableColumn,
} from '@synteraiq/design-system';
import { useFetchBudgetAllocations } from '@/src/features/shared/budget/api/use-fetch-budget-allocations';
import { DollarSign, ChevronLeft, ChevronRight } from 'lucide-react';
import type { BudgetAllocation } from '@/src/features/shared/budget/model/budget-types';

export function BudgetAllocationsView() {
  const colors = getPlaybookColors('capex');

  // Get current fiscal year (default to current year)
  const currentYear = new Date().getFullYear();
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);

  // Fetch budget allocations - filters removed, use AI chat for filtering
  const { data: allocationsData, isLoading } = useFetchBudgetAllocations({
    fiscal_year: currentYear.toString(),
    page: currentPage,
    page_size: pageSize,
  });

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

  // Use server-side allocations directly
  const allocations = allocationsData?.allocations || [];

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
            value={allocationsData?.summary?.total_budget_display || '₹0'}
            icon={<DollarSign className="h-4 w-4" />}
            badge={{
              text: `FY ${currentYear}`,
              color: colors.hex,
            }}
          />

          <MetricCard
            label="Allocated"
            value={allocationsData?.summary?.total_allocated_display || '₹0'}
            subtext="From approved proposals"
            progress={{
              value: summary.total > 0 ? (summary.allocated / summary.total) * 100 : 0,
              color: '#10b981',
            }}
          />

          <MetricCard
            label="Reserved"
            value={allocationsData?.summary?.total_reserved_display || '₹0'}
            subtext="From pending proposals"
            progress={{
              value: summary.total > 0 ? (summary.reserved / summary.total) * 100 : 0,
              color: '#f59e0b',
            }}
          />

          <MetricCard
            label="Available"
            value={allocationsData?.summary?.total_available_display || '₹0'}
            subtext="Remaining budget"
            badge={{
              text: summary.total > 0 ? `${((summary.available / summary.total) * 100).toFixed(0)}%` : '0%',
              color: summary.available > 0 ? '#10b981' : '#ef4444',
            }}
          />
      </div>

      {/* Allocations Table */}
      <LinearTable
        data={allocations}
        columns={[
          {
            key: 'department_name',
            label: 'Department',
            render: (allocation: BudgetAllocation) => (
              <div>
                <div className="font-medium text-sm">{allocation.department_name}</div>
                {allocation.aop_project_name && allocation.aop_project_name !== 'N/A' && (
                  <div className="text-xs text-muted-foreground">{allocation.aop_project_name}</div>
                )}
              </div>
            ),
          },
          {
            key: 'total',
            label: 'Total Budget',
            render: (allocation: BudgetAllocation) => (
              <div className="font-semibold">{allocation.total_display || '₹0'}</div>
            ),
          },
          {
            key: 'allocated',
            label: 'Allocated',
            render: (allocation: BudgetAllocation) => (
              <div className="text-green-600 font-medium">{allocation.allocated_display || '₹0'}</div>
            ),
          },
          {
            key: 'reserved',
            label: 'Reserved',
            render: (allocation: BudgetAllocation) => (
              <div className="text-amber-600 font-medium">{allocation.reserved_display || '₹0'}</div>
            ),
          },
          {
            key: 'available',
            label: 'Available',
            render: (allocation: BudgetAllocation) => (
              <div className="font-medium">{allocation.available_display || '₹0'}</div>
            ),
          },
          {
            key: 'utilization',
            label: 'Utilization',
            render: (allocation: BudgetAllocation) => {
              const utilizationRate = allocation.total > 0
                ? ((allocation.allocated_amount + allocation.reserved) / allocation.total) * 100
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
        itemName="allocation"
        getItemId={(allocation) => allocation.id}
        headerActions={
          <div className="flex items-center gap-2">
            {/* Pagination info */}
            <span className="text-xs text-muted-foreground">
              {allocations.length} of {allocationsData?.total_count || 0}
              {allocationsData?.total_pages && allocationsData.total_pages > 1 && (
                <> • Page {currentPage} of {allocationsData.total_pages}</>
              )}
            </span>

            {/* Page size selector */}
            <Select
              value={pageSize.toString()}
              onValueChange={handlePageSizeChange}
              options={[
                { value: '10', label: '10' },
                { value: '20', label: '20' },
                { value: '50', label: '50' },
                { value: '100', label: '100' },
              ]}
              className="h-7 text-xs w-[70px]"
            />

            {/* Previous/Next buttons */}
            <Button
              variant="outline"
              size="sm"
              onClick={handlePreviousPage}
              disabled={!allocationsData?.has_prev || isLoading}
              className="h-7 w-7 p-0"
            >
              <ChevronLeft className="h-3 w-3" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleNextPage}
              disabled={!allocationsData?.has_next || isLoading}
              className="h-7 w-7 p-0"
            >
              <ChevronRight className="h-3 w-3" />
            </Button>
          </div>
        }
      />
    </div>
  );
}
