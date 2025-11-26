'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useFetchBudgetAllocations } from '@/src/features/platform/budget/api/use-fetch-budget-allocations';
import { usePagination } from '@/src/features/platform/common/hooks/usePagination';
import { useSearchWithDebounce } from '@/src/features/platform/common/hooks/useSearchWithDebounce';
import type { BudgetAllocation } from '@/src/features/platform/budget/model/budget-types';

/**
 * Merged budget data across years
 * Represents a project/department with budget data for multiple fiscal years
 */
export interface MergedBudgetData {
    id: string; // project_id or department_id
    type: 'project' | 'department';
    project_no?: string;
    project_name?: string;
    department_id: string;
    department_name: string;
    years: {
        [fiscalYear: number]: {
            budget: number;
            allocated: number;
            reserved: number;
            available: number;
            budget_display: string;
            allocated_display: string;
            reserved_display: string;
            available_display: string;
        };
    };
}

interface BudgetIQContextType {
    budgetData: MergedBudgetData[];
    selectedBudget: MergedBudgetData | null;
    isLoading: boolean;
    searchQuery: string;
    departmentFilter: string;
    totalCount: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    selectedFiscalYear: number | null;
    summary: {
        total_budget: number;
        total_allocated: number;
        total_reserved: number;
        total_available: number;
        total_budget_display: string;
        total_allocated_display: string;
        total_reserved_display: string;
        total_available_display: string;
    };
    fiscalYears: number[];
    setSearchQuery: (query: string) => void;
    setDepartmentFilter: (department: string) => void;
    setSelectedFiscalYear: (year: number | null) => void;
    handleBudgetClick: (budget: MergedBudgetData) => void;
    handlePageChange: (page: number) => void;
    handlePageSizeChange: (pageSize: number) => void;
    handleSort: (sortBy: string, sortOrder: 'asc' | 'desc') => void;
    refreshBudget: () => void;
}

const BudgetIQContext = createContext<BudgetIQContextType | undefined>(undefined);

interface BudgetIQProviderProps {
    children: React.ReactNode;
}

