/**
 * BudgetSourceSelector Component
 * 
 * Selectable budget source with amount input
 */

'use client';

import { useState } from 'react';
import { Checkbox, Input, Label } from '@synteraiq/design-system';
import { DollarSign, Folder, Building2 } from 'lucide-react';
import { formatCurrency } from '@/src/shared/utils/format';
import type { BudgetAllocation } from '../../model/types';
import { useCurrencySymbol } from '@/src/shared/hooks/useAccountSettings';

interface BudgetSourceSelectorProps {
  budget: BudgetAllocation;
  allocatedAmount: number;
  onAllocate: (budgetId: string, amount: number) => void;
  maxAmount?: number;
}

const entityIcons = {
  CapExProposal: DollarSign,
  Project: Folder,
  Department: Building2,
  Workspace: Building2,
  default: DollarSign,
};

export const BudgetSourceSelector = ({
  budget,
  allocatedAmount,
  onAllocate,
  maxAmount,
}: BudgetSourceSelectorProps) => {
  const currencySymbol = useCurrencySymbol();
  const [localAmount, setLocalAmount] = useState(allocatedAmount.toString());
  const isSelected = allocatedAmount > 0;

  const Icon = entityIcons[budget.entity_type as keyof typeof entityIcons] || entityIcons.default;

  const handleCheckChange = (checked: boolean) => {
    if (checked) {
      // Auto-fill with available or max needed
      const autoAmount = maxAmount
        ? Math.min(budget.available_amount, maxAmount)
        : budget.available_amount;
      setLocalAmount(autoAmount.toString());
      onAllocate(budget.id, autoAmount);
    } else {
      setLocalAmount('0');
      onAllocate(budget.id, 0);
    }
  };

  const handleAmountChange = (value: string) => {
    setLocalAmount(value);
    const amount = parseFloat(value) || 0;
    
    // Validate: cannot exceed available
    const validAmount = Math.min(amount, budget.available_amount);
    if (amount !== validAmount) {
      setLocalAmount(validAmount.toString());
      onAllocate(budget.id, validAmount);
    } else {
      onAllocate(budget.id, amount);
    }
  };

  return (
    <div
      className={`p-3 rounded-md border transition-colors ${
        isSelected
          ? 'bg-purple-50/50 border-purple-200'
          : 'bg-white border-gray-200 hover:bg-gray-50'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <Checkbox
          checked={isSelected}
          onCheckedChange={handleCheckChange}
          className="mt-0.5"
        />

        {/* Content */}
        <div className="flex-1 space-y-2">
          {/* Header */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 flex-1">
              <Icon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate">{budget.entity_name}</div>
                {budget.entity_code && (
                  <div className="text-xs text-muted-foreground font-mono">
                    {budget.entity_code}
                  </div>
                )}
              </div>
            </div>
            <div className="text-sm text-muted-foreground whitespace-nowrap">
              Available: <span className="font-semibold text-foreground">
                {formatCurrency(budget.available_amount)}
              </span>
            </div>
          </div>

          {/* Amount Input (only when selected) */}
          {isSelected && (
            <div className="space-y-1">
              <Label htmlFor={`amount-${budget.id}`} className="text-xs text-muted-foreground">
                Allocate Amount
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                  {currencySymbol}
                </span>
                <Input
                  id={`amount-${budget.id}`}
                  type="number"
                  className="h-9 pl-7"
                  value={localAmount}
                  onChange={(e) => handleAmountChange(e.target.value)}
                  max={budget.available_amount}
                  min={0}
                />
              </div>
              {parseFloat(localAmount) > 0 && (
                <p className="text-xs text-muted-foreground">
                  {formatCurrency(parseFloat(localAmount))}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

