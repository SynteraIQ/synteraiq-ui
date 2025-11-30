/**
 * Internal Project Selector Component
 * 
 * Allows initiator to select projects from their department for internal cross-utilization.
 * Shows projects with available budget > 0.
 */

import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, Checkbox, Input, Label, Alert, AlertDescription } from '@synteraiq/design-system';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useFetchProjectsWithBudget } from '../../api/useFetchProjectsWithBudget';
import { useCurrencySymbol, useCurrencyUnit } from '@/src/features/platform/account/hooks/useAccountSettings';
import { getUnitMultiplier, normalizeDisplayUnit, getDisplayUnitSuffix } from '@/src/features/playbooks/capex/cross-utilization/utils/amount-utils';

export interface ProjectSelection {
  project_id: string;
  project_name: string;
  amount: number;
}

interface InternalProjectSelectorProps {
  departmentId: string;
  fiscalYear: number;
  requiredAmount: number;
  value: ProjectSelection[];
  onChange: (selections: ProjectSelection[]) => void;

  // Optional props for approval flow
  allowPartialSelection?: boolean;  // Allow selecting less than required amount
  showPartialWarning?: boolean;     // Show warning if partial selection
  title?: string;                   // Custom title
  description?: string;             // Custom description
  mode?: 'edit' | 'readonly';       // Default: 'edit'
}

