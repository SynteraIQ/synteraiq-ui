/**
 * Budget Shortfall Alert Component
 * 
 * Shows when proposal amount exceeds available budget.
 * Lets user choose internal vs external cross-utilization.
 */

import { Alert, AlertTitle, AlertDescription, RadioGroup, RadioGroupItem, Label } from '@synteraiq/design-system';
import { AlertCircle } from 'lucide-react';

interface BudgetShortfallAlertProps {
  shortfall: number;
  available: number;
  required: number;
  selectedType?: 'internal' | 'external' | 'none';
  onTypeChange: (type: 'internal' | 'external') => void;
}

export const BudgetShortfallAlert = ({
  shortfall,
  available,
  required,
  selectedType,
  onTypeChange
}: BudgetShortfallAlertProps) => {
  const formatAmount = (amount: number) => {
    return `₹${(amount / 100000).toFixed(2)}L`;
  };

  return (
    <Alert variant="default" className="border-orange-200 bg-orange-50/50">
      <AlertCircle className="h-4 w-4 text-orange-600" />
      <AlertTitle className="text-orange-900">Budget Shortfall Detected</AlertTitle>
      <AlertDescription className="space-y-4">
        <div className="text-sm text-orange-800">
          <div className="grid grid-cols-3 gap-2 mt-2">
            <div>
              <span className="font-medium">Required:</span>
              <div className="text-base font-semibold">{formatAmount(required)}</div>
            </div>
            <div>
              <span className="font-medium">Available:</span>
              <div className="text-base font-semibold">{formatAmount(available)}</div>
            </div>
            <div>
              <span className="font-medium">Shortfall:</span>
              <div className="text-base font-semibold text-orange-600">{formatAmount(shortfall)}</div>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-orange-200">
          <Label className="text-sm font-semibold text-orange-900 mb-3 block">
            Cross-Utilization Required - Select Type:
          </Label>
          
          <RadioGroup 
            value={selectedType || 'none'} 
            onValueChange={(value) => onTypeChange(value as 'internal' | 'external')}
            className="space-y-3"
          >
            <div className="flex items-start space-x-3 p-3 rounded-md border border-orange-200 bg-white hover:border-orange-300 transition-colors">
              <RadioGroupItem value="internal" id="internal" className="mt-0.5" />
              <div className="flex-1">
                <Label htmlFor="internal" className="font-medium text-sm cursor-pointer">
                  Internal (Same Department)
                </Label>
                <p className="text-xs text-muted-foreground mt-1">
                  You will select projects from your department. HOD will review your selections.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3 rounded-md border border-orange-200 bg-white hover:border-orange-300 transition-colors">
              <RadioGroupItem value="external" id="external" className="mt-0.5" />
              <div className="flex-1">
                <Label htmlFor="external" className="font-medium text-sm cursor-pointer">
                  External (Other Departments)
                </Label>
                <p className="text-xs text-muted-foreground mt-1">
                  HOD will select projects from any department. SPG approval required.
                </p>
              </div>
            </div>
          </RadioGroup>
        </div>
      </AlertDescription>
    </Alert>
  );
};

