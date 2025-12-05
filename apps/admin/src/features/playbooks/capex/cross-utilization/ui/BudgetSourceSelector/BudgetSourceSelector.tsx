/**
 * BudgetSourceSelector Component
 * 
 * Selectable budget source with amount input
 */

'use client';

import { useState } from 'react';
import { Checkbox, Input, Label } from '@synteraiq/design-system';
import { DollarSign, Folder, Building2 } from 'lucide-react';
import type { BudgetAllocation } from '../../model/types';
import { useCurrencySymbol, useCurrencyUnit } from '@/src/features/platform/account/hooks/useAccountSettings';
import {
  formatCrossUtilAmount,
  getDisplayUnitSuffix,
  getUnitMultiplier,
  normalizeDisplayUnit,
} from '../../utils/amount-utils';

interface BudgetSourceSelectorProps {
  budget: BudgetAllocation;
  allocatedAmount: number;
  onAllocate: (budgetId: string, amount: number) => void;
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
}: BudgetSourceSelectorProps) => {
  const currencySymbol = useCurrencySymbol();
  const normalizedUnit = normalizeDisplayUnit(useCurrencyUnit());
  const multiplier = getUnitMultiplier(normalizedUnit);
  const displayUnitSuffix = getDisplayUnitSuffix(normalizedUnit);

  // Convert between absolute and display values
  const toDisplayValue = (absolute: number) => {
    if (absolute === 0) return '';
    // Round to 4 decimal places to avoid floating-point precision display issues
    const displayValue = absolute / multiplier;
    const rounded = Math.round(displayValue * 10000) / 10000;
    return rounded.toString();
  };
  const toAbsoluteValue = (display: number) => display * multiplier;

  const [localAmount, setLocalAmount] = useState(toDisplayValue(allocatedAmount));
  const isSelected = allocatedAmount > 0;

  const Icon = entityIcons[budget.entity_type as keyof typeof entityIcons] || entityIcons.default;

  const handleCheckChange = (checked: boolean) => {
    if (checked) {
      // Just set to 0, let user enter the amount they want
      setLocalAmount('');
      onAllocate(budget.id, 0);
    } else {
      setLocalAmount('0');
      onAllocate(budget.id, 0);
    }
  };

  const handleAmountChange = (value: string) => {
    setLocalAmount(value);
    const displayAmount = parseFloat(value) || 0;
    const absoluteAmount = toAbsoluteValue(displayAmount);

    // No validation - let user enter any amount they want
    onAllocate(budget.id, absoluteAmount);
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
              Available:{' '}
              <span className="font-semibold text-foreground">
                {formatCrossUtilAmount({
                  absValue: budget.available_amount,
                  unit: normalizedUnit,
                  currencySymbol,
                })}
              </span>
            </div>
          </div>

          {/* Amount Input (only when selected) */}
          {isSelected && (
            <div className="space-y-1">
              <Label htmlFor={`amount-${budget.id}`} className="text-xs text-muted-foreground">
                Allocate Amount {displayUnitSuffix && `(${displayUnitSuffix})`}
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
                  placeholder="0"
                  min={0}
                  step="0.01"
                />
              </div>
              {parseFloat(localAmount) > 0 && (
                <p className="text-xs text-muted-foreground">
                  {formatCrossUtilAmount({
                    absValue: toAbsoluteValue(parseFloat(localAmount)),
                    unit: normalizedUnit,
                    currencySymbol,
                  })}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

