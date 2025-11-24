import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  AlertDescription,
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Textarea,
} from '@synteraiq/design-system';
import { AlertCircle, CheckCircle2, Pencil, X } from 'lucide-react';
import { useCurrencySymbol, useCurrencyUnit } from '@/src/features/platform/account/hooks/useAccountSettings';
import {
  formatCrossUtilAmount,
  getDisplayUnitSuffix,
  getUnitMultiplier,
  normalizeDisplayUnit,
} from '@/src/features/playbooks/capex/cross-utilization/utils/amount-utils';

export type CrossUtilSelection = {
  project_id: string;
  project_name: string;
  amount: number;
};

export type CrossUtilProjectOption = {
  id: string;
  name: string;
  project_no?: string;
  total_available?: number;
  total_available_display?: string;
  department_id?: string;
};

export interface CrossUtilAllocationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  requiredAmount: number;
  projects?: CrossUtilProjectOption[];
  initialSelections?: CrossUtilSelection[];
  onSubmit: (payload: { comment?: string; selections: CrossUtilSelection[] }) => void;
  title?: string;
  subtitle?: string;
  infoMessage?: string;
  showComment?: boolean;
  commentLabel?: string;
  primaryActionLabel?: string;
  mode?: 'initiator' | 'hod';
  isSubmitting?: boolean;
  requireExactMatch?: boolean;
  currencyUnitOverride?: string;
}

type SelectionMap = Map<string, CrossUtilSelection>;

const DEFAULT_INFO =
  'Review and adjust the budget allocation amounts below. Changes will be reflected in the approval.';

