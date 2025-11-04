/**
 * Budget Check Section
 * 
 * Wrapper component that handles budget checking and shows cross-util UI.
 * Shows BudgetShortfallAlert and InternalProjectSelector conditionally.
 */

import { useCheckBudget } from '../api/useCheckBudget';
import { BudgetShortfallAlert } from './BudgetShortfallAlert';
import { InternalProjectSelector, ProjectSelection } from './InternalProjectSelector/InternalProjectSelector';
import { Loader2 } from 'lucide-react';

export type { ProjectSelection };

interface BudgetCheckSectionProps {
  departmentId: string;
  fiscalYear: number;
  amount: number;
  crossUtilType?: 'internal' | 'external' | 'none';
  onCrossUtilTypeChange: (type: 'internal' | 'external' | 'none') => void;
  initiatorSelections: ProjectSelection[];
  onSelectionsChange: (selections: ProjectSelection[]) => void;
}

// Preview formatter for amounts (absolute values)
const previewAmount = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    notation: 'compact',
    maximumFractionDigits: 2
  }).format(amount);
};

export const BudgetCheckSection = ({
  departmentId,
  fiscalYear,
  amount,
  crossUtilType,
  onCrossUtilTypeChange,
  initiatorSelections,
  onSelectionsChange
}: BudgetCheckSectionProps) => {
  
  // Check budget availability
  const { data: budgetCheck, isLoading } = useCheckBudget({
    department_id: departmentId,
    fiscal_year: fiscalYear,
    amount: amount,
    enabled: !!departmentId && amount > 0
  });

  // Loading state
  if (isLoading) {
    return (
      <div className="col-span-2 flex items-center justify-center py-4 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin mr-2" />
        Checking budget availability...
      </div>
    );
  }

  // No budget check result yet
  if (!budgetCheck) {
    return null;
  }

  // Sufficient budget - No cross-util needed
  if (budgetCheck.has_sufficient) {
    return (
      <div className="col-span-2 p-3 rounded-md bg-green-50 border border-green-200">
        <p className="text-sm text-green-800 font-medium">
          ✅ Sufficient budget available - No cross-utilization needed
        </p>
        <p className="text-xs text-green-700 mt-1">
          Available: {previewAmount(budgetCheck.available)}
        </p>
      </div>
    );
  }

  // Insufficient budget - Show cross-util options
  return (
    <div className="col-span-2 space-y-4">
      <BudgetShortfallAlert
        shortfall={budgetCheck.shortfall}
        availableBudget={budgetCheck.available}
        requestedAmount={budgetCheck.required}
        crossUtilType={crossUtilType || 'none'}
        onCrossUtilTypeChange={onCrossUtilTypeChange}
        departmentId={departmentId}
      />

      {/* Show project selector for internal cross-util */}
      {crossUtilType === 'internal' && (
        <InternalProjectSelector
          departmentId={departmentId}
          fiscalYear={fiscalYear}
          requiredAmount={budgetCheck.shortfall}
          value={initiatorSelections}
          onChange={onSelectionsChange}
        />
      )}
    </div>
  );
};