export const InternalProjectSelector = ({
  departmentId,
  fiscalYear,
  requiredAmount,
  value: selections,
  onChange,
  allowPartialSelection = false,
  showPartialWarning = true,
  title = "Select Budget Sources (Same Department)",
  description,
  mode = 'edit'
}: InternalProjectSelectorProps) => {
  const params = useParams();
  const playbookSlug = (params?.playbookSlug as string) || 'capex';
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const currencySymbol = useCurrencySymbol();
  const accountCurrencyUnit = useCurrencyUnit();
  const normalizedCurrencyUnit = normalizeDisplayUnit(accountCurrencyUnit);
  const unitMultiplier = getUnitMultiplier(normalizedCurrencyUnit);
  const displayUnitSuffix = getDisplayUnitSuffix(normalizedCurrencyUnit);

  // Convert requiredAmount from absolute to currency units
  const requiredAmountInCurrency = useMemo(() => requiredAmount / unitMultiplier, [requiredAmount, unitMultiplier]);

  const { data: projects, isLoading } = useFetchProjectsWithBudget({
    playbookSlug,
    workspaceSlug,
    department_id: departmentId,
    fiscal_year: fiscalYear,
    enabled: !!departmentId && !!fiscalYear
  });

  const [localSelections, setLocalSelections] = useState<Map<string, ProjectSelection>>(() => {
    // Convert initial selections from absolute to currency units if needed
    const map = new Map<string, ProjectSelection>();
    selections.forEach((selection) => {
      // If amount is very large (> 1000), assume it's absolute and convert
      const amountInCurrency = selection.amount > 1000 ? selection.amount / unitMultiplier : selection.amount;
      map.set(selection.project_id, { ...selection, amount: amountInCurrency });
    });
    return map;
  });

  // Calculate total selected (all amounts in currency units)
  const totalSelected = Array.from(localSelections.values())
    .reduce((sum, sel) => sum + (sel.amount || 0), 0);

  const isValid = Math.abs(totalSelected - requiredAmountInCurrency) < 0.01; // Allow small floating point difference
  const isPartial = allowPartialSelection && totalSelected > 0 && totalSelected < requiredAmountInCurrency;
  const isReadOnly = mode === 'readonly';

  // Update parent when selections change
  useEffect(() => {
    onChange(Array.from(localSelections.values()));
  }, [localSelections, onChange]);

  const handleToggleProject = (projectId: string, projectName: string, totalAvailable: number) => {
    const newSelections = new Map(localSelections);

    if (newSelections.has(projectId)) {
      // Deselect
      newSelections.delete(projectId);
    } else {
      // Convert totalAvailable from absolute to currency units
      const totalAvailableInCurrency = totalAvailable / unitMultiplier;
      const remainingNeeded = requiredAmountInCurrency - totalSelected;
      const suggestedAmount = Math.min(totalAvailableInCurrency, remainingNeeded);

      newSelections.set(projectId, {
        project_id: projectId,
        project_name: projectName,
        amount: suggestedAmount // Store in currency units
      });
    }

    setLocalSelections(newSelections);
  };

  const handleAmountChange = (projectId: string, newAmount: number) => {
    const newSelections = new Map(localSelections);
    const selection = newSelections.get(projectId);
    
    if (selection) {
      newSelections.set(projectId, {
        ...selection,
        amount: newAmount
      });
      setLocalSelections(newSelections);
    }
  };

  // Format currency unit amount for display
  const formatAmount = (currencyValue: number): string => {
    return `${currencySymbol}${currencyValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}${displayUnitSuffix}`;
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Loading projects...</CardTitle>
        </CardHeader>
      </Card>
    );
  }

  // If no projects, show empty state but don't block (removed validation check)
  if (!projects || projects.length === 0) {
    return (
      <Card className="border-blue-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">
            Select Budget Sources (Same Department)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-muted-foreground">
            No projects with available budget found in your department.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-blue-200">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">
              {title}
            </CardTitle>
            {description && (
              <p className="text-xs text-muted-foreground mt-1">{description}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              Total: {formatAmount(totalSelected)} / {formatAmount(requiredAmountInCurrency)}
            </span>
            {isValid ? (
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            ) : isPartial ? (
              <XCircle className="h-4 w-4 text-orange-600" />
            ) : (
              <XCircle className="h-4 w-4 text-red-600" />
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-2">
        {projects.map((project) => {
          const isSelected = localSelections.has(project.id);
          const selection = localSelections.get(project.id);
          
          return (
            <div
              key={project.id}
              className={`p-3 rounded-md border transition-colors ${
                isSelected
                  ? 'border-blue-300 bg-blue-50/50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <Checkbox
                  id={`project-${project.id}`}
                  checked={isSelected}
                  onCheckedChange={() =>
                    handleToggleProject(project.id, project.name, project.total_available)
                  }
                  disabled={isReadOnly}
                  className="mt-1"
                />

                <div className="flex-1">
                  <Label
                    htmlFor={`project-${project.id}`}
                    className={`font-medium text-sm ${isReadOnly ? 'cursor-default' : 'cursor-pointer'}`}
                  >
                    {project.name}
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {project.project_no} • Available: {project.total_available_display || `${currencySymbol}0`}
                  </p>

                  {isSelected && (
                    <div className="mt-2 flex items-center gap-2">
                      <Label htmlFor={`amount-${project.id}`} className="text-xs text-muted-foreground">
                        Allocate:
                      </Label>
                      <Input
                        id={`amount-${project.id}`}
                        type="number"
                        value={selection?.amount || 0}
                        onChange={(e) => handleAmountChange(project.id, parseFloat(e.target.value) || 0)}
                        max={project.total_available ? project.total_available / unitMultiplier : undefined}
                        disabled={isReadOnly}
                        className="h-8 w-32 text-sm"
                        placeholder="Amount"
                      />
                      <span className="text-xs text-muted-foreground">
                        (max: {project.total_available_display || formatAmount((project.total_available || 0) / unitMultiplier)})
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        
        {!isValid && !isReadOnly && (
          <Alert variant="default" className={`mt-3 ${isPartial && showPartialWarning ? 'border-orange-200 bg-orange-50' : ''}`}>
            <AlertDescription className="text-xs">
              {isPartial && showPartialWarning ? (
                <>
                  ⚠️ Partial allocation - Remaining {formatAmount(requiredAmountInCurrency - totalSelected)} will be routed to SPG
                </>
              ) : totalSelected < requiredAmountInCurrency ? (
                <>Still need {formatAmount(requiredAmountInCurrency - totalSelected)} more</>
              ) : (
                <>Selected {formatAmount(totalSelected - requiredAmountInCurrency)} too much</>
              )}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};

