/**
 * CreateProjectDialog Component
 *
 * Dialog for creating new AOP projects with year allocations
 */

'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Button,
  Input,
  Textarea,
  Select,
  AsyncSelect,
  Label,
  RadioGroupField,
} from '@synteraiq/design-system';
import { useCreateAOPProject } from '../../api/useCreateAOPProject';
import { useFetchAOPProjectMetadata } from '../../api/useFetchAOPProjectMetadata';
import {
  lakhsFormToRupees,
  parseLakhsInput,
  MAX_LAKHS,
} from '../../utils/aopAmountLakhs';
import { useSearchDepartments } from '@/src/features/platform/departments/api/useSearchDepartments';
import type { SelectOption } from '@synteraiq/design-system';

interface ProjectYear {
  fiscal_year: number;
  planned?: number; // no default; user enters value per fiscal year
  approved?: number;
  actuals_till_date?: number;
  estimate?: number;
  likely?: number;
}

/** Default options when no AOP metadata is available yet */
const DEFAULT_TYPE_OPTIONS: SelectOption[] = [
  { value: 'GROWTH', label: 'Growth' },
  { value: 'MAINTENANCE', label: 'Maintenance' },
  { value: 'REPLACEMENT', label: 'Replacement' },
];
const DEFAULT_NATURE_OPTIONS: SelectOption[] = [
  { value: 'INFRASTRUCTURE', label: 'Infrastructure' },
  { value: 'SOFTWARE', label: 'Software' },
  { value: 'EQUIPMENT', label: 'Equipment' },
];
const DEFAULT_PRIORITY_OPTIONS: SelectOption[] = [
  { value: 'p1', label: 'P1 - Critical' },
  { value: 'p2', label: 'P2 - High' },
  { value: 'p3', label: 'P3 - Medium' },
  { value: 'p4', label: 'P4 - Low' },
];

const STATUS_OPTIONS: SelectOption[] = [
  { value: 'draft', label: 'Draft' },
  { value: 'active', label: 'Active' },
  { value: 'on-hold', label: 'On Hold' },
  { value: 'completed', label: 'Completed' },
];

interface CreateProjectDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  /** Current fiscal year from backend metadata (single source of truth) */
  currentFiscalYear: number;
  /** Playbook slug for AOP metadata (types, natures, priorities from existing uploads) */
  playbookSlug: string;
  /** Optional workspace slug for metadata scoping */
  workspaceSlug?: string;
}