export function BudgetIQProvider({ children }: BudgetIQProviderProps) {
    const params = useParams();
    const playbookSlug = (params?.playbookSlug as string) || 'capex';
    const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;

    // Calculate fiscal years: Current ± 2 years
    const currentYear = new Date().getFullYear();
    const fiscalYears = useMemo(() => {
        return [
            currentYear - 2,
            currentYear - 1,
            currentYear,
            currentYear + 1,
            currentYear + 2,
        ];
    }, [currentYear]);

    // Use common pagination hook
    const pagination = usePagination({ initialPageSize: 10 });

    // Use common search hook with debounce
    const search = useSearchWithDebounce({
        debounceMs: 300,
        onSearchChange: () => pagination.resetToFirstPage(),
    });

    const [departmentFilter, setDepartmentFilterState] = useState('all');
    const [selectedBudget, setSelectedBudget] = useState<MergedBudgetData | null>(null);
    const [sortBy, setSortBy] = useState('project_no');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [selectedFiscalYear, setSelectedFiscalYearState] = useState<number | null>(null); // Start with no filter - get all allocations

    // Reset to page 1 when filters, sorting, or fiscal year change
    React.useEffect(() => {
        pagination.resetToFirstPage();
    }, [departmentFilter, sortBy, sortOrder, selectedFiscalYear]);

    // Fetch budget allocations with backend-driven pagination, search, and sort
    // Make fiscal_year optional - fetch all if not explicitly selected
    const { data: budgetResponse, isLoading, refetch } = useFetchBudgetAllocations({
        // Only filter by fiscal_year if explicitly set, otherwise get all
        fiscal_year: selectedFiscalYear ? selectedFiscalYear.toString() : undefined,
        department_id: departmentFilter !== 'all' ? departmentFilter : undefined,
        search: search.debouncedSearchQuery || undefined,
        sort_by: sortBy,
        sort_order: sortOrder,
        page: pagination.currentPage,
        page_size: pagination.pageSize,
    });

    // Convert budget allocations to merged format (single year)
    // Backend handles search, filter, sort, and pagination - just transform the data
    const budgetData = useMemo(() => {
        const allocations = budgetResponse?.allocations || [];

        return allocations.map((allocation: BudgetAllocation) => {
            const isProject = !!allocation.aop_project_id;
            const uniqueId = isProject
                ? allocation.aop_project_id!
                : `dept-${allocation.department_id}`;

            return {
                id: uniqueId,
                type: isProject ? 'project' : 'department',
                project_no: allocation.aop_project_no,
                project_name: isProject
                    ? allocation.aop_project_name
                    : `${allocation.department_name} (Dept Budget)`,
                department_id: allocation.department_id,
                department_name: allocation.department_name,
                years: {
                    [allocation.fiscal_year || selectedFiscalYear || currentYear]: {
                        budget: allocation.total,
                        allocated: allocation.allocated_amount,
                        reserved: allocation.reserved,
                        available: allocation.available_budget,
                        budget_display: allocation.total_display,
                        allocated_display: allocation.allocated_display,
                        reserved_display: allocation.reserved_display,
                        available_display: allocation.available_display,
                    },
                } as { [key: number]: any },
            } as MergedBudgetData;
        });
    }, [budgetResponse, selectedFiscalYear]);

    // Pagination info from backend response
    const totalCount = budgetResponse?.total_count || 0;
    const totalPages = budgetResponse?.total_pages || Math.ceil(totalCount / pagination.pageSize);

    // Calculate summary from selected fiscal year
    const summary = useMemo(() => {
        return (
            budgetResponse?.summary || {
                total_budget: 0,
                total_allocated: 0,
                total_reserved: 0,
                total_available: 0,
                total_budget_display: '₹0',
                total_allocated_display: '₹0',
                total_reserved_display: '₹0',
                total_available_display: '₹0',
            }
        );
    }, [budgetResponse]);

    const handleBudgetClick = useCallback((budget: MergedBudgetData) => {
        setSelectedBudget(budget);
    }, []);

    const handleSort = useCallback((newSortBy: string, newSortOrder: 'asc' | 'desc') => {
        setSortBy(newSortBy);
        setSortOrder(newSortOrder);
        // pagination reset handled by useEffect
    }, []);

    const setDepartmentFilter = useCallback((department: string) => {
        setDepartmentFilterState(department);
        // pagination reset handled by useEffect
    }, []);

    const setSelectedFiscalYear = useCallback((year: number | null) => {
        setSelectedFiscalYearState(year);
        // pagination reset handled by useEffect
    }, []);

    const refreshBudget = useCallback(() => {
        refetch();
    }, [refetch]);

    const value: BudgetIQContextType = {
        budgetData,
        selectedBudget,
        isLoading,
        searchQuery: search.searchQuery,
        departmentFilter,
        totalCount,
        currentPage: pagination.currentPage,
        totalPages,
        pageSize: pagination.pageSize,
        sortBy,
        sortOrder,
        selectedFiscalYear,
        summary,
        fiscalYears,
        setSearchQuery: search.setSearchQuery,
        setDepartmentFilter,
        setSelectedFiscalYear,
        handleBudgetClick,
        handlePageChange: pagination.handlePageChange,
        handlePageSizeChange: pagination.handlePageSizeChange,
        handleSort,
        refreshBudget,
    };

    return (
        <BudgetIQContext.Provider value={value}>
            {children}
        </BudgetIQContext.Provider>
    );
}

export function useBudgetIQ(): BudgetIQContextType {
    const context = useContext(BudgetIQContext);
    if (!context) {
        throw new Error('useBudgetIQ must be used within BudgetIQProvider');
    }
    return context;
}
