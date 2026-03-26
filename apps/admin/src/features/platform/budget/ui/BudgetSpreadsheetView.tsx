'use client';

import React, { useMemo } from 'react';
import type { MergedBudgetData } from '@/src/features/playbooks/capex/providers/BudgetIQContext';
import { ArrowUp, ArrowDown } from 'lucide-react';
import { displayBudgetInr } from '@/src/features/playbooks/capex/projects/utils/inrCrLFormat';

interface BudgetSpreadsheetViewProps {
    budgetData: MergedBudgetData[];
    selectedBudget: MergedBudgetData | null;
    onSelectBudget: (budget: MergedBudgetData) => void;
    fiscalYears: number[];
    selectedFiscalYear: number | null;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    onSort?: (sortBy: string, sortOrder: 'asc' | 'desc') => void;
}

export function BudgetSpreadsheetView({
    budgetData,
    selectedBudget,
    onSelectBudget,
    fiscalYears,
    selectedFiscalYear,
    sortBy = 'project_no',
    sortOrder = 'asc',
    onSort,
}: BudgetSpreadsheetViewProps) {
    // Build columns: base fields + dynamic year columns (only selected year)
    const { columns, rowsData } = useMemo(() => {
        // Base columns
        const baseColumns = [
            {
                key: 'project_no',
                label: 'Project No',
                sortable: true,
                sortKey: 'project_no',
                className: 'w-24 sticky left-0 bg-background z-10',
                render: (row: MergedBudgetData) => (
                    <div className="text-xs font-medium text-foreground py-1.5">
                        {row.project_no || '—'}
                    </div>
                ),
            },
            {
                key: 'project_name',
                label: 'Project Name',
                sortable: true,
                sortKey: 'project_name',
                className: 'w-40 sticky left-24 bg-background z-10',
                render: (row: MergedBudgetData) => {
                    const name = row.project_name || '—';
                    return (
                        <div className="text-xs text-foreground py-1.5 line-clamp-2 min-w-[8rem] max-w-[12rem]" title={name}>
                            {name}
                        </div>
                    );
                },
            },
            {
                key: 'department',
                label: 'Department',
                sortable: true,
                sortKey: 'department_name',
                className: 'w-28 sticky left-64 bg-background z-10',
                render: (row: MergedBudgetData) => (
                    <div className="text-xs text-foreground py-1.5">
                        {row.department_name}
                    </div>
                ),
            },
        ];

        // Show columns for selected fiscal year, or all fiscal years if no year selected
        const yearColumns = selectedFiscalYear ? [
            {
                key: `fy${selectedFiscalYear}_budget`,
                label: `FY${selectedFiscalYear} Budget`,
                sortable: true,
                sortKey: 'total',
                className: 'w-28 text-right border-l border-border/50',
                render: (row: MergedBudgetData) => {
                    const yearData = row.years[selectedFiscalYear];
                    if (!yearData)
                        return <div className="text-xs text-muted-foreground py-1.5 text-right">—</div>;
                    return (
                        <div className="text-xs text-blue-600 py-1.5 text-right font-medium tabular-nums">
                            {displayBudgetInr(yearData.budget_display, yearData.budget)}
                        </div>
                    );
                },
            },
            {
                key: `fy${selectedFiscalYear}_allocated`,
                label: `FY${selectedFiscalYear} Allocated`,
                sortable: true,
                sortKey: 'allocated',
                className: 'w-28 text-right',
                render: (row: MergedBudgetData) => {
                    const yearData = row.years[selectedFiscalYear];
                    if (!yearData)
                        return <div className="text-xs text-muted-foreground py-1.5 text-right">—</div>;
                    return (
                        <div className="text-xs text-green-600 py-1.5 text-right font-medium tabular-nums">
                            {displayBudgetInr(yearData.allocated_display, yearData.allocated)}
                        </div>
                    );
                },
            },
            {
                key: `fy${selectedFiscalYear}_available`,
                label: `FY${selectedFiscalYear} Available`,
                sortable: true,
                sortKey: 'available',
                className: 'w-28 text-right',
                render: (row: MergedBudgetData) => {
                    const yearData = row.years[selectedFiscalYear];
                    if (!yearData)
                        return <div className="text-xs text-muted-foreground py-1.5 text-right">—</div>;
                    return (
                        <div className="text-xs text-foreground py-1.5 text-right font-semibold tabular-nums">
                            {displayBudgetInr(yearData.available_display, yearData.available)}
                        </div>
                    );
                },
            },
        ] : [];

        const allColumns = [...baseColumns, ...yearColumns];

        return {
            columns: allColumns,
            rowsData: budgetData,
        };
    }, [budgetData, selectedFiscalYear]);

    if (budgetData.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-center">
                <p className="text-sm text-muted-foreground">No budget data available</p>
            </div>
        );
    }

    return (
        <div className="relative overflow-hidden rounded-lg border border-border">
            {/* Scrollable container */}
            <div className="overflow-auto max-h-[500px]">
                <table className="w-full border-collapse text-sm">
                    <thead className="sticky top-0 z-20 bg-muted/50 backdrop-blur-sm">
                        <tr>
                            {columns.map((col, index) => {
                                const isSortable = (col as any).sortable;
                                const colSortKey = (col as any).sortKey;
                                const isSorted = isSortable && sortBy === colSortKey;

                                return (
                                    <th
                                        key={col.key}
                                        className={`px-2 py-1.5 text-xs font-medium text-muted-foreground border-b border-border ${col.className || ''} ${isSortable ? 'cursor-pointer hover:bg-muted/70 transition-colors' : ''}`}
                                        onClick={() => {
                                            if (isSortable && onSort && colSortKey) {
                                                const newOrder = isSorted && sortOrder === 'asc' ? 'desc' : 'asc';
                                                onSort(colSortKey, newOrder);
                                            }
                                        }}
                                    >
                                        <div className="flex items-center justify-between gap-1">
                                            <span>{col.label}</span>
                                            {isSortable && (
                                                <span className="flex flex-col">
                                                    {isSorted && sortOrder === 'asc' ? (
                                                        <ArrowUp className="h-3 w-3" />
                                                    ) : isSorted && sortOrder === 'desc' ? (
                                                        <ArrowDown className="h-3 w-3" />
                                                    ) : (
                                                        <span className="h-3 w-3 opacity-30">⇅</span>
                                                    )}
                                                </span>
                                            )}
                                        </div>
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody>
                        {rowsData.map((row, rowIndex) => {
                            const isSelected = selectedBudget?.id === row.id;
                            return (
                                <tr
                                    key={row.id}
                                    onClick={() => onSelectBudget(row)}
                                    className={`
                                        border-b border-border/50 cursor-pointer transition-colors
                                        hover:bg-muted/30
                                        ${isSelected ? 'bg-accent/20' : ''}
                                        ${rowIndex % 2 === 0 ? '' : 'bg-muted/10'}
                                    `}
                                >
                                    {columns.map((col) => (
                                        <td
                                            key={`${row.id}-${col.key}`}
                                            className={`px-2 ${col.className || ''}`}
                                        >
                                            {col.render(row)}
                                        </td>
                                    ))}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Footer Summary */}
            <div className="sticky bottom-0 bg-muted/70 backdrop-blur-sm border-t border-border px-4 py-2">
                <p className="text-xs text-muted-foreground text-center">
                    Showing {budgetData.length} records
                </p>
            </div>
        </div>
    );
}
