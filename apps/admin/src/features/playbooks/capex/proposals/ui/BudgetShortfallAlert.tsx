/**
 * Budget Shortfall Alert Component
 * 
 * Shows a client-side alert when proposal amount exceeds selected AOP project's budget.
 * Displays cross-utilization option selector.
 */

import { Alert, AlertDescription, AlertTitle, Label, RadioGroup, RadioGroupItem } from '@synteraiq/design-system';
import { AlertCircle, ArrowRightLeft } from 'lucide-react';

interface BudgetShortfallAlertProps {
  availableBudget: number;
  availableBudgetDisplay?: string; // Backend-formatted display value
  requestedAmount: number;
  requestedAmountDisplay?: string; // Backend-formatted display value
  shortfall: number;
  shortfallDisplay?: string; // Backend-formatted display value
  crossUtilType: 'none' | 'internal' | 'external';
  onCrossUtilTypeChange: (type: 'none' | 'internal' | 'external') => void;
  onInternalSelected?: () => void; // Callback to open dialog
  departmentId?: string; // For validation
}

export const BudgetShortfallAlert = ({
  availableBudget,
  availableBudgetDisplay,
  requestedAmount,
  requestedAmountDisplay,
  shortfall,
  shortfallDisplay,
  crossUtilType,
  onCrossUtilTypeChange,
  onInternalSelected,
  departmentId,
}: BudgetShortfallAlertProps) => {
  // Use backend display values directly - no UI formatting
  const getDisplayValue = (value: number, display?: string): string => {
    return display || `${value}`;
  };

  return (
    <Alert variant="destructive" className="border-amber-200 bg-amber-50">
      <AlertCircle className="h-4 w-4 text-amber-600" />
      <AlertTitle className="text-amber-900 text-sm font-semibold">Budget Shortfall Detected</AlertTitle>
      <AlertDescription className="text-amber-800 text-xs space-y-3 mt-2">
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div>
            <div className="text-amber-600 font-medium">Available Budget</div>
            <div className="font-semibold">{getDisplayValue(availableBudget, availableBudgetDisplay)}</div>
          </div>
          <div>
            <div className="text-amber-600 font-medium">Requested Amount</div>
            <div className="font-semibold">{getDisplayValue(requestedAmount, requestedAmountDisplay)}</div>
          </div>
          <div>
            <div className="text-red-600 font-medium">Shortfall</div>
            <div className="font-semibold text-red-700">{getDisplayValue(shortfall, shortfallDisplay)}</div>
          </div>
        </div>

        <div className="border-t border-amber-200 pt-3">
          <div className="flex items-center gap-2 mb-3">
            <ArrowRightLeft className="h-4 w-4 text-amber-600" />
            <Label className="text-xs font-semibold text-amber-900">Cross-Utilization Required</Label>
          </div>
          <p className="text-xs text-amber-700 mb-3">
            The requested amount exceeds the available budget. Please select a cross-utilization option:
          </p>
          <RadioGroup
            value={crossUtilType}
            onValueChange={(value) => {
              const newType = value as 'none' | 'internal' | 'external';
              onCrossUtilTypeChange(newType);
              
              // If internal is selected, validate department and trigger dialog
              if (newType === 'internal') {
                if (!departmentId) {
                  // Show error - department not selected
                  alert('Please select a department first before choosing internal cross-utilization');
                  onCrossUtilTypeChange('none'); // Reset
                  return;
                }
                
                if (onInternalSelected) {
                  onInternalSelected();
                }
              }
            }}
            className="flex gap-4"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem 
                value="internal" 
                id="cross-util-internal" 
                className="h-4 w-4"
                disabled={!departmentId}
              />
              <Label 
                htmlFor="cross-util-internal" 
                className={`text-xs font-normal cursor-pointer ${
                  !departmentId ? 'text-muted-foreground' : 'text-amber-900'
                }`}
              >
                Internal - Use budget from other projects in my department
                {!departmentId && <span className="text-red-600 ml-1">*</span>}
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="external" id="cross-util-external" className="h-4 w-4" />
              <Label htmlFor="cross-util-external" className="text-xs font-normal text-amber-900 cursor-pointer">
                External - Request budget from other departments
              </Label>
            </div>
          </RadioGroup>
          
          {!departmentId && (
            <div className="mt-3 text-xs text-amber-700 bg-amber-100/50 p-2 rounded">
              ℹ️ Please select a <strong>Department</strong> above to enable internal cross-utilization
            </div>
          )}
        </div>
      </AlertDescription>
    </Alert>
  );
};

