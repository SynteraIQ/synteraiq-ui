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
  Loading,
  Textarea,
} from '@synteraiq/design-system';
import { AlertCircle, CheckCircle2, MessageSquare, Package, Pencil, Plus, X } from 'lucide-react';
import { useCurrencySymbol, useCurrencyUnit } from '@/src/features/platform/account/hooks/useAccountSettings';
import {
  formatCrossUtilAmount,
  getDisplayUnitSuffix,
  getUnitMultiplier,
  normalizeDisplayUnit,
} from '@/src/features/playbooks/capex/cross-utilization/utils/amount-utils';
import type { AvailableProject } from '../../model/types';

export type CrossUtilSelection = {
  project_id: string;
  project_name: string;
  amount: number;
  is_initiator_selection?: boolean; // Track if this was selected by initiator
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
  availableProjects?: AvailableProject[];
  isLoadingProjects?: boolean;
  onSubmit: (payload: { comment?: string; selections: CrossUtilSelection[] }) => void;
  title?: string;
  subtitle?: string;
  infoMessage?: string;
  showComment?: boolean;
  commentLabel?: string;
  commentPlaceholder?: string;
  commentHelperText?: string;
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
  availableProjects = [],
  isLoadingProjects = false,
  onSubmit,
  title,
  subtitle,
  infoMessage = DEFAULT_INFO,
  showComment = true,
  commentLabel = 'Approval Note (optional)',
  commentPlaceholder = 'Add notes about this approval decision...',
  commentHelperText = 'Your note will be recorded in the approval history.',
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

  // Convert requiredAmount from absolute to currency units for internal calculations
  const requiredAmountInCurrency = useMemo(() => requiredAmount / unitMultiplier, [requiredAmount, unitMultiplier]);

  useEffect(() => {
    if (isOpen) {
      setComment('');
      const map = new Map<string, CrossUtilSelection>();
      initialSelections.forEach((selection) => {
        // Convert initial selections from absolute to currency units if needed
        // If amount is very large (> 1000), assume it's absolute and convert
        const amountInCurrency = selection.amount > 1000 ? selection.amount / unitMultiplier : selection.amount;
        map.set(selection.project_id, { ...selection, amount: amountInCurrency, is_initiator_selection: true });
      });
      setSelections(map);
    }
  }, [isOpen, initialSelections, unitMultiplier]);

  const selectionList = useMemo(() => Array.from(selections.values()), [selections]);
  // All amounts are now in currency units
  const totalSelected = selectionList.reduce((sum, sel) => sum + (sel.amount || 0), 0);
  const remaining = requiredAmountInCurrency - totalSelected;
  const isExactMatch = Math.abs(remaining) < 0.01;

  // Validation logic:
  // - HOD mode: No validation required - can approve without any allocation
  // - Initiator mode with requireExact: Must allocate exact amount
  // - Initiator mode without requireExact: Must have at least one selection
  const isValid = mode === 'hod'
    ? true // HOD can always approve, allocation is optional
    : selectionList.length > 0 &&
      (requireExact ? isExactMatch : totalSelected <= requiredAmountInCurrency + 0.001);

  // Separate initiator selections from HOD additions
  const initiatorSelections = useMemo(
    () => selectionList.filter((sel) => sel.is_initiator_selection),
    [selectionList]
  );
  const hodAdditions = useMemo(
    () => selectionList.filter((sel) => !sel.is_initiator_selection),
    [selectionList]
  );

  const normalizedProjects = useMemo(() => {
    const lookup = new Map<string, CrossUtilProjectOption>();
    projects.forEach((project) => lookup.set(project.id, project));
    return lookup;
  }, [projects]);

  // Merge availableProjects (from API) with legacy projects prop
  // Filter out already selected projects
  const filteredAvailableProjects = useMemo(() => {
    const selectedIds = new Set(selectionList.map((sel) => sel.project_id));

    // Use availableProjects from API if provided, otherwise fall back to projects prop
    const projectsToUse = availableProjects.length > 0
      ? availableProjects.map((p) => ({
          id: p.id,
          name: p.project_name,
          project_no: p.project_no,
          total_available: p.available_budget,
          total_available_display: p.available_budget_display,
          department_id: p.department_id,
        }))
      : projects;

    return projectsToUse.filter((p) => !selectedIds.has(p.id));
  }, [availableProjects, projects, selectionList]);

  const handleToggleProject = (project: CrossUtilProjectOption) => {
    const newMap = new Map(selections);
    if (newMap.has(project.id)) {
      newMap.delete(project.id);
      setSelections(newMap);
      return;
    }

    // Convert project.total_available from absolute to currency units
    const projectAvailableInCurrency = (project.total_available ?? 0) / unitMultiplier;
    const remainingNeed = Math.max(requiredAmountInCurrency - totalSelected, 0);
    const suggested =
      remainingNeed > 0
        ? Math.min(projectAvailableInCurrency, remainingNeed)
        : projectAvailableInCurrency;

    newMap.set(project.id, {
      project_id: project.id,
      project_name: project.name,
      amount: suggested, // Store in currency units
    });
    setSelections(newMap);
  };

  const handleAmountChange = (projectId: string, amount: number) => {
    // Amount is already in currency units from input field
    const safeAmount = Number.isNaN(amount) ? 0 : amount;
    setSelections((prev) => {
      if (!prev.has(projectId)) {
        return prev;
      }
      const updated = new Map(prev);
      const current = updated.get(projectId)!;
      updated.set(projectId, { ...current, amount: safeAmount }); // Store in currency units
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

  const hasAvailableProjects = filteredAvailableProjects.length > 0 || isLoadingProjects;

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

  // Format currency unit value for display
  const formatDisplay = (currencyValue: number) =>
    formatCrossUtilAmount({
      displayValue: currencyValue,
      unit: normalizedCurrencyUnit,
      currencySymbol,
      maximumFractionDigits: 2,
    });
  
  // Format absolute value for display (used for requiredAmount which comes in absolute)
  const formatDisplayAbsolute = (absValue: number) =>
    formatCrossUtilAmount({
      absValue,
      unit: normalizedCurrencyUnit,
      currencySymbol,
      maximumFractionDigits: 2,
    });

  // Amounts are now stored in currency units, so no conversion needed for display
  const toDisplayAmount = (currencyValue?: number) => {
    if (currencyValue === undefined || currencyValue === null) {
      return '';
    }
    return Number.isFinite(currencyValue) ? currencyValue.toString() : '';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold">{resolvedTitle}</DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">{resolvedSubtitle}</p>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 pt-4">
          {/* Summary Section */}
          <div className="bg-blue-50/50 border border-blue-200 p-4 rounded-md space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Required Amount:</span>
              <span className="text-lg font-semibold text-blue-700">{formatDisplayAbsolute(requiredAmount)}</span>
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

          {/* Approval Note Section - Prominent placement */}
          {showComment && (
            <div className="space-y-2 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-blue-600" />
                <Label htmlFor="crossutil-comment" className="text-sm font-medium">
                  {commentLabel}
                </Label>
              </div>
              <Textarea
                id="crossutil-comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={commentPlaceholder}
                rows={3}
                className="text-sm bg-white"
              />
              <p className="text-xs text-muted-foreground">{commentHelperText}</p>
            </div>
          )}

          {/* Initiator's Selections Section */}
          {initiatorSelections.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-blue-600" />
                <h3 className="text-sm font-semibold">Initiator&apos;s Selections ({initiatorSelections.length})</h3>
              </div>
              <div className="space-y-2 border-l-2 border-blue-300 pl-3">
                {initiatorSelections.map((selection) => {
                  const projectMeta = normalizedProjects.get(selection.project_id);
                  return (
                    <div
                      key={selection.project_id}
                      className="flex items-center gap-3 p-3 border rounded-md bg-blue-50/50 border-blue-200"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium truncate">
                            {selection.project_name || projectMeta?.name || selection.project_id}
                          </p>
                          <span className="text-[10px] px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded font-medium">
                            From Initiator
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {projectMeta?.project_no || selection.project_id.slice(0, 8)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min={0}
                          step="0.01"
                          value={toDisplayAmount(selection.amount)}
                          onChange={(e) =>
                            handleAmountChange(selection.project_id, parseFloat(e.target.value) || 0)
                          }
                          className="w-24 h-8 text-right text-sm font-semibold"
                        />
                        <span className="text-xs text-muted-foreground">{displayUnitSuffix}</span>
                        <Pencil className="h-3.5 w-3.5 text-blue-600" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* HOD's Additions Section */}
          {hodAdditions.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-green-600" />
                <h3 className="text-sm font-semibold">Your Additions ({hodAdditions.length})</h3>
              </div>
              <div className="space-y-2 border-l-2 border-green-300 pl-3">
                {hodAdditions.map((selection) => {
                  const projectMeta = normalizedProjects.get(selection.project_id);
                  return (
                    <div
                      key={selection.project_id}
                      className="flex items-center gap-3 p-3 border rounded-md bg-green-50/50 border-green-200"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {selection.project_name || projectMeta?.name || selection.project_id}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {projectMeta?.project_no || selection.project_id.slice(0, 8)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min={0}
                          step="0.01"
                          value={toDisplayAmount(selection.amount)}
                          onChange={(e) =>
                            handleAmountChange(selection.project_id, parseFloat(e.target.value) || 0)
                          }
                          className="w-24 h-8 text-right text-sm font-semibold"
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
              </div>
            </div>
          )}

          {/* Total Allocation Summary */}
          {selectionList.length > 0 && (
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md border">
              <p className="text-sm font-semibold">Total Allocation</p>
              <p className={`text-sm font-bold ${isExactMatch ? 'text-green-700' : 'text-orange-700'}`}>
                {formatDisplay(totalSelected)}
              </p>
            </div>
          )}

          {/* Validation Messages */}
          {mode === 'initiator' && requireExact && !isExactMatch && selectionList.length > 0 && (
            <Alert className="border-amber-200 bg-amber-50">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-xs text-amber-800">
                Your allocations must match the required amount before continuing.
              </AlertDescription>
            </Alert>
          )}

          {totalSelected > requiredAmountInCurrency && (
            <Alert className="border-amber-200 bg-amber-50">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-xs text-amber-800">
                Total allocation exceeds the required amount.
              </AlertDescription>
            </Alert>
          )}

          {isExactMatch && selectionList.length > 0 && (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-sm text-green-800">
                Your selections cover the full required amount.
              </AlertDescription>
            </Alert>
          )}

          {mode === 'hod' && !isExactMatch && selectionList.length > 0 && remaining > 0 && (
            <Alert className="border-blue-200 bg-blue-50">
              <AlertCircle className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-xs text-blue-800">
                Partial allocation selected. You can proceed with approval.
              </AlertDescription>
            </Alert>
          )}

          {/* Add More Projects Section - Show for both initiator and HOD modes */}
          {(mode === 'hod' || mode === 'initiator') && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Plus className="h-4 w-4 text-gray-500" />
                  <h3 className="text-sm font-semibold">
                    {mode === 'initiator' ? 'Select Projects' : 'Add More Projects'}
                    {filteredAvailableProjects.length > 0 && ` (${filteredAvailableProjects.length} available)`}
                  </h3>
                </div>
              </div>

              {isLoadingProjects ? (
                <div className="flex items-center justify-center p-6 border rounded-lg bg-gray-50">
                  <Loading />
                  <span className="ml-2 text-sm text-muted-foreground">Loading available projects...</span>
                </div>
              ) : filteredAvailableProjects.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground border rounded-lg bg-gray-50">
                  {selectionList.length > 0
                    ? 'All available projects have been selected.'
                    : 'No projects available for allocation.'}
                </div>
              ) : (
                <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1 border rounded-lg p-2 bg-gray-50/50">
                  {filteredAvailableProjects.map((project) => (
                    <div
                      key={project.id}
                      className="p-3 rounded-lg border border-gray-200 hover:border-gray-300 hover:bg-white transition-all cursor-pointer"
                      onClick={() => handleToggleProject(project)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{project.name}</p>
                          <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground">
                            {project.project_no && <span>{project.project_no}</span>}
                            {(project.total_available_display || project.total_available) && (
                              <span className="font-medium text-green-700">
                                Available: {project.total_available_display || formatDisplayAbsolute(project.total_available || 0)}
                              </span>
                            )}
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 px-2 text-xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleProject(project);
                          }}
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          Add
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Empty state for initiator mode */}
          {selectionList.length === 0 && mode === 'initiator' && (
            <Alert variant="default">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-sm">
                Select at least one project to proceed.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter className="pt-4 border-t">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting} className="h-9 text-sm">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!isValid || isSubmitting}
            className="h-9 text-sm bg-emerald-600 hover:bg-emerald-700"
          >
            {isSubmitting ? 'Saving...' : primaryLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

