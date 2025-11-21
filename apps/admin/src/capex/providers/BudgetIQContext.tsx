'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useFetchBudgetAllocations } from '@/src/features/shared/budget/api/use-fetch-budget-allocations';
import { useDebounce } from '@/src/shared/hooks/useDebounce';
import type { BudgetAllocation } from '@/src/features/shared/budget/model/budget-types';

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
    selectedFiscalYear: number;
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
    setSelectedFiscalYear: (year: number) => void;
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

    const [searchQuery, setSearchQuery] = useState('');
    const [departmentFilter, setDepartmentFilter] = useState('all');
    const [selectedBudget, setSelectedBudget] = useState<MergedBudgetData | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [sortBy, setSortBy] = useState('project_no');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [selectedFiscalYear, setSelectedFiscalYear] = useState(currentYear); // Default to current year

    // Debounce search query
    const debouncedSearch = useDebounce(searchQuery, 300);

    // Reset to page 1 when search, filters, sorting, or fiscal year change
    React.useEffect(() => {
        setCurrentPage(1);
    }, [debouncedSearch, departmentFilter, sortBy, sortOrder, selectedFiscalYear]);

    // Fetch budget allocations for selected fiscal year only
    const { data: budgetResponse, isLoading, refetch } = useFetchBudgetAllocations({
        fiscal_year: selectedFiscalYear.toString(),
        page: 1,
        page_size: 1000, // Fetch all for client-side pagination
    });

    // Convert budget allocations to merged format (single year)
    const mergedBudgetData = useMemo(() => {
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
                    [selectedFiscalYear]: {
                        budget: allocation.total,
                        allocated: allocation.allocated_amount,
                        reserved: allocation.reserved,
                        available: allocation.available_budget,
                        budget_display: allocation.total_display,
                        allocated_display: allocation.allocated_display,
                        reserved_display: allocation.reserved_display,
                        available_display: allocation.available_display,
                    },
                },
            } as MergedBudgetData;
        });
    }, [budgetResponse, selectedFiscalYear]);

    // Apply client-side filtering and sorting (search, department filter, and sorting)
    const filteredBudgetData = useMemo(() => {
        let filtered = mergedBudgetData;

        // Apply search filter
        if (debouncedSearch) {
            const searchLower = debouncedSearch.toLowerCase();
            filtered = filtered.filter((item) => {
                return (
                    item.project_no?.toLowerCase().includes(searchLower) ||
                    item.project_name?.toLowerCase().includes(searchLower) ||
                    item.department_name.toLowerCase().includes(searchLower)
                );
            });
        }

        // Apply department filter
        if (departmentFilter !== 'all') {
            filtered = filtered.filter((item) => item.department_name === departmentFilter);
        }

        // Apply sorting
        const sorted = [...filtered].sort((a, b) => {
            let aValue: any;
            let bValue: any;

            switch (sortBy) {
                case 'project_no':
                    aValue = a.project_no || '';
                    bValue = b.project_no || '';
                    break;
                case 'project_name':
                    aValue = a.project_name || '';
                    bValue = b.project_name || '';
                    break;
                case 'department_name':
                    aValue = a.department_name || '';
                    bValue = b.department_name || '';
                    break;
                case 'total':
                    aValue = a.years[selectedFiscalYear]?.budget || 0;
                    bValue = b.years[selectedFiscalYear]?.budget || 0;
                    break;
                case 'allocated':
                    aValue = a.years[selectedFiscalYear]?.allocated || 0;
                    bValue = b.years[selectedFiscalYear]?.allocated || 0;
                    break;
                case 'reserved':
                    aValue = a.years[selectedFiscalYear]?.reserved || 0;
                    bValue = b.years[selectedFiscalYear]?.reserved || 0;
                    break;
                case 'available':
                    aValue = a.years[selectedFiscalYear]?.available || 0;
                    bValue = b.years[selectedFiscalYear]?.available || 0;
                    break;
                default:
                    aValue = a.project_no || '';
                    bValue = b.project_no || '';
            }

            // Handle string vs number comparison
            if (typeof aValue === 'string' && typeof bValue === 'string') {
                const comparison = aValue.localeCompare(bValue);
                return sortOrder === 'asc' ? comparison : -comparison;
            } else {
                const comparison = aValue - bValue;
                return sortOrder === 'asc' ? comparison : -comparison;
            }
        });

        return sorted;
    }, [mergedBudgetData, debouncedSearch, departmentFilter, sortBy, sortOrder, selectedFiscalYear]);

    // Calculate pagination info
    const totalCount = filteredBudgetData.length;
    const totalPages = Math.ceil(totalCount / pageSize);

    // Apply client-side pagination
    const paginatedBudgetData = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        return filteredBudgetData.slice(startIndex, endIndex);
    }, [filteredBudgetData, currentPage, pageSize]);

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

    const handlePageChange = useCallback((page: number) => {
        setCurrentPage(page);
    }, []);

    const handlePageSizeChange = useCallback((size: number) => {
        setPageSize(size);
        setCurrentPage(1); // Reset to first page when changing page size
    }, []);

    const handleSort = useCallback((newSortBy: string, newSortOrder: 'asc' | 'desc') => {
        setSortBy(newSortBy);
        setSortOrder(newSortOrder);
        setCurrentPage(1); // Reset to first page when sorting
    }, []);

    const refreshBudget = useCallback(() => {
        refetch();
    }, [refetch]);

    const value: BudgetIQContextType = {
        budgetData: paginatedBudgetData,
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
