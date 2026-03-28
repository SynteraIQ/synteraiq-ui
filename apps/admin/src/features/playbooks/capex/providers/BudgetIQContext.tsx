'use client';

import React, { createContext, useContext, useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useFetchBudgetAllocations } from '@/src/features/platform/budget/api/use-fetch-budget-allocations';
import {
    useFetchProjectInsights,
    type ProjectInsights,
} from '@/src/features/playbooks/capex/projects/api/useFetchProjectInsights';
import { usePagination } from '@/src/features/platform/common/hooks/usePagination';
import { useSearchWithDebounce } from '@/src/features/platform/common/hooks/useSearchWithDebounce';
import { usePlaybookFromRoute } from '@/src/features/platform/playbooks/hooks/usePlaybookFromRoute';
import { useAccessibleDepartments } from '@/src/features/platform/auth/hooks/useAccessibleDepartments';
import type { BudgetAllocation } from '@/src/features/platform/budget/model/budget-types';

/** Sentinel for "all my departments" (consolidated view); backend applies department_ids when no department_id sent. */
export const MY_DEPARTMENTS_FILTER = 'my_departments';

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
    // Aggregated totals across ALL fiscal years
    total_budget: number;
    total_allocated: number;
    total_reserved: number;
    total_available: number;
    total_budget_display: string;
    total_allocated_display: string;
    total_reserved_display: string;
    total_available_display: string;
    // Per fiscal year breakdown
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
    /** Department IDs the user can access (for filter dropdown). Empty = admin. */
    accessibleDepartmentIds: string[];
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
    summaryByFiscalYear: Record<number, {
        total_budget: number;
        total_allocated: number;
        total_reserved: number;
        total_available: number;
        total_budget_display: string;
        total_allocated_display: string;
        total_reserved_display: string;
        total_available_display: string;
    }>;
    /** AOP project aggregates (all fiscal years) — same source as Projects tab / insights. */
    projectPortfolioAllYears: ProjectInsights | undefined;
    /** AOP aggregates for the highlighted fiscal year only. */
    projectPortfolioFy: ProjectInsights | undefined;
    isLoadingProjectPortfolio: boolean;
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
    const workspaceSlug = (params as { workspaceSlug?: string }).workspaceSlug;
    const { departmentIds, isAdmin, isLoading: deptLoading } = useAccessibleDepartments();

    // Get fiscal year data from playbook (single source of truth)
    const { playbook } = usePlaybookFromRoute();

    // Use fiscal years from playbook
    const fiscalYears = useMemo(() => {
        return playbook?.fiscal_years || [];
    }, [playbook?.fiscal_years]);

    // Use common pagination hook
    const pagination = usePagination({ initialPageSize: 10 });

    // Use common search hook with debounce
    const search = useSearchWithDebounce({
        debounceMs: 300,
        onSearchChange: () => pagination.resetToFirstPage(),
    });

    const [departmentFilter, setDepartmentFilterState] = useState('all');
    const hasInitializedDeptFilter = useRef(false);

    // Default department filter from accessible departments: admin -> 'all'; single dept -> that id; multi dept -> 'my_departments'
    useEffect(() => {
        if (deptLoading || hasInitializedDeptFilter.current) return;
        hasInitializedDeptFilter.current = true;
        if (isAdmin) {
            setDepartmentFilterState('all');
        } else if (departmentIds.length === 1) {
            setDepartmentFilterState(departmentIds[0]);
        } else if (departmentIds.length > 1) {
            setDepartmentFilterState(MY_DEPARTMENTS_FILTER);
        }
    }, [deptLoading, isAdmin, departmentIds]);
    const [selectedBudget, setSelectedBudget] = useState<MergedBudgetData | null>(null);
    const [sortBy, setSortBy] = useState('project_no');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    // Highlighted fiscal year for UI display (not a filter - we always fetch all years)
    const [highlightedFiscalYear, setHighlightedFiscalYearState] = useState<number | null>(null);

    // Set highlighted fiscal year from playbook when it loads
    React.useEffect(() => {
        if (playbook?.current_fiscal_year && highlightedFiscalYear === null) {
            setHighlightedFiscalYearState(playbook.current_fiscal_year);
        }
    }, [playbook?.current_fiscal_year, highlightedFiscalYear]);

    // Reset to page 1 when filters or sorting change
    React.useEffect(() => {
        pagination.resetToFirstPage();
    }, [departmentFilter, sortBy, sortOrder]);

    // Fetch budget allocations with backend-driven pagination, search, and sort
    // Backend: admin with 'all' = no filter; non-admin with 'my_departments' or no param = department_ids; specific id = department_id (validated)
    const { data: budgetResponse, isLoading, refetch } = useFetchBudgetAllocations({
        department_id: departmentFilter !== 'all' && departmentFilter !== MY_DEPARTMENTS_FILTER ? departmentFilter : undefined,
        search: search.debouncedSearchQuery || undefined,
        sort_by: sortBy,
        sort_order: sortOrder,
        page: pagination.currentPage,
        page_size: pagination.pageSize,
    }, playbookSlug);

    const insightsDeptParams = useMemo(() => {
        if (departmentFilter !== 'all' && departmentFilter !== MY_DEPARTMENTS_FILTER) {
            return { departmentId: departmentFilter, departmentIds: undefined as string[] | undefined };
        }
        if (departmentFilter === MY_DEPARTMENTS_FILTER && departmentIds.length > 0) {
            return { departmentId: undefined, departmentIds: departmentIds as string[] };
        }
        return { departmentId: undefined, departmentIds: undefined as string[] | undefined };
    }, [departmentFilter, departmentIds]);

    const fyForPortfolio = highlightedFiscalYear ?? fiscalYears[0] ?? null;

    const { data: projectPortfolioAllYears, isLoading: loadingInsightsAll } = useFetchProjectInsights({
        playbookSlug,
        workspaceSlug,
        departmentId: insightsDeptParams.departmentId,
        departmentIds: insightsDeptParams.departmentIds,
    });

    const { data: projectPortfolioFy, isLoading: loadingInsightsFy } = useFetchProjectInsights({
        playbookSlug,
        workspaceSlug,
        departmentId: insightsDeptParams.departmentId,
        departmentIds: insightsDeptParams.departmentIds,
        fiscal_year: fyForPortfolio ?? undefined,
        enabled: fyForPortfolio != null,
    });

    const isLoadingProjectPortfolio = loadingInsightsAll || (fyForPortfolio != null && loadingInsightsFy);

    // Get available fiscal years from AOP metadata (not from budget response)
    const availableFiscalYears = useMemo(() => {
        return fiscalYears;
    }, [fiscalYears]);

    // Transform backend response to MergedBudgetData format
    // Backend now returns aggregated totals + per-year breakdown
    const budgetData = useMemo(() => {
        const allocations = budgetResponse?.allocations || [];

        return allocations.map((allocation: any) => {
            const isProject = !!allocation.project_no;

            return {
                id: allocation.id,
                type: isProject ? 'project' : 'department',
                project_no: allocation.project_no,
                project_name: allocation.project_name,
                department_id: allocation.department_id,
                department_name: allocation.department_name,
                // Aggregated totals across ALL years (from backend)
                total_budget: allocation.total_budget || 0,
                total_allocated: allocation.total_allocated || 0,
                total_reserved: allocation.total_reserved || 0,
                total_available: allocation.total_available || 0,
                total_budget_display: allocation.total_budget_display || '₹0',
                total_allocated_display: allocation.total_allocated_display || '₹0',
                total_reserved_display: allocation.total_reserved_display || '₹0',
                total_available_display: allocation.total_available_display || '₹0',
                // Per-year breakdown (from backend)
                years: allocation.years || {},
            } as MergedBudgetData;
        });
    }, [budgetResponse]);

    // Pagination info from backend response
    const totalCount = budgetResponse?.total_count || 0;
    const totalPages = budgetResponse?.total_pages || Math.ceil(totalCount / pagination.pageSize);

    // All-years summary from backend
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

    // Per-FY summary from backend (for FY-specific summary cards)
    // Note: by_fiscal_year may not be available in all API responses
    const summaryByFiscalYear = useMemo(() => {
        return (budgetResponse?.summary as any)?.by_fiscal_year || {};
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
        setHighlightedFiscalYearState(year);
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
        accessibleDepartmentIds: departmentIds,
        totalCount,
        currentPage: pagination.currentPage,
        totalPages,
        pageSize: pagination.pageSize,
        sortBy,
        sortOrder,
        selectedFiscalYear: highlightedFiscalYear,
        summary,
        summaryByFiscalYear,
        projectPortfolioAllYears,
        projectPortfolioFy,
        isLoadingProjectPortfolio,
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
