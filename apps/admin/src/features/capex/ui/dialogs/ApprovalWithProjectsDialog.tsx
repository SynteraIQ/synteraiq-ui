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
} from '@synteraiq/design-system';
import { AlertCircle } from 'lucide-react';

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
  const isValid = totalSelected > 0; // Must have at least some allocation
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
              Review the initiator's budget allocation selections below. You can approve as-is or reject.
            </AlertDescription>
          </Alert>

          {/* Display Initiator's Selections */}
          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold mb-2">Initiator's Budget Allocation</h3>
              <p className="text-xs text-muted-foreground mb-3">
                The initiator has selected the following projects for budget allocation:
              </p>
            </div>

            {projectSelections.length > 0 ? (
              <div className="space-y-2">
                {projectSelections.map((selection) => (
                  <div key={selection.project_id} className="flex items-center justify-between p-3 border rounded-md bg-gray-50">
                    <div className="flex-1">
                      <p className="text-sm font-medium">{selection.project_name}</p>
                      <p className="text-xs text-muted-foreground">Project ID: {selection.project_id}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">₹{(selection.amount / 100000).toFixed(2)}L</p>
                    </div>
                  </div>
                ))}

                {/* Total */}
                <div className="flex items-center justify-between p-3 border-t-2 border-gray-300 pt-3 mt-2">
                  <p className="text-sm font-semibold">Total Allocation</p>
                  <p className="text-sm font-bold">₹{(totalSelected / 100000).toFixed(2)}L</p>
                </div>

                {/* Shortfall comparison */}
                <div className="text-xs text-muted-foreground">
                  Required: ₹{(shortfallAmount / 100000).toFixed(2)}L
                  {!isExactMatch && (
                    <span className="ml-2 text-orange-600 font-medium">
                      (Partial allocation - remaining will go to SPG)
                    </span>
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
          >
            {isSubmitting ? 'Submitting...' : isExactMatch ? `Approve & Allocate (Full)` : `Approve & Allocate (Partial)`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