export const CreateProjectDialog = ({
  isOpen,
  onClose,
  onSuccess,
  currentFiscalYear,
  playbookSlug,
  workspaceSlug,
}: CreateProjectDialogProps) => {
  const createProjectMutation = useCreateAOPProject();
  const { searchDepartments } = useSearchDepartments({ pageSize: 100 });
  const { data: aopMetadata } = useFetchAOPProjectMetadata({
    playbookSlug,
    workspaceSlug,
  });
  const [departmentInitialOptions, setDepartmentInitialOptions] = useState<SelectOption[]>([]);

  // Type, Nature, Priority options from existing AOP uploads (fallback to defaults when no metadata)
  const typeOptions: SelectOption[] =
    aopMetadata?.types?.length ?
      aopMetadata.types.map((t) => ({ value: t.value, label: t.label }))
      : DEFAULT_TYPE_OPTIONS;
  const natureOptions: SelectOption[] =
    aopMetadata?.natures?.length ?
      aopMetadata.natures.map((n) => ({ value: n.value, label: n.label }))
      : DEFAULT_NATURE_OPTIONS;
  const priorityOptions: SelectOption[] =
    aopMetadata?.priorities?.length ?
      aopMetadata.priorities.map((p) => ({ value: p.value, label: p.label }))
      : DEFAULT_PRIORITY_OPTIONS;

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [selectedDepartmentOption, setSelectedDepartmentOption] = useState<SelectOption | null>(null);
  const [type, setType] = useState('GROWTH');
  const [nature, setNature] = useState('INFRASTRUCTURE');
  const [priority, setPriority] = useState('p2');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [wbsNumber, setWbsNumber] = useState('');
  const [ioWbsIssued, setIoWbsIssued] = useState(false);
  const [coveredInMytp, setCoveredInMytp] = useState(false);
  const [projectCost, setProjectCost] = useState<number | undefined>();
  const [currency, setCurrency] = useState('INR');
  const [status, setStatus] = useState('draft');
  const [budgetType, setBudgetType] = useState<'budgeted' | 'unbudgeted'>('budgeted');
  const [years, setYears] = useState<ProjectYear[]>([
    { fiscal_year: currentFiscalYear }
  ]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const yearListScrollRef = useRef<HTMLDivElement>(null);
  const prevYearsLengthRef = useRef(years.length);
  const dialogContentRef = useRef<HTMLDivElement>(null);

  // Preload departments when dialog opens (same pattern as proposal AOP project AsyncSelect)
  useEffect(() => {
    if (!isOpen) {
      setDepartmentInitialOptions([]);
      return;
    }
    let cancelled = false;
    void searchDepartments('').then((opts) => {
      if (!cancelled) setDepartmentInitialOptions(opts);
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, searchDepartments]);

  // When AOP metadata loads (or dialog opens), ensure type/nature/priority exist in the option lists
  useEffect(() => {
    if (!isOpen) return;
    const types = aopMetadata?.types?.length
      ? aopMetadata.types.map((t) => ({ value: t.value, label: t.label }))
      : DEFAULT_TYPE_OPTIONS;
    const natures = aopMetadata?.natures?.length
      ? aopMetadata.natures.map((n) => ({ value: n.value, label: n.label }))
      : DEFAULT_NATURE_OPTIONS;
    const priorities = aopMetadata?.priorities?.length
      ? aopMetadata.priorities.map((p) => ({ value: p.value, label: p.label }))
      : DEFAULT_PRIORITY_OPTIONS;
    setType((prev) => (types.some((o) => o.value === prev) ? prev : types[0]?.value ?? prev));
    setNature((prev) => (natures.some((o) => o.value === prev) ? prev : natures[0]?.value ?? prev));
    setPriority((prev) => (priorities.some((o) => o.value === prev) ? prev : priorities[0]?.value ?? prev));
  }, [isOpen, aopMetadata]);


  // Scroll year list to bottom when a new year is added (not on initial load)
  useEffect(() => {
    if (years.length === prevYearsLengthRef.current + 1) {
      requestAnimationFrame(() => {
        const el = yearListScrollRef.current;
        if (el) el.scrollTop = el.scrollHeight;
      });
    }
    prevYearsLengthRef.current = years.length;
  }, [years.length]);

  const handleDepartmentChange = (value: string, option?: SelectOption) => {
    setDepartmentId(value);
    setSelectedDepartmentOption(option || null);
    if (errors.department_id) {
      setErrors(prev => {
        const next = { ...prev };
        delete next.department_id;
        return next;
      });
    }
  };

  const addYear = () => {
    const maxFiscalYear = Math.max(...years.map(y => y.fiscal_year), currentFiscalYear);
    setYears([...years, { fiscal_year: maxFiscalYear + 1 }]);
  };

  const removeYear = (index: number) => {
    if (years.length === 1) return;
    setYears(years.filter((_, i) => i !== index));
  };

  const isUnbudgetedCurrentFyPlannedLocked = (fy: number): boolean =>
    budgetType === 'unbudgeted' && fy === currentFiscalYear;

  const updateYear = (index: number, field: keyof ProjectYear, value: unknown) => {
    setYears(
      years.map((year, i) => {
        if (i !== index) return year;
        if (field === 'planned' && isUnbudgetedCurrentFyPlannedLocked(year.fiscal_year)) {
          return year;
        }
        const next: ProjectYear = { ...year, [field]: value };
        if (field === 'fiscal_year' && budgetType === 'unbudgeted') {
          const fy = typeof value === 'number' ? value : parseInt(String(value), 10) || 0;
          if (fy === currentFiscalYear) {
            next.planned = 0;
          }
        }
        return next;
      })
    );
  };

  const handleBudgetTypeChange = (v: 'budgeted' | 'unbudgeted') => {
    setBudgetType(v);
    if (v === 'unbudgeted') {
      setYears((prev) =>
        prev.map((y) =>
          y.fiscal_year === currentFiscalYear ? { ...y, planned: 0 } : y
        )
      );
    } else {
      setYears((prev) =>
        prev.map((y) =>
          y.fiscal_year === currentFiscalYear && y.planned === 0
            ? { ...y, planned: undefined }
            : y
        )
      );
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Project name is required';
    }
    if (!departmentId) {
      newErrors.department_id = 'Department is required';
    }
    if (years.length === 0) {
      newErrors.years = 'At least one year allocation is required';
    }
    years.forEach((year, index) => {
      if (!year.fiscal_year || year.fiscal_year < 2020 || year.fiscal_year > 2050) {
        newErrors[`year_${index}_fiscal_year`] = 'Valid fiscal year (2020-2050) is required';
      }
      const locked = isUnbudgetedCurrentFyPlannedLocked(year.fiscal_year);
      const planned = locked ? 0 : (year.planned ?? 0);
      if (budgetType === 'budgeted' && (year.planned === undefined || planned <= 0)) {
        newErrors[`year_${index}_planned`] = 'Planned amount must be greater than 0 for budgeted projects';
      } else if (budgetType !== 'budgeted' && planned < 0) {
        newErrors[`year_${index}_planned`] = 'Planned amount must be >= 0';
      }
      if (!locked && year.planned !== undefined && planned > MAX_LAKHS) {
        newErrors[`year_${index}_planned`] = `Planned must be at most ${MAX_LAKHS.toLocaleString('en-IN')} L`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) {
      return;
    }

    try {
      await createProjectMutation.mutateAsync({
        name: name.trim(),
        description: description.trim() || undefined,
        department_id: departmentId,
        type,
        nature,
        priority,
        category: category || undefined,
        location: location || undefined,
        budget_type: budgetType,
        wbs_number: wbsNumber || undefined,
        io_wbs_issued: ioWbsIssued,
        covered_in_mytp: coveredInMytp,
        project_cost: projectCost != null ? lakhsFormToRupees(projectCost) : undefined,
        currency: currency || undefined,
        status,
        years: years.map((year) => ({
          fiscal_year: year.fiscal_year,
          planned:
            budgetType === 'unbudgeted' && year.fiscal_year === currentFiscalYear
              ? 0
              : lakhsFormToRupees(year.planned ?? 0),
          approved: year.approved || 0,
          actuals_till_date: year.actuals_till_date || 0,
          estimate: year.estimate || 0,
          likely: year.likely || 0,
        })),
      });

      handleClose();
      onSuccess?.();
    } catch (error) {
      console.error('Failed to create project:', error);
    }
  };

  const handleClose = () => {
    if (createProjectMutation.isPending) return;

    setName('');
    setDescription('');
    setDepartmentId('');
    setSelectedDepartmentOption(null);
    setType('GROWTH');
    setNature('INFRASTRUCTURE');
    setPriority('p2');
    setCategory('');
    setLocation('');
    setWbsNumber('');
    setIoWbsIssued(false);
    setCoveredInMytp(false);
    setProjectCost(undefined);
    setCurrency('INR');
    setStatus('draft');
    setBudgetType('budgeted');
    setYears([{ fiscal_year: currentFiscalYear }]);
    setErrors({});
    onClose();
  };

  const formatFyLabel = (fy: number) => `FY ${fy - 1}-${String(fy).slice(2)}`;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-full max-w-[calc(100vw-2rem)] sm:max-w-[640px] flex flex-col max-h-[85vh] min-h-0 p-0 gap-0 overflow-hidden">
        <div ref={dialogContentRef} className="flex flex-col flex-1 min-h-0 overflow-hidden">
          <DialogHeader className="px-4 sm:px-6 pt-4 sm:pt-6 pb-3 sm:pb-4 border-b shrink-0">
            <DialogTitle className="text-base font-semibold">Add New Project</DialogTitle>
          </DialogHeader>

          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden" style={{ scrollbarGutter: 'stable' }}>
          <div className="px-4 sm:px-6 py-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="block text-sm font-medium mb-1.5">Project Name *</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => { const n = { ...prev }; delete n.name; return n; });
                  }}
                  placeholder="Enter project name"
                  className="h-9 text-sm w-full"
                />
                {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="description" className="block text-sm font-medium mb-1.5">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter project description"
                  className="min-h-[72px] text-sm resize-none"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="department" className="block text-sm font-medium mb-1.5">Department *</Label>
                <AsyncSelect
                  key={isOpen ? 'dept-open' : 'dept-closed'}
                  value={departmentId}
                  selectedOption={selectedDepartmentOption}
                  onValueChange={handleDepartmentChange}
                  searchFn={searchDepartments}
                  initialOptions={departmentInitialOptions}
                  placeholder="Search or scroll to select department..."
                  searchPlaceholder="Type to filter departments"
                  emptyStateText="Scroll to browse or type to search"
                  minQueryLength={0}
                  autoFocusSearch={false}
                  className="h-9 text-sm"
                  popoverContainerRef={dialogContentRef}
                />
                {errors.department_id && <p className="text-xs text-destructive">{errors.department_id}</p>}
              </div>

              <div className="space-y-2">
                <RadioGroupField
                  name="budget_type"
                  value={budgetType}
                  onValueChange={(v) => handleBudgetTypeChange(v as 'budgeted' | 'unbudgeted')}
                  options={[
                    { value: 'budgeted', label: 'Budgeted' },
                    { value: 'unbudgeted', label: 'Unbudgeted' },
                  ]}
                  label="Budget type"
                  direction="horizontal"
                />
                {budgetType === 'unbudgeted' && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Planned amount for the current fiscal year ({currentFiscalYear}) is fixed at 0. Set planned amounts for other years as needed.
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label className="block text-sm font-medium shrink-0">Year Allocations *</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addYear} className="h-8 text-xs">
                    + Add Year
                  </Button>
                </div>
                {budgetType === 'unbudgeted' && (
                  <p className="text-xs text-muted-foreground">
                    For unbudgeted projects, planned amount for the current fiscal year ({currentFiscalYear}) is fixed at 0 and cannot be edited.
                  </p>
                )}
                {errors.years && <p className="text-xs text-destructive">{errors.years}</p>}
                <div ref={yearListScrollRef} className="space-y-2 max-h-[200px] overflow-y-auto rounded border p-2 bg-muted/30">
                  {years.map((year, index) => {
                    const plannedLocked = isUnbudgetedCurrentFyPlannedLocked(year.fiscal_year);
                    return (
                    <div key={index} className="p-3 rounded border bg-background space-y-2">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium">
                        Year {index + 1}
                        {year.fiscal_year ? (
                          <span className="text-muted-foreground ml-1">({formatFyLabel(year.fiscal_year)})</span>
                        ) : null}
                      </span>
                      {years.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeYear(index)}
                          className="h-6 text-xs text-destructive"
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label htmlFor={`year_${index}_fiscal_year`} className="text-xs font-medium">Fiscal Year *</Label>
                        <Input
                          id={`year_${index}_fiscal_year`}
                          type="number"
                          value={year.fiscal_year || ''}
                          onChange={(e) => updateYear(index, 'fiscal_year', parseInt(e.target.value) || 0)}
                          placeholder={currentFiscalYear ? String(currentFiscalYear) : ''}
                          className="h-9 text-sm"
                          min={2020}
                          max={2050}
                        />
                        {errors[`year_${index}_fiscal_year`] && (
                          <p className="text-[11px] text-destructive mt-1">{errors[`year_${index}_fiscal_year`]}</p>
                        )}
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor={`year_${index}_planned`} className="text-xs font-medium">Planned (L) *</Label>
                        <Input
                          id={`year_${index}_planned`}
                          type="number"
                          step="0.01"
                          value={
                            plannedLocked
                              ? '0'
                              : year.planned === undefined
                                ? ''
                                : year.planned
                          }
                          onChange={(e) => {
                            if (plannedLocked) return;
                            const raw = e.target.value;
                            if (raw === '' || raw === null) {
                              updateYear(index, 'planned', undefined);
                              return;
                            }
                            const num = parseLakhsInput(raw);
                            updateYear(index, 'planned', num);
                          }}
                          disabled={plannedLocked}
                          title={
                            plannedLocked
                              ? 'Unbudgeted projects cannot set planned budget for the current fiscal year'
                              : undefined
                          }
                          className="h-9 text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-inner-spin-button]:m-0 disabled:opacity-70"
                          min={0}
                          max={MAX_LAKHS}
                        />
                        {errors[`year_${index}_planned`] && (
                          <p className="text-[11px] text-destructive mt-1">{errors[`year_${index}_planned`]}</p>
                        )}
                      </div>
                    </div>
                  </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type" className="block text-sm font-medium mb-1.5">Type</Label>
                  <Select
                    value={type}
                    onValueChange={setType}
                    options={typeOptions}
                    className="h-9 text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nature" className="block text-sm font-medium mb-1.5">Nature</Label>
                  <Select
                    value={nature}
                    onValueChange={setNature}
                    options={natureOptions}
                    className="h-9 text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="priority" className="block text-sm font-medium mb-1.5">Priority</Label>
                  <Select
                    value={priority}
                    onValueChange={setPriority}
                    options={priorityOptions}
                    className="h-9 text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category" className="block text-sm font-medium mb-1.5">Category</Label>
                  <Input
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Enter category"
                    className="h-9 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status" className="block text-sm font-medium mb-1.5">Status</Label>
                  <Select
                    id="status"
                    value={status}
                    onValueChange={setStatus}
                    options={STATUS_OPTIONS}
                    className="h-9 text-sm w-full"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="project_cost" className="block text-sm font-medium mb-1.5">Project Cost (L)</Label>
                  <Input
                    id="project_cost"
                    type="number"
                    value={projectCost === undefined ? '' : projectCost}
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (raw === '') {
                        setProjectCost(undefined);
                        return;
                      }
                      const n = Number(raw);
                      if (Number.isFinite(n) && n >= 0) {
                        setProjectCost(n);
                      }
                    }}
                    disabled={budgetType === 'unbudgeted'}
                    className="h-9 text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-inner-spin-button]:m-0"
                    min={0}
                    max={MAX_LAKHS}
                    step="0.01"
                  />
                </div>
              </div>
          </div>
        </div>

          <DialogFooter className="px-4 sm:px-6 py-3 sm:py-4 border-t shrink-0 gap-3 justify-end flex-wrap">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={createProjectMutation.isPending}
              className="h-9 text-sm"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createProjectMutation.isPending}
              className="h-9 text-sm"
            >
              {createProjectMutation.isPending ? 'Creating...' : 'Create Project'}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};

