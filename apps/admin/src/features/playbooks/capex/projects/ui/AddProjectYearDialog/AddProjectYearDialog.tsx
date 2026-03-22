/**
 * AddProjectYearDialog Component
 *
 * Dialog for adding a new fiscal year allocation to an existing project
 */

'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Button,
  Input,
  Label,
} from '@synteraiq/design-system';
import { useAddProjectYear } from '../../api/useAddProjectYear';
import {
  lakhsFormToRupees,
  parseLakhsInput,
  MAX_LAKHS,
} from '../../utils/aopAmountLakhs';

export interface AddProjectYearResult {
  fiscal_year: number;
  /** Planned amount in absolute ₹ (same as API / DB) */
  planned: number;
  approved?: number;
  actuals_till_date?: number;
  estimate?: number;
  likely?: number;
}

interface AddProjectYearDialogProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  existingYears?: number[]; // List of existing fiscal years to prevent duplicates
  /** Called when year is added; optional newYear payload for callers that need to update local state */
  onSuccess?: (newYear?: AddProjectYearResult) => void;
  /** Current fiscal year from backend metadata (single source of truth) */
  currentFiscalYear: number;
}

export const AddProjectYearDialog = ({
  isOpen,
  onClose,
  projectId,
  existingYears = [],
  onSuccess,
  currentFiscalYear,
}: AddProjectYearDialogProps) => {
  const addYearMutation = useAddProjectYear();

  const [fiscalYear, setFiscalYear] = useState<number>(currentFiscalYear);
  const [planned, setPlanned] = useState<number | undefined>(undefined);
  const [approved, setApproved] = useState<number>(0);
  const [actualsTillDate, setActualsTillDate] = useState<number>(0);
  const [estimate, setEstimate] = useState<number>(0);
  const [likely, setLikely] = useState<number>(0);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!fiscalYear || fiscalYear < 2020 || fiscalYear > 2050) {
      newErrors.fiscal_year = 'Valid fiscal year (2020-2050) is required';
    }

    if (existingYears.includes(fiscalYear)) {
      newErrors.fiscal_year = `FY${fiscalYear} already exists for this project`;
    }

    if (planned === undefined) {
      newErrors.planned = 'Enter planned amount (lakhs)';
    } else if (planned < 0) {
      newErrors.planned = 'Planned amount must be >= 0';
    } else if (planned > MAX_LAKHS) {
      newErrors.planned = `Planned must be at most ${MAX_LAKHS.toLocaleString('en-IN')} L`;
    }

    if (approved < 0) {
      newErrors.approved = 'Approved amount must be >= 0';
    }

    if (actualsTillDate < 0) {
      newErrors.actuals_till_date = 'Actuals must be >= 0';
    }

    if (estimate < 0) {
      newErrors.estimate = 'Estimate must be >= 0';
    }

    if (likely < 0) {
      newErrors.likely = 'Likely amount must be >= 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) {
      return;
    }

    try {
      const plannedRupees = lakhsFormToRupees(planned ?? 0);
      await addYearMutation.mutateAsync({
        projectId,
        data: {
          fiscal_year: fiscalYear,
          planned: plannedRupees,
          approved,
          actuals_till_date: actualsTillDate,
          estimate,
          likely,
        },
      });

      const newYear: AddProjectYearResult = {
        fiscal_year: fiscalYear,
        planned: plannedRupees,
        approved,
        actuals_till_date: actualsTillDate,
        estimate,
        likely,
      };
      handleClose();
      onSuccess?.(newYear);
    } catch (error) {
      console.error('Failed to add project year:', error);
    }
  };

  const handleClose = () => {
    if (addYearMutation.isPending) return;

    setFiscalYear(currentFiscalYear);
    setPlanned(undefined);
    setApproved(0);
    setActualsTillDate(0);
    setEstimate(0);
    setLikely(0);
    setErrors({});
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold">Add Project Year</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          <div>
            <Label htmlFor="fiscal_year">Fiscal Year *</Label>
            <Input
              id="fiscal_year"
              type="number"
              value={fiscalYear || ''}
              onChange={(e) => {
                const value = parseInt(e.target.value) || 0;
                setFiscalYear(value);
                if (errors.fiscal_year) {
                  setErrors(prev => {
                    const next = { ...prev };
                    delete next.fiscal_year;
                    return next;
                  });
                }
              }}
              placeholder={currentFiscalYear?.toString() || ''}
              className="h-9 text-sm"
              min={2020}
              max={2050}
            />
            {errors.fiscal_year && (
              <p className="text-[11px] text-destructive mt-1">{errors.fiscal_year}</p>
            )}
          </div>

          <div>
            <Label htmlFor="planned">Planned (L) *</Label>
            <Input
              id="planned"
              type="number"
              step="0.01"
              value={planned === undefined ? '' : planned}
              onChange={(e) => {
                const raw = e.target.value;
                if (raw === '') {
                  setPlanned(undefined);
                } else {
                  const num = parseLakhsInput(raw);
                  setPlanned(num);
                }
                if (errors.planned) {
                  setErrors(prev => {
                    const next = { ...prev };
                    delete next.planned;
                    return next;
                  });
                }
              }}
              className="h-9 text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-inner-spin-button]:m-0"
              min={0}
              max={MAX_LAKHS}
              placeholder="0"
            />
            {errors.planned && (
              <p className="text-[11px] text-destructive mt-1">{errors.planned}</p>
            )}
          </div>

          <p className="text-[11px] text-muted-foreground">
            Approved, Actuals till date, Estimate, and Likely are in <span className="font-medium">absolute rupees (₹)</span>, not lakhs.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="approved">Approved (₹)</Label>
              <Input
                id="approved"
                type="number"
                value={approved || ''}
                onChange={(e) => {
                  const value = parseFloat(e.target.value) || 0;
                  setApproved(value);
                  if (errors.approved) {
                    setErrors(prev => {
                      const next = { ...prev };
                      delete next.approved;
                      return next;
                    });
                  }
                }}
                placeholder="0"
                className="h-9 text-sm"
                min={0}
                step="0.01"
              />
              {errors.approved && (
                <p className="text-[11px] text-destructive mt-1">{errors.approved}</p>
              )}
            </div>

            <div>
              <Label htmlFor="actuals_till_date">Actuals Till Date (₹)</Label>
              <Input
                id="actuals_till_date"
                type="number"
                value={actualsTillDate || ''}
                onChange={(e) => {
                  const value = parseFloat(e.target.value) || 0;
                  setActualsTillDate(value);
                  if (errors.actuals_till_date) {
                    setErrors(prev => {
                      const next = { ...prev };
                      delete next.actuals_till_date;
                      return next;
                    });
                  }
                }}
                placeholder="0"
                className="h-9 text-sm"
                min={0}
                step="0.01"
              />
              {errors.actuals_till_date && (
                <p className="text-[11px] text-destructive mt-1">{errors.actuals_till_date}</p>
              )}
            </div>

            <div>
              <Label htmlFor="estimate">Estimate (₹)</Label>
              <Input
                id="estimate"
                type="number"
                value={estimate || ''}
                onChange={(e) => {
                  const value = parseFloat(e.target.value) || 0;
                  setEstimate(value);
                  if (errors.estimate) {
                    setErrors(prev => {
                      const next = { ...prev };
                      delete next.estimate;
                      return next;
                    });
                  }
                }}
                placeholder="0"
                className="h-9 text-sm"
                min={0}
                step="0.01"
              />
              {errors.estimate && (
                <p className="text-[11px] text-destructive mt-1">{errors.estimate}</p>
              )}
            </div>

            <div>
              <Label htmlFor="likely">Likely (₹)</Label>
              <Input
                id="likely"
                type="number"
                value={likely || ''}
                onChange={(e) => {
                  const value = parseFloat(e.target.value) || 0;
                  setLikely(value);
                  if (errors.likely) {
                    setErrors(prev => {
                      const next = { ...prev };
                      delete next.likely;
                      return next;
                    });
                  }
                }}
                placeholder="0"
                className="h-9 text-sm"
                min={0}
                step="0.01"
              />
              {errors.likely && (
                <p className="text-[11px] text-destructive mt-1">{errors.likely}</p>
              )}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t">
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={addYearMutation.isPending}
              className="h-9 text-sm"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={addYearMutation.isPending}
              className="h-9 text-sm"
            >
              {addYearMutation.isPending ? 'Adding...' : 'Add Year'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

