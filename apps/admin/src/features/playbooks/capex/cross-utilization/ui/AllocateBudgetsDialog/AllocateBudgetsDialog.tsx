/**
 * AllocateBudgetsDialog Component
 * 
 * Complex dialog for allocating budgets from multiple sources
 */

'use client';

import { useState, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Button,
  Input,
} from '@synteraiq/design-system';
import { Search, CheckCircle, AlertCircle } from 'lucide-react';
import { useFetchAvailableBudgets } from '../../api/useFetchAvailableBudgets';
import { useAllocateBudgets } from '../../api/useAllocateBudgets';
import { BudgetSourceSelector } from '../BudgetSourceSelector/BudgetSourceSelector';
import type { CrossUtilizationRequest, BudgetAllocation } from '../../model/types';
import { useCurrencySymbol } from '@/src/features/platform/account/hooks/useAccountSettings';
import { formatCrossUtilAmount } from '../../utils/amount-utils';

interface AllocateBudgetsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  request: CrossUtilizationRequest;
  onSuccess?: () => void;
}

export const AllocateBudgetsDialog = ({
  isOpen,
  onClose,
  request,
  onSuccess,
}: AllocateBudgetsDialogProps) => {
  const currencySymbol = useCurrencySymbol();
  const [searchQuery, setSearchQuery] = useState('');
  const [allocations, setAllocations] = useState<Record<string, number>>({});

  // Fetch available budgets
  const { data: budgets = [], isLoading } = useFetchAvailableBudgets({
    filters: {
      workspace_id: request.workspace_id,
      min_available: 1000, // At least {currencySymbol}1,000 available
    },
    enabled: isOpen,
  });

  // Allocate mutation
  const allocateMutation = useAllocateBudgets(request.id);

  // Calculate totals
  const { totalAllocated, remaining, isComplete, isValid } = useMemo(() => {
    const total = Object.values(allocations).reduce((sum, amount) => sum + amount, 0);
    const rem = request.requested_amount - request.total_allocated - total;
    const complete = rem === 0 && total > 0;
    // Allow any amount - just require that user has allocated something
    const valid = total > 0;

    return {
      totalAllocated: total,
      remaining: rem,
      isComplete: complete,
      isValid: valid,
    };
  }, [allocations, request.requested_amount, request.total_allocated]);

  // Filter budgets by search
  const filteredBudgets = useMemo(() => {
    if (!searchQuery) return budgets;

    const query = searchQuery.toLowerCase();
    return budgets.filter(
      (budget: BudgetAllocation) =>
        budget.entity_name.toLowerCase().includes(query) ||
        budget.entity_code?.toLowerCase().includes(query) ||
        budget.entity_type.toLowerCase().includes(query)
    );
  }, [budgets, searchQuery]);

  // Handle allocation change
  const handleAllocate = (budgetId: string, amount: number) => {
    setAllocations((prev) => {
      if (amount === 0) {
        const { [budgetId]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [budgetId]: amount };
    });
  };

  // Handle submit
  const handleSubmit = async () => {
    if (!isValid) return;

    try {
      const allocationsList = Object.entries(allocations)
        .filter(([_, amount]) => amount > 0)
        .map(([donor_budget_id, allocated_amount]) => ({
          donor_budget_id,
          allocated_amount,
        }));

      await allocateMutation.mutateAsync({
        allocations: allocationsList,
      });

      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Failed to allocate budgets:', error);
    }
  };

  // Calculate progress percentage
  const progressPercentage = request.requested_amount > 0
    ? ((request.total_allocated + totalAllocated) / request.requested_amount) * 100
    : 0;

  const requestedLabel = formatCrossUtilAmount({
    displayValue: request.requested_amount_display_value,
    absValue: request.requested_amount,
    unit: request.requested_amount_currency_unit,
    currencySymbol,
  });
  const alreadyAllocatedLabel = formatCrossUtilAmount({
    displayValue: request.total_allocated_display_value,
    absValue: request.total_allocated,
    unit: request.total_allocated_currency_unit ?? request.requested_amount_currency_unit,
    currencySymbol,
  });
  const thisAllocationLabel = formatCrossUtilAmount({
    absValue: totalAllocated,
    unit: request.requested_amount_currency_unit,
    currencySymbol,
  });
  const remainingLabel = formatCrossUtilAmount({
    absValue: remaining,
    unit: request.requested_amount_currency_unit,
    currencySymbol,
  });
  const remainingAbsLabel = formatCrossUtilAmount({
    absValue: Math.abs(remaining),
    unit: request.requested_amount_currency_unit,
    currencySymbol,
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold">Allocate Budgets</DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 pt-4">
          {/* Request Summary */}
          <div className="bg-purple-50/50 border border-purple-200 p-4 rounded-md space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Request Amount:</span>
              <span className="text-base font-semibold">{requestedLabel}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Already Allocated:</span>
              <span className="text-sm font-medium">{alreadyAllocatedLabel}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">This Allocation:</span>
              <span className="text-sm font-semibold text-purple-700">
                {thisAllocationLabel}
              </span>
            </div>
            <div className="border-t border-purple-200 pt-2 mt-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Remaining:</span>
                <span className={`text-base font-bold ${
                  remaining === 0 ? 'text-green-600' : remaining < 0 ? 'text-destructive' : 'text-foreground'
                }`}>
                  {remainingLabel}
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5 mt-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Allocation Progress</span>
                <span>{progressPercentage.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-purple-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all ${
                    progressPercentage >= 100 ? 'bg-green-600' : 'bg-purple-600'
                  }`}
                  style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                />
              </div>
            </div>

            {/* Status Message */}
            <div className="flex items-center gap-2 text-sm mt-2">
              {isComplete ? (
                <>
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-green-700 font-medium">Fully allocated!</span>
                </>
              ) : remaining < 0 ? (
                <>
                  <AlertCircle className="h-4 w-4 text-destructive" />
                  <span className="text-destructive font-medium">
                    Over-allocated by {remainingAbsLabel}
                  </span>
                </>
              ) : totalAllocated > 0 ? (
                <>
                  <AlertCircle className="h-4 w-4 text-orange-600" />
                  <span className="text-orange-700 font-medium">
                    Still need {remainingAbsLabel}
                  </span>
                </>
              ) : null}
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              className="h-9 pl-9"
              placeholder="Search budget sources..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Budget Sources */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                Available Budget Sources ({filteredBudgets.length})
              </h3>
              {Object.keys(allocations).length > 0 && (
                <span className="text-xs text-muted-foreground">
                  {Object.keys(allocations).length} selected
                </span>
              )}
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center h-32">
                <div className="text-sm text-muted-foreground">Loading budgets...</div>
              </div>
            ) : filteredBudgets.length === 0 ? (
              <div className="flex items-center justify-center h-32 border border-dashed border-gray-200 rounded-md">
                <div className="text-sm text-muted-foreground">No budget sources found</div>
              </div>
            ) : (
              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                {filteredBudgets.map((budget: BudgetAllocation) => (
                  <BudgetSourceSelector
                    key={budget.id}
                    budget={budget}
                    allocatedAmount={allocations[budget.id] || 0}
                    onAllocate={handleAllocate}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Summary */}
          {Object.keys(allocations).length > 0 && (
            <div className="bg-muted/50 p-3 rounded-md space-y-1">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Selected Allocations ({Object.keys(allocations).length})
              </div>
              {Object.entries(allocations).map(([budgetId, amount]) => {
                const budget = budgets.find((b: BudgetAllocation) => b.id === budgetId);
                if (!budget) return null;

                return (
                  <div key={budgetId} className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground truncate">{budget.entity_name}</span>
                    <span className="font-semibold">
                      {formatCrossUtilAmount({
                        absValue: amount,
                        unit: request.requested_amount_currency_unit,
                        currencySymbol,
                      })}
                    </span>
                  </div>
                );
              })}
              <div className="border-t border-border pt-2 mt-2 flex items-center justify-between">
                <span className="font-semibold">Total:</span>
                <span className="text-base font-bold">
                  {thisAllocationLabel}
                </span>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="pt-4 border-t">
          <Button
            variant="outline"
            className="h-9 text-sm"
            onClick={onClose}
            disabled={allocateMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            className="h-9 text-sm"
            onClick={handleSubmit}
            disabled={!isValid || allocateMutation.isPending}
          >
            {allocateMutation.isPending ? 'Allocating...' : `Allocate ${thisAllocationLabel}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

