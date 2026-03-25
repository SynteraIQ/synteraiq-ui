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

// Use backend display values directly - no UI formatting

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
          Available: {budgetCheck.available_display || `${budgetCheck.available}`}
        </p>
      </div>
    );
  }

  // Insufficient budget - Show cross-util options
  return (
    <div className="col-span-2 space-y-4">
      <BudgetShortfallAlert
        shortfall={budgetCheck.shortfall}
        shortfallDisplay={budgetCheck.shortfall_display || `₹${budgetCheck.shortfall.toLocaleString('en-IN')}`}
        availableBudget={budgetCheck.available}
        availableBudgetDisplay={budgetCheck.available_display || `₹${budgetCheck.available.toLocaleString('en-IN')}`}
        requestedAmount={budgetCheck.required}
        requestedAmountDisplay={budgetCheck.required_display || `₹${budgetCheck.required.toLocaleString('en-IN')}`}
        crossUtilType={crossUtilType || 'none'}
        onCrossUtilTypeChange={onCrossUtilTypeChange}
        departmentId={departmentId}
      />

      {/* Show project selector for internal cross-util */}
      {crossUtilType === 'internal' && (
        <InternalProjectSelector
          departmentId={departmentId}
          fiscalYear={fiscalYear}
          requiredAmount={budgetCheck.shortfall * 100_000}
          value={initiatorSelections}
          onChange={onSelectionsChange}
        />
      )}
    </div>
  );
};

