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
import { InternalProjectSelector, ProjectSelection } from '../../proposals/ui/InternalProjectSelector/InternalProjectSelector';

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
              Select projects from your department to allocate budget. You can approve with partial allocation (remaining will go to SPG) or cover the full shortfall.
            </AlertDescription>
          </Alert>

          {/* Project Selector */}
          <InternalProjectSelector
            departmentId={departmentId}
            fiscalYear={fiscalYear}
            requiredAmount={shortfallAmount}
            value={projectSelections}
            onChange={setProjectSelections}
            allowPartialSelection={true}
            showPartialWarning={true}
            title="Select Budget Sources"
            description="Choose which projects to allocate budget from"
          />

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
