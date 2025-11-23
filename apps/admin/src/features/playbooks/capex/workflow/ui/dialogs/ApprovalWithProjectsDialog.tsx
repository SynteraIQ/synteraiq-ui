/**
 * Approval With Projects Dialog
 *
 * Special dialog for HOD approval in cross-utilization flow.
 * Integrates InternalProjectSelector to allow HOD to select/edit
 * which projects to use for budget allocation.
 */

import { useState, useEffect } from 'react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Label,
  Textarea,
  Alert,
  AlertDescription,
  Input,
} from '@synteraiq/design-system';
import { AlertCircle, Pencil, X } from 'lucide-react';
import { useCurrencySymbol } from '@/src/features/platform/account/hooks/useAccountSettings';

export interface ProjectSelection {
  project_id: string;
  project_name: string;
  amount: number;
}

interface ApprovalWithProjectsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  stepId: string;
  proposalName?: string;

  // Cross-util specific
  departmentId: string;
  fiscalYear: number;
  shortfallAmount: number;
  initiatorSelections?: ProjectSelection[];

  isSubmitting?: boolean;
  onSubmit: (values: { comment?: string; project_selections: ProjectSelection[] }) => void;
}

export const ApprovalWithProjectsDialog = ({
  isOpen,
  onClose,
  stepId,
  proposalName,
  departmentId,
  fiscalYear,
  shortfallAmount,
  initiatorSelections = [],
  isSubmitting = false,
  onSubmit,
}: ApprovalWithProjectsDialogProps) => {
  const [comment, setComment] = useState('');
  const [projectSelections, setProjectSelections] = useState<ProjectSelection[]>(initiatorSelections);
  const currencySymbol = useCurrencySymbol();

  // Reset when dialog opens
  useEffect(() => {
    if (isOpen) {
      console.log('🔍 [ApprovalWithProjectsDialog] Opening with:', {
        departmentId,
        fiscalYear,
        shortfallAmount,
        initiatorSelections,
        initiatorSelectionsCount: initiatorSelections?.length || 0
      });
      setComment('');
      setProjectSelections(initiatorSelections);
    }
  }, [isOpen, initiatorSelections, departmentId, fiscalYear, shortfallAmount]);

  const handleSubmit = () => {
    if (projectSelections.length === 0) {
      return; // Don't submit without selections
    }

    onSubmit({
      comment: comment || undefined,
      project_selections: projectSelections,
    });
  };

  const totalSelected = projectSelections.reduce((sum, sel) => sum + sel.amount, 0);
  const isValid = totalSelected > 0 && totalSelected <= shortfallAmount; // Must have allocation and not exceed shortfall
  const isExactMatch = Math.abs(totalSelected - shortfallAmount) < 0.01;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold">
            Approve & Allocate Budget
          </DialogTitle>
          {proposalName && (
            <p className="text-sm text-muted-foreground mt-1">
              {proposalName}
            </p>
          )}
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 pt-4">
          {/* Info Alert */}
          <Alert className="bg-blue-50 border-blue-200">
            <AlertCircle className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-sm text-blue-800">
              Review and adjust the budget allocation amounts below. You can edit the amounts before approving.
            </AlertDescription>
          </Alert>

          {/* Display Initiator's Selections */}
          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
                <Pencil className="h-4 w-4 text-blue-600" />
                Budget Allocation (Editable)
              </h3>
              <p className="text-xs text-muted-foreground mb-3">
                Review and adjust the amounts as needed. Changes will be reflected in the approval.
              </p>
            </div>

            {projectSelections.length > 0 ? (
              <div className="space-y-2">
                {projectSelections.map((selection, index) => (
                  <div key={selection.project_id} className="flex items-center gap-2 p-3 border rounded-md bg-white hover:bg-gray-50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{selection.project_name}</p>
                      <p className="text-xs text-muted-foreground">Project ID: {selection.project_id.slice(0, 8)}...</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Label htmlFor={`amount-${index}`} className="text-xs text-muted-foreground whitespace-nowrap">
                        Amount (Lacs):
                      </Label>
                      <Input
                        id={`amount-${index}`}
                        type="number"
                        min="0"
                        step="0.01"
                        value={selection.amount}
                        onChange={(e) => {
                          const newAmount = parseFloat(e.target.value) || 0;
                          const updatedSelections = [...projectSelections];
                          updatedSelections[index] = {
                            ...selection,
                            amount: newAmount,
                          };
                          setProjectSelections(updatedSelections);
                        }}
                        className="w-32 h-9 text-sm text-right font-semibold"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const updatedSelections = projectSelections.filter((_, i) => i !== index);
                          setProjectSelections(updatedSelections);
                        }}
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                        title="Remove this project"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}

                {/* Total */}
                <div className="flex items-center justify-between p-3 border-t-2 border-gray-300 pt-3 mt-2 bg-gray-50">
                  <p className="text-sm font-semibold">Total Allocation</p>
                  <p className={`text-sm font-bold ${isExactMatch ? 'text-green-700' : 'text-orange-700'}`}>
                    {currencySymbol}{totalSelected}L
                  </p>
                </div>

                {/* Shortfall comparison */}
                <div className="space-y-2 p-3 bg-gray-50 rounded-md border">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Required Amount:</span>
                    <span className="font-semibold">{currencySymbol}{shortfallAmount}L</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Your Allocation:</span>
                    <span className={`font-semibold ${isExactMatch ? 'text-green-700' : 'text-orange-700'}`}>
                      {currencySymbol}{totalSelected}L
                    </span>
                  </div>
                  {!isExactMatch && totalSelected < shortfallAmount && (
                    <div className="flex items-center justify-between text-xs pt-2 border-t">
                      <span className="text-orange-700 font-medium">Remaining (will go to SPG):</span>
                      <span className="text-orange-700 font-bold">
                        {currencySymbol}{shortfallAmount - totalSelected}L
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-sm">
                  No project selections found from initiator.
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Comment Field */}
          <div className="space-y-2">
            <Label htmlFor="comment" className="text-sm">
              Comment (optional)
            </Label>
            <Textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add any notes about this allocation"
              rows={3}
              className="text-sm"
            />
          </div>
        </div>

        <DialogFooter className="pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
            className="h-9 text-sm"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!isValid || isSubmitting}
            className="h-9 text-sm"
            title={!isValid && totalSelected > shortfallAmount ? 'Total allocation exceeds required amount' : !isValid ? 'Please allocate at least some amount' : ''}
          >
            {isSubmitting ? 'Submitting...' : isExactMatch ? `Approve & Allocate (Full)` : totalSelected > 0 ? `Approve & Allocate (Partial)` : 'Approve & Allocate'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
