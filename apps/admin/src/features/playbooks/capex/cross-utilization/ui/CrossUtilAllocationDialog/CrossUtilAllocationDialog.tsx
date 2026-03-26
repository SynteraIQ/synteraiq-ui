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
  Select,
  SelectOption,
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
import { useFetchCrossUtilRequest } from '../../api/useFetchCrossUtilRequest';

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
  department_name?: string;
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
  resolver: 'initiator' | 'source' | 'strategic';  // Changed from mode
  isSubmitting?: boolean;
  requireExactMatch?: boolean;
  currencyUnitOverride?: string;
  crossUtilRequestId?: string;  // Fetch real-time data from database (required for source/strategic)
  proposalAmount?: number;  // Full proposal amount (from approval context)
  proposalShortfall?: number;  // Budget shortfall from proposal (requested - available)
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
  resolver,
  isSubmitting = false,
  requireExactMatch,
  currencyUnitOverride,
  crossUtilRequestId,
  proposalAmount,
  proposalShortfall,
}: CrossUtilAllocationDialogProps) => {
  const currencySymbol = useCurrencySymbol();
  const accountCurrencyUnit = useCurrencyUnit();
  const normalizedCurrencyUnit = normalizeDisplayUnit(currencyUnitOverride ?? accountCurrencyUnit);
  const displayUnitSuffix = getDisplayUnitSuffix(normalizedCurrencyUnit);
  const unitMultiplier = getUnitMultiplier(normalizedCurrencyUnit);

  const [comment, setComment] = useState('');
  const [selections, setSelections] = useState<SelectionMap>(new Map());
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch cross-util request data from database (single source of truth for source/strategic)
  const { data: crossUtilRequest } = useFetchCrossUtilRequest(
    (resolver === 'source' || resolver === 'strategic') ? crossUtilRequestId : undefined
  );

  // Database values (source/strategic only, initiator uses requiredAmount prop)
  const totalRequested = crossUtilRequest?.requested_amount || 0;
  const totalAllocated = crossUtilRequest?.total_allocated || 0;
  const remainingShortfall = totalRequested - totalAllocated;
  const crossUtilType = crossUtilRequest?.type; // 'internal' or 'external'

  // Load existing selections from database for source/strategic
  const existingSelectionsFromDB = useMemo(() => {
    if (!crossUtilRequest || resolver === 'initiator') return [];
    
    // Extract selections from current_selections JSONB field
    const currentSelections = (crossUtilRequest as any).current_selections;
    if (!currentSelections || !currentSelections.selections) return [];
    
    return currentSelections.selections.map((sel: any) => ({
      project_id: sel.project_id || sel.aop_project_id,
      project_name: sel.project_name,
      amount: sel.amount || sel.amount_display || 0,
      is_initiator_selection: sel.created_by_role === 'initiator' || sel.allocation_status === 'initiator'
    }));
  }, [crossUtilRequest, resolver]);

  // Strategic (SPG) requires exact match by default; initiator is relaxed unless requireExactMatch is true
  const requireExact = requireExactMatch ?? (resolver === 'strategic');

  // Convert requiredAmount from absolute to currency units for internal calculations
  const requiredAmountInCurrency = useMemo(() => requiredAmount / unitMultiplier, [requiredAmount, unitMultiplier]);

  // Convert availableProjects (flat array) to departments structure
  const departmentsData = useMemo(() => {
    if (!availableProjects || availableProjects.length === 0) return [];
    
    const deptMap = new Map<string, {
      id: string;
      name: string;
      projects: typeof availableProjects;
    }>();
    
    availableProjects.forEach(project => {
      const deptId = project.department_id || 'unknown';
      const deptName = project.department_name || 'Unknown';
      
      if (!deptMap.has(deptId)) {
        deptMap.set(deptId, {
          id: deptId,
          name: deptName,
          projects: []
        });
      }
      deptMap.get(deptId)!.projects.push(project);
    });
    
    return Array.from(deptMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [availableProjects]);

  useEffect(() => {
    if (isOpen) {
      setComment('');
      setSearchQuery('');
      
      const map = new Map<string, CrossUtilSelection>();
      
      // For source/strategic: Load from database current_selections (single source of truth)
      // For initiator: Use prop (draft mode, no request yet)
      const selectionsToLoad = resolver === 'initiator' 
        ? initialSelections 
        : existingSelectionsFromDB.length > 0 
          ? existingSelectionsFromDB 
          : initialSelections || [];
      
      selectionsToLoad.forEach((selection: any) => {
        // Convert initial selections from absolute to currency units if needed
        // If amount is very large (> 1000), assume it's absolute and convert
        const selectionAmount = selection.amount || selection.allocated_amount || 0;
        const amountInCurrency = selectionAmount > 1000 ? selectionAmount / unitMultiplier : selectionAmount;
        map.set(selection.project_id || selection.donor_project_id, { 
          project_id: selection.project_id || selection.donor_project_id,
          project_name: selection.project_name || selection.donor_name,
          amount: amountInCurrency, 
          is_initiator_selection: selection.created_by_role === 'initiator' || resolver === 'initiator'
        });
      });
      setSelections(map);
      
      // Auto-select department for initiator/source (first/only department)
      if ((resolver === 'initiator' || resolver === 'source') && departmentsData.length > 0) {
        setSelectedDepartmentId(departmentsData[0].id);
      } else if (resolver === 'strategic' && departmentsData.length > 0) {
        // For strategic, start with first department selected
        setSelectedDepartmentId(departmentsData[0].id);
      }
    }
  }, [isOpen, initialSelections, unitMultiplier, resolver, departmentsData, crossUtilRequest]);

  const selectionList = useMemo(() => Array.from(selections.values()), [selections]);
  // All amounts are now in currency units
  const totalSelected = selectionList.reduce((sum, sel) => sum + (sel.amount || 0), 0);
  
  // For strategic (SPG), compare against proposal shortfall (what needs to be covered)
  // For initiator/source, compare against requiredAmount prop
  const targetAmount = resolver === 'strategic' 
    ? (proposalShortfall || remainingShortfall / unitMultiplier)  // Use proposal shortfall for SPG
    : requiredAmountInCurrency;                                    // Use prop for initiator/source
  
  const remaining = targetAmount - totalSelected;
  const isExactMatch = Math.abs(remaining) < 0.01;

  // Validation logic:
  // - Source (HOD): No validation required - can approve without any allocation (internal cross-util where HOD already allocated)
  // - Strategic (SPG): Must allocate exact amount when requireExact (default)
  // - Initiator with requireExact: Must allocate exact amount
  // - Initiator without requireExact: At least one selection (totals finalized in approval)
  // - Other non-exact: must not exceed required amount
  const isValid =
    resolver === 'source'
      ? true
      : resolver === 'initiator' && !requireExact
        ? selectionList.length > 0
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

  // Get current department's projects
  const currentDepartment = useMemo(() => {
    return departmentsData.find(d => d.id === selectedDepartmentId);
  }, [departmentsData, selectedDepartmentId]);

  // Filter projects: by selected department, exclude already selected, and apply search
  const filteredAvailableProjects = useMemo(() => {
    const selectedIds = new Set(selectionList.map((sel) => sel.project_id));
    
    // Get projects from current department
    const deptProjects = currentDepartment?.projects || [];
    
    // Filter out already selected, exclude 0-budget projects, and apply search
    return deptProjects
      .filter((p) => !selectedIds.has(p.id))
      .filter((p) => (p.available_budget ?? 0) > 0)
      .filter((p) => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
          p.project_name.toLowerCase().includes(query) ||
          p.project_no.toLowerCase().includes(query)
        );
      })
      .map((p) => ({
        id: p.id,
        name: p.project_name,
        project_no: p.project_no,
        total_available: p.available_budget,
        total_available_display: p.available_budget_display,
        department_id: p.department_id,
        department_name: p.department_name,
      }));
  }, [currentDepartment, selectionList, searchQuery]);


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

  const resolvedTitle = title || (
    resolver === 'initiator' ? 'Select Budget Sources' :
    resolver === 'strategic' ? 'Allocate Budget from Departments' :
    'Approve & Allocate Budget'
  );
  
  const resolvedSubtitle = subtitle || (
    resolver === 'initiator' ? 'Choose projects to reallocate funds from. Allocations must cover the entire shortfall.' :
    resolver === 'strategic' ? 'Select departments and projects to fulfill the budget request. You can allocate from multiple departments.' :
    'Review and adjust the allocations before approving.'
  );
  
  const primaryLabel = primaryActionLabel || (
    resolver === 'initiator' ? (isValid ? 'Confirm Selections' : 'Select Projects') :
    resolver === 'strategic' ? 'Approve & Allocate Budget' :
    (isExactMatch ? 'Approve & Allocate (Full)' : 'Approve & Allocate')
  );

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
    if (!Number.isFinite(currencyValue)) {
      return '';
    }
    // Round to 4 decimal places to avoid floating-point precision display issues
    // e.g., 0.1 displaying as 0.0999999999999994
    const rounded = Math.round(currencyValue * 10000) / 10000;
    return rounded.toString();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold">{resolvedTitle}</DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">{resolvedSubtitle}</p>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 pt-4">
          {/* Summary Section - Contextual based on resolver */}
          {resolver === 'initiator' && (
            <div className="bg-blue-50/50 border border-blue-200 p-4 rounded-md space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Budget Shortfall:</span>
                <span className="text-lg font-semibold text-blue-700">{formatDisplayAbsolute(requiredAmount)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Selected:</span>
                <span className={`text-base font-semibold ${isExactMatch ? 'text-green-600' : 'text-orange-600'}`}>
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
          )}

          {resolver === 'source' && (
            <div className="bg-blue-50/50 border border-blue-200 p-4 rounded-md space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Requested Shortfall:</span>
                <span className="font-semibold">{totalRequested > 0 ? formatDisplayAbsolute(totalRequested) : 'Loading...'}</span>
              </div>
              {initiatorSelections.length > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-blue-700">Initiator Selected:</span>
                  <span className="text-blue-700">{formatDisplay(initiatorSelections.reduce((sum, s) => sum + (s.amount || 0), 0))}</span>
                </div>
              )}
              {hodAdditions.length > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-green-700">Your Allocation:</span>
                  <span className="text-green-700">{formatDisplay(hodAdditions.reduce((sum, s) => sum + (s.amount || 0), 0))}</span>
                </div>
              )}
              <div className="flex items-center justify-between pt-2 border-t border-blue-200 font-semibold">
                <span>Total Allocated:</span>
                <span className={isExactMatch ? 'text-green-600' : 'text-orange-600'}>{formatDisplay(totalSelected)}</span>
              </div>
              {remaining > 0 && (
                <div className="flex items-center justify-between text-orange-600">
                  <span>Remaining Shortfall:</span>
                  <span>{formatDisplay(remaining)}</span>
                </div>
              )}
            </div>
          )}

          {resolver === 'strategic' && (
            <div className="bg-blue-50/50 border border-blue-200 p-4 rounded-md space-y-2 text-sm">
              {crossUtilType === 'external' ? (
                // EXTERNAL: No source department contribution
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Budget Requested:</span>
                    <span className="font-semibold">{proposalAmount ? formatDisplayAbsolute(proposalAmount * unitMultiplier) : 'N/A'}</span>
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b border-blue-200">
                    <span className="text-muted-foreground">Shortfall:</span>
                    <span className="font-semibold text-orange-600">{proposalShortfall ? formatDisplayAbsolute(proposalShortfall * unitMultiplier) : formatDisplayAbsolute(totalRequested)}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span>Your Allocation:</span>
                    <span className={`font-semibold ${isExactMatch ? 'text-green-600' : 'text-orange-600'}`}>
                      {formatDisplay(totalSelected)}
                    </span>
                  </div>
                </>
              ) : (
                // INTERNAL: Show source department contribution
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Budget Shortfall:</span>
                    <span className="font-semibold">{formatDisplayAbsolute(totalRequested)}</span>
                  </div>
                  {totalAllocated > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Source Dept Contribution:</span>
                      <span className="text-blue-700">{formatDisplayAbsolute(totalAllocated)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between pb-2 border-b border-blue-200">
                    <span className="font-medium">Remaining for SPG:</span>
                    <span className="font-semibold text-orange-600">{formatDisplayAbsolute(remainingShortfall)}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span>Your Allocation:</span>
                    <span className={`font-semibold ${isExactMatch ? 'text-green-600' : 'text-orange-600'}`}>
                      {formatDisplay(totalSelected)}
                    </span>
                  </div>
                </>
              )}
              <div className="flex items-center justify-between">
                <span>Status:</span>
                <span className={isExactMatch ? 'text-green-600 flex items-center gap-1 font-medium' : 'text-orange-600'}>
                  {isExactMatch ? (
                    <><CheckCircle2 className="h-4 w-4" /> Complete</>
                  ) : remaining > 0 ? (
                    `Short by ${formatDisplay(remaining)}`
                  ) : (
                    `Over by ${formatDisplay(Math.abs(remaining))}`
                  )}
                </span>
              </div>
            </div>
          )}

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

          {/* Selected Allocations - Unified section for all resolvers */}
          {selectionList.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-blue-600" />
                <h3 className="text-sm font-semibold">Selected Allocations ({selectionList.length})</h3>
              </div>
              <div className="space-y-2 border-l-2 border-blue-300 pl-3">
                {selectionList.map((selection) => {
                  const projectMeta = normalizedProjects.get(selection.project_id);
                  const project = availableProjects.find(p => p.id === selection.project_id);
                  const showDepartment = resolver === 'strategic'; // Show department for multi-dept support
                  
                  return (
                    <div
                      key={selection.project_id}
                      className="flex items-center gap-3 p-3 border rounded-md bg-blue-50/50 border-blue-200"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          {showDepartment && project?.department_name && (
                            <span className="text-[10px] px-1.5 py-0.5 bg-gray-100 text-gray-700 rounded font-medium">
                              {project.department_name}
                            </span>
                          )}
                          <p className="text-sm font-medium truncate">
                            {selection.project_name || projectMeta?.name || project?.project_name || selection.project_id}
                          </p>
                          {selection.is_initiator_selection && resolver === 'source' && (
                            <span className="text-[10px] px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded font-medium">
                              Initiator
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {projectMeta?.project_no || project?.project_no || selection.project_id.slice(0, 8)}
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
          {resolver === 'initiator' && requireExact && !isExactMatch && selectionList.length > 0 && (
            <Alert className="border-amber-200 bg-amber-50">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-xs text-amber-800">
                Your allocations must match the required amount before continuing.
              </AlertDescription>
            </Alert>
          )}

          {totalSelected > requiredAmountInCurrency &&
            resolver === 'initiator' &&
            !requireExact && (
              <Alert className="border-blue-200 bg-blue-50">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-xs text-blue-800">
                  Total allocation exceeds the reference shortfall. Amounts can be adjusted during approval.
                </AlertDescription>
              </Alert>
            )}

          {totalSelected > requiredAmountInCurrency &&
            (resolver !== 'initiator' || requireExact) && (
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

          {resolver === 'source' && !isExactMatch && selectionList.length > 0 && remaining > 0 && (
            <Alert className="border-blue-200 bg-blue-50">
              <AlertCircle className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-xs text-blue-800">
                You have allocated less than the required amount. The shortfall will be reviewed by SPG.
              </AlertDescription>
            </Alert>
          )}

          {resolver === 'strategic' && !isExactMatch && selectionList.length > 0 && (
            <Alert className="border-amber-200 bg-amber-50">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-xs text-amber-800">
                Total allocation must match the required amount exactly. Currently {remaining > 0 ? 'short' : 'over'} by {formatDisplay(Math.abs(remaining))}.
              </AlertDescription>
            </Alert>
          )}

          {/* Department Selection - Same UI for all resolvers */}
          {departmentsData.length > 0 && (
            <div className="space-y-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Department</Label>
                {resolver === 'initiator' || resolver === 'source' ? (
                  // For initiator/source: Show as disabled input (better UX than disabled AsyncSelect)
                  <Input
                    value={currentDepartment?.name || 'Loading...'}
                    disabled
                    className="h-9 text-sm bg-gray-100 cursor-not-allowed"
                  />
                ) : (
                  // For strategic: Show searchable Select
                  <Select
                    value={selectedDepartmentId}
                    onChange={(e) => {
                      setSelectedDepartmentId(e.target.value || '');
                      setSearchQuery(''); // Reset search when changing department
                    }}
                    options={departmentsData.map((dept): SelectOption => ({
                      label: `${dept.name} (${dept.projects.length} project${dept.projects.length !== 1 ? 's' : ''})`,
                      value: dept.id
                    }))}
                    placeholder="Select department..."
                    className="h-9 text-sm"
                  />
                )}
                {(resolver === 'initiator' || resolver === 'source') && (
                  <p className="text-xs text-muted-foreground">
                    Department is fixed to your AOP project's department
                  </p>
                )}
                {resolver === 'strategic' && (
                  <p className="text-xs text-muted-foreground">
                    You can select projects from any department with available budget
                  </p>
                )}
              </div>

              {/* Client-side search */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Search Projects</Label>
                <Input
                  type="text"
                  placeholder="Search by project name or number..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="text-sm h-9"
                />
              </div>
            </div>
          )}

          {/* Available Projects Section - Show for all resolver types */}
          {(resolver === 'source' || resolver === 'initiator' || resolver === 'strategic') && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Plus className="h-4 w-4 text-gray-500" />
                  <h3 className="text-sm font-semibold">
                    Available Projects {currentDepartment && `from ${currentDepartment.name}`}
                    {filteredAvailableProjects.length > 0 && ` (${filteredAvailableProjects.length})`}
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
                  {searchQuery 
                    ? `No projects found matching "${searchQuery}"`
                    : selectionList.length > 0
                    ? 'All available projects have been selected.'
                    : 'No projects available for allocation.'}
                </div>
              ) : (
                // Unified flat list for all resolvers
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 border rounded-lg p-2 bg-gray-50/50">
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

          {/* Add from Another Department - Strategic resolver only */}
          {resolver === 'strategic' && departmentsData.length > 1 && (
            <div className="pt-2">
              <p className="text-xs text-muted-foreground mb-2">
                Need more budget? Select a different department above to add projects from multiple departments.
              </p>
            </div>
          )}

          {/* Empty state for initiator resolver */}
          {selectionList.length === 0 && resolver === 'initiator' && (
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

