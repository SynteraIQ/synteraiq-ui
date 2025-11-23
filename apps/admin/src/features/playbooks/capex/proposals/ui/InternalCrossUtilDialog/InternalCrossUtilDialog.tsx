/**
 * Internal Cross-Utilization Dialog
 * 
 * Prompts user to select projects from their department when internal cross-util is needed.
 * Shows after user selects "Internal" cross-utilization type.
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
  Checkbox,
  Label,
  Alert,
  AlertDescription,
} from '@synteraiq/design-system';
import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { useCurrencySymbol } from '@/src/features/platform/account/hooks/useAccountSettings';

export interface InternalProjectSelection {
  project_id: string;
  project_name: string;
  amount: number;
}

interface AOPProject {
  id: string;
  name: string;  // Changed from project_name to match /projects endpoint
  project_no: string;
  total_available: number;  // Changed from available_budget
  total_available_display?: string;  // Changed from available_budget_display
  department_id?: string;
}

interface InternalCrossUtilDialogProps {
  isOpen: boolean;
  onClose: () => void;
  projects: AOPProject[]; // Pass filtered projects directly from parent
  shortfallAmount: number;
  onConfirm: (selections: InternalProjectSelection[]) => void;
}

export const InternalCrossUtilDialog = ({
  isOpen,
  onClose,
  projects,
  shortfallAmount,
  onConfirm,
}: InternalCrossUtilDialogProps) => {
  const currencySymbol = useCurrencySymbol();
  const [selections, setSelections] = useState<Map<string, InternalProjectSelection>>(new Map());

  console.log('🔍 Internal Dialog - Projects:', {
    projectsCount: projects?.length,
    projects,
    isOpen,
  });

  // Calculate totals
  const totalSelected = useMemo(() => {
    return Array.from(selections.values()).reduce((sum, sel) => sum + sel.amount, 0);
  }, [selections]);

  const remaining = shortfallAmount - totalSelected;
  const isComplete = Math.abs(remaining) < 0.01; // Allow small floating point difference
  const isValid = isComplete && totalSelected > 0;

  // Toggle project selection
  const handleToggle = (project: AOPProject) => {
    const newSelections = new Map(selections);
    
    if (newSelections.has(project.id)) {
      // Deselect
      newSelections.delete(project.id);
    } else {
      // Select with smart amount suggestion
      const remainingNeeded = shortfallAmount - totalSelected;
      const suggestedAmount = Math.min(project.total_available, remainingNeeded);

      newSelections.set(project.id, {
        project_id: project.id,
        project_name: project.name,
        amount: suggestedAmount,
      });
    }
    
    setSelections(newSelections);
  };

  // Update amount for a project
  const handleAmountChange = (projectId: string, newAmount: number) => {
    const newSelections = new Map(selections);
    const selection = newSelections.get(projectId);
    
    if (selection) {
      newSelections.set(projectId, {
        ...selection,
        amount: newAmount,
      });
      setSelections(newSelections);
    }
  };

  // Handle confirm
  const handleConfirm = () => {
    if (!isValid) return;
    
    const selectionsArray = Array.from(selections.values());
    onConfirm(selectionsArray);
    onClose();
  };

  // Handle cancel
  const handleCancel = () => {
    setSelections(new Map());
    onClose();
  };

  // Preview formatter for user input calculations (absolute values)
  // Backend provides absolute values, we format for display
  const previewAmount = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      notation: 'compact',
      maximumFractionDigits: 2
    }).format(amount);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold">
            Select Budget Sources (Internal)
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Select projects from your department to cover the budget shortfall
          </p>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 pt-4">
          {/* Summary Card */}
          <div className="bg-blue-50/50 border border-blue-200 p-4 rounded-md space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Shortfall to Cover:</span>
              <span className="text-lg font-bold text-blue-700">
                {previewAmount(shortfallAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Currently Selected:</span>
              <span className={`text-base font-semibold ${
                isComplete ? 'text-green-600' : remaining < 0 ? 'text-red-600' : 'text-orange-600'
              }`}>
                {previewAmount(totalSelected)}
              </span>
            </div>
            {!isComplete && (
              <div className="flex items-center justify-between text-sm pt-2 border-t border-blue-200">
                <span className="text-muted-foreground">
                  {remaining > 0 ? 'Still Need:' : 'Over by:'}
                </span>
                <span className={`font-semibold ${remaining > 0 ? 'text-orange-600' : 'text-red-600'}`}>
                  {previewAmount(Math.abs(remaining))}
                </span>
              </div>
            )}
          </div>

          {/* Status Message */}
          {isComplete && (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-sm text-green-800">
                Perfect! Your selections cover the full shortfall amount.
              </AlertDescription>
            </Alert>
          )}

          {/* Projects List */}
          {projects.length === 0 ? (
            <Alert variant="default" className="border-amber-200 bg-amber-50">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-sm text-amber-800">
                No other AOP projects found in the selected department.
                Please use External cross-utilization to request budget from other departments.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold">
                  Available Projects ({projects.length})
                </h3>
                {selections.size > 0 && (
                  <span className="text-xs text-muted-foreground">
                    {selections.size} selected
                  </span>
                )}
              </div>

              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                {projects.map((project) => {
                  const isSelected = selections.has(project.id);
                  const selection = selections.get(project.id);

                  return (
                    <div
                      key={project.id}
                      className={`p-3 rounded-lg border transition-all ${
                        isSelected
                          ? 'border-blue-300 bg-blue-50/50 shadow-sm'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50/50'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Checkbox
                          id={`project-${project.id}`}
                          checked={isSelected}
                          onCheckedChange={() => handleToggle(project)}
                          className="mt-1"
                        />

                        <div className="flex-1 min-w-0">
                          <Label
                            htmlFor={`project-${project.id}`}
                            className="font-medium text-sm cursor-pointer block"
                          >
                            {project.name}
                          </Label>
                          <div className="flex items-center gap-3 mt-0.5">
                            <span className="text-xs text-muted-foreground">
                              {project.project_no}
                            </span>
                            <span className="text-xs font-medium text-green-700">
                              Available: {project.total_available_display || `${currencySymbol}0`}
                            </span>
                          </div>

                          {/* Amount Input - Only show when selected */}
                          {isSelected && (
                            <div className="mt-3 flex items-center gap-2">
                              <Label className="text-xs text-muted-foreground whitespace-nowrap">
                                Allocate:
                              </Label>
                              <Input
                                type="number"
                                value={selection?.amount || 0}
                                onChange={(e) => handleAmountChange(project.id, parseFloat(e.target.value) || 0)}
                                min={0}
                                max={project.total_available}
                                step={0.1}
                                className="h-8 w-28 text-sm"
                                placeholder="0.0"
                              />
                              <span className="text-xs text-muted-foreground">
                                L (max: {project.total_available_display || `${currencySymbol}0`})
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="pt-4 border-t">
          <Button
            variant="outline"
            onClick={handleCancel}
            className="h-9 text-sm"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!isValid}
            className="h-9 text-sm"
          >
            {isValid ? (
              `Confirm Selections (${previewAmount(totalSelected)})`
            ) : (
              `Select Projects (${previewAmount(totalSelected)} / ${previewAmount(shortfallAmount)})`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