export const CrossUtilAllocationDialog = ({
  isOpen,
  onClose,
  requiredAmount,
  projects = [],
  initialSelections = [],
  onSubmit,
  title,
  subtitle,
  infoMessage = DEFAULT_INFO,
  showComment = true,
  commentLabel = 'Comment (optional)',
  primaryActionLabel,
  mode = 'hod',
  isSubmitting = false,
  requireExactMatch,
  currencyUnitOverride,
}: CrossUtilAllocationDialogProps) => {
  const currencySymbol = useCurrencySymbol();
  const accountCurrencyUnit = useCurrencyUnit();
  const normalizedCurrencyUnit = normalizeDisplayUnit(currencyUnitOverride ?? accountCurrencyUnit);
  const displayUnitSuffix = getDisplayUnitSuffix(normalizedCurrencyUnit);
  const unitMultiplier = getUnitMultiplier(normalizedCurrencyUnit);

  const [comment, setComment] = useState('');
  const [selections, setSelections] = useState<SelectionMap>(new Map());

  const requireExact = requireExactMatch ?? mode === 'initiator';

  useEffect(() => {
    if (isOpen) {
      setComment('');
      const map = new Map<string, CrossUtilSelection>();
      initialSelections.forEach((selection) => {
        map.set(selection.project_id, { ...selection });
      });
      setSelections(map);
    }
  }, [isOpen, initialSelections]);

  const selectionList = useMemo(() => Array.from(selections.values()), [selections]);
  const totalSelected = selectionList.reduce((sum, sel) => sum + (sel.amount || 0), 0);
  const remaining = requiredAmount - totalSelected;
  const isExactMatch = Math.abs(remaining) < 0.01;

  const isValid =
    selectionList.length > 0 &&
    (requireExact ? isExactMatch : totalSelected > 0 && totalSelected <= requiredAmount + 0.001);

  const normalizedProjects = useMemo(() => {
    const lookup = new Map<string, CrossUtilProjectOption>();
    projects.forEach((project) => lookup.set(project.id, project));
    return lookup;
  }, [projects]);

  const handleToggleProject = (project: CrossUtilProjectOption) => {
    const newMap = new Map(selections);
    if (newMap.has(project.id)) {
      newMap.delete(project.id);
      setSelections(newMap);
      return;
    }

    const remainingNeed = Math.max(requiredAmount - totalSelected, 0);
    const suggested =
      remainingNeed > 0
        ? Math.min(project.total_available ?? remainingNeed, remainingNeed)
        : project.total_available ?? 0;

    newMap.set(project.id, {
      project_id: project.id,
      project_name: project.name,
      amount: suggested,
    });
    setSelections(newMap);
  };

  const handleAmountChange = (projectId: string, amount: number) => {
    const safeAmount = Number.isNaN(amount) ? 0 : amount;
    setSelections((prev) => {
      if (!prev.has(projectId)) {
        return prev;
      }
      const updated = new Map(prev);
      const current = updated.get(projectId)!;
      updated.set(projectId, { ...current, amount: safeAmount });
      return updated;
    });
  };

  const handleRemove = (projectId: string) => {
    setSelections((prev) => {
      if (!prev.has(projectId)) {
        return prev;
      }
      const updated = new Map(prev);
      updated.delete(projectId);
      return updated;
    });
  };

  const handleSubmit = () => {
    if (!isValid) {
      return;
    }
    onSubmit({
      comment: showComment && comment ? comment : undefined,
      selections: selectionList,
    });
  };

  const renderProjectList = projects.length > 0;

  const resolvedTitle =
    title || (mode === 'initiator' ? 'Select Budget Sources (Internal)' : 'Approve & Allocate Budget');
  const resolvedSubtitle =
    subtitle ||
    (mode === 'initiator'
      ? 'Select projects from your department to cover the budget shortfall.'
      : 'Review and adjust the allocations before approving.');
  const primaryLabel =
    primaryActionLabel ||
    (mode === 'initiator'
      ? isValid
        ? 'Confirm Selections'
        : 'Select Projects'
      : isExactMatch
      ? 'Approve & Allocate (Full)'
      : 'Approve & Allocate');

  const formatDisplay = (absValue: number) =>
    formatCrossUtilAmount({
      absValue,
      unit: normalizedCurrencyUnit,
      currencySymbol,
      maximumFractionDigits: 2,
    });

  const toDisplayAmount = (absValue?: number) => {
    if (absValue === undefined || absValue === null) {
      return '';
    }
    const displayValue = absValue / unitMultiplier;
    return Number.isFinite(displayValue) ? displayValue.toString() : '';
  };

  const toAbsoluteAmount = (displayValue?: number) => {
    if (displayValue === undefined || displayValue === null) {
      return 0;
    }
    return displayValue * unitMultiplier;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold">{resolvedTitle}</DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">{resolvedSubtitle}</p>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 pt-4">
          <Alert className="bg-blue-50 border-blue-200">
            <AlertCircle className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-sm text-blue-800">{infoMessage}</AlertDescription>
          </Alert>

          <div className="bg-blue-50/50 border border-blue-200 p-4 rounded-md space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Required Amount:</span>
              <span className="text-lg font-semibold text-blue-700">{formatDisplay(requiredAmount)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Selected:</span>
              <span
                className={`text-base font-semibold ${
                  isExactMatch ? 'text-green-600' : remaining < 0 ? 'text-red-600' : 'text-orange-600'
                }`}
              >
                {formatDisplay(totalSelected)}
              </span>
            </div>
            {!isExactMatch && (
              <div className="flex items-center justify-between pt-2 border-t border-blue-200">
                <span className="text-muted-foreground">{remaining > 0 ? 'Still Need:' : 'Over by:'}</span>
                <span className={`font-semibold ${remaining > 0 ? 'text-orange-600' : 'text-red-600'}`}>
                  {formatDisplay(Math.abs(remaining))}
                </span>
              </div>
            )}
          </div>

          {renderProjectList && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Available Projects ({projects.length})</h3>
                {selections.size > 0 && (
                  <span className="text-xs text-muted-foreground">{selections.size} selected</span>
                )}
              </div>
              <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                {projects.map((project) => {
                  const isSelected = selections.has(project.id);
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
                          onCheckedChange={() => handleToggleProject(project)}
                          className="mt-1"
                        />
                        <div className="flex-1 min-w-0">
                          <Label htmlFor={`project-${project.id}`} className="font-medium text-sm cursor-pointer block">
                            {project.name}
                          </Label>
                          <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground">
                            {project.project_no && <span>{project.project_no}</span>}
                            {project.total_available_display && (
                              <span className="font-medium text-green-700">
                                Available: {project.total_available_display}
                              </span>
                            )}
                          </div>
                          {isSelected && (
                            <div className="mt-3 flex items-center gap-2">
                              <Label className="text-xs text-muted-foreground whitespace-nowrap">Allocate:</Label>
                              <Input
                                type="number"
                                value={toDisplayAmount(selections.get(project.id)?.amount ?? 0)}
                                onChange={(e) =>
                                  handleAmountChange(
                                    project.id,
                                    toAbsoluteAmount(parseFloat(e.target.value) || 0),
                                  )
                                }
                                min={0}
                                step="0.01"
                                className="h-8 w-28 text-sm"
                              />
                              <span className="text-xs text-muted-foreground">
                                {displayUnitSuffix}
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

          <div className="space-y-2">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Pencil className="h-4 w-4 text-blue-600" />
              Selected Projects
            </h3>
            {selectionList.length === 0 ? (
              <Alert variant="default">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-sm">
                  {projects.length === 0
                    ? 'No projects selected. Add selections to proceed.'
                    : 'Select at least one project to proceed.'}
                </AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-2">
                {selectionList.map((selection) => {
                  const projectMeta = normalizedProjects.get(selection.project_id);
                  return (
                    <div key={selection.project_id} className="flex items-center gap-3 p-3 border rounded-md bg-white">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {selection.project_name || projectMeta?.name || selection.project_id}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {projectMeta?.project_no || selection.project_id.slice(0, 8)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Label className="text-xs text-muted-foreground whitespace-nowrap">Amount:</Label>
                        <Input
                          type="number"
                          min={0}
                          step="0.01"
                          value={toDisplayAmount(selection.amount)}
                          onChange={(e) =>
                            handleAmountChange(selection.project_id, toAbsoluteAmount(parseFloat(e.target.value) || 0))
                          }
                          className="w-28 h-8 text-right text-sm font-semibold"
                        />
                        <span className="text-xs text-muted-foreground">{displayUnitSuffix}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemove(selection.project_id)}
                          className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                          title="Remove project"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}

                <div className="flex items-center justify-between p-3 border-t border-gray-200 pt-3 bg-gray-50 rounded-md">
                  <p className="text-sm font-semibold">Total Allocation</p>
                  <p className={`text-sm font-bold ${isExactMatch ? 'text-green-700' : 'text-orange-700'}`}>
                    {formatDisplay(totalSelected)}
                  </p>
                </div>

                {requireExact && !isExactMatch && (
                  <Alert className="border-amber-200 bg-amber-50">
                    <AlertCircle className="h-4 w-4 text-amber-600" />
                    <AlertDescription className="text-xs text-amber-800">
                      Your allocations must match the required amount before continuing.
                    </AlertDescription>
                  </Alert>
                )}

                {!requireExact && totalSelected > requiredAmount && (
                  <Alert className="border-red-200 bg-red-50">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <AlertDescription className="text-xs text-red-800">
                      Total allocation exceeds the required amount. Reduce allocations to continue.
                    </AlertDescription>
                  </Alert>
                )}

                {requireExact && isExactMatch && (
                  <Alert className="bg-green-50 border-green-200">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-sm text-green-800">
                      Perfect! Your selections cover the full shortfall amount.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            )}
          </div>

          {showComment && (
            <div className="space-y-2">
              <Label htmlFor="crossutil-comment" className="text-sm">
                {commentLabel}
              </Label>
              <Textarea
                id="crossutil-comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add any notes about this allocation"
                rows={3}
                className="text-sm"
              />
            </div>
          )}
        </div>

        <DialogFooter className="pt-4 border-t">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting} className="h-9 text-sm">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!isValid || isSubmitting}
            className="h-9 text-sm"
            title={!isValid ? 'Please adjust allocations before continuing' : undefined}
          >
            {isSubmitting ? 'Saving...' : primaryLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

