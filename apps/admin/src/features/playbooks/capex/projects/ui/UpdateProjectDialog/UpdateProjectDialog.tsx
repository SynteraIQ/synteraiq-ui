/**
 * UpdateProjectDialog Component
 *
 * Dialog for updating existing AOP projects with year allocations
 */

'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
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
  Label,
} from '@synteraiq/design-system';
import { useUpdateAOPProject } from '../../api/useUpdateAOPProject';
import { useFetchAOPProjectMetadata } from '../../api/useFetchAOPProjectMetadata';
import { useFetchAOPProjectDetail } from '@/src/features/playbooks/capex/aop/api/useFetchAOPProjectDetail';
import {
  lakhsFormToRupees,
  parseLakhsInput,
  rupeesToLakhsForm,
  MAX_LAKHS,
} from '../../utils/aopAmountLakhs';
import type { AopProject } from '../../model/types';
import type { SelectOption } from '@synteraiq/design-system';

interface ProjectYear {
  fiscal_year: number;
  planned: number;
  allocated_amount?: number;
  reserved_amount?: number;
  approved?: number;
  actuals_till_date?: number;
  estimate?: number;
  likely?: number;
}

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

function normalizeStatusForSelect(raw: string | undefined): string {
  if (!raw) return 'draft';
  const s = String(raw).trim().toLowerCase();
  const allowed = new Set(STATUS_OPTIONS.map((o) => o.value));
  if (allowed.has(s)) return s;
  if (s.includes('hold')) return 'on-hold';
  if (s.includes('complete')) return 'completed';
  if (s.includes('active')) return 'active';
  if (s.includes('draft')) return 'draft';
  return 'draft';
}

interface UpdateProjectDialogProps {
  isOpen: boolean;
  onClose: () => void;
  project: AopProject | null;
  onSuccess?: () => void;
  currentFiscalYear: number;
  playbookSlug?: string;
  /** Workspace slug for AOP metadata API (same as Create dialog); falls back to route `[slug]` */
  workspaceSlug?: string;
}


export const UpdateProjectDialog = ({
  isOpen,
  onClose,
  project,
  onSuccess,
  currentFiscalYear,
  playbookSlug = 'capex',
  workspaceSlug: workspaceSlugProp,
}: UpdateProjectDialogProps) => {
  const params = useParams();
  const workspaceSlug =
    workspaceSlugProp ?? (params as { workspaceSlug?: string }).workspaceSlug;

  const updateProjectMutation = useUpdateAOPProject();

  const { data: projectDetail } = useFetchAOPProjectDetail({
    projectId: project?.id ?? '',
    playbookSlug,
    enabled: isOpen && !!project?.id,
  });
  const { data: aopMetadata } = useFetchAOPProjectMetadata({
    playbookSlug,
    workspaceSlug,
  });

  const dialogContentRef = useRef<HTMLDivElement>(null);

  const typeOptions: SelectOption[] =
    aopMetadata?.types?.length
      ? aopMetadata.types.map((t) => ({ value: t.value, label: t.label }))
      : DEFAULT_TYPE_OPTIONS;
  const natureOptions: SelectOption[] =
    aopMetadata?.natures?.length
      ? aopMetadata.natures.map((n) => ({ value: n.value, label: n.label }))
      : DEFAULT_NATURE_OPTIONS;
  const priorityOptions: SelectOption[] =
    aopMetadata?.priorities?.length
      ? aopMetadata.priorities.map((p) => ({ value: p.value, label: p.label }))
      : DEFAULT_PRIORITY_OPTIONS;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [selectedDepartmentOption, setSelectedDepartmentOption] = useState<SelectOption | null>(null);
  const [status, setStatus] = useState('draft');
  const [budgetType, setBudgetType] = useState<'budgeted' | 'unbudgeted'>('budgeted');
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
  const [years, setYears] = useState<ProjectYear[]>([]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const yearListScrollRef = useRef<HTMLDivElement>(null);
  const prevYearsLengthRef = useRef(years.length);
  const lastInitedRef = useRef<{ projectId: string; hadDetail: boolean } | null>(null);

  useEffect(() => {
    if (!project || !isOpen) return;
    const p = projectDetail ?? project;
    const detailLoaded = !!projectDetail;
    const alreadyInited = lastInitedRef.current?.projectId === project.id && (lastInitedRef.current.hadDetail || !detailLoaded);
    if (alreadyInited) return;
    lastInitedRef.current = { projectId: project.id, hadDetail: detailLoaded };

    setName((p.name || project.name || '').trim());
    const rawDesc = p.description;
    setDescription(rawDesc && String(rawDesc) !== '0' ? String(rawDesc) : '');

    const deptId = (p as AopProject).department_id || project.department_id;
    setDepartmentId(deptId || '');
    const deptName = p.department_name || project.department_name || '';
    setSelectedDepartmentOption(deptId ? { value: deptId, label: deptName || deptId } : null);

    setStatus(normalizeStatusForSelect((p as AopProject).status ?? project.status));

    const bt = (p as AopProject).budget_type ?? project.budget_type;
    setBudgetType(bt === 'unbudgeted' ? 'unbudgeted' : 'budgeted');

    const rawType = (p as { type?: string }).type != null ? String((p as { type?: string }).type).trim().toUpperCase() : '';
    const rawNature = (p as { nature?: string }).nature != null ? String((p as { nature?: string }).nature).trim().toUpperCase() : '';
    const rawPriority = (p as { priority?: string }).priority != null ? String((p as { priority?: string }).priority).trim() : '';
    const types = aopMetadata?.types?.length ? aopMetadata.types.map((t) => ({ value: t.value, label: t.label })) : DEFAULT_TYPE_OPTIONS;
    const natures = aopMetadata?.natures?.length ? aopMetadata.natures.map((n) => ({ value: n.value, label: n.label })) : DEFAULT_NATURE_OPTIONS;
    const priorities = aopMetadata?.priorities?.length ? aopMetadata.priorities.map((pr) => ({ value: pr.value, label: pr.label })) : DEFAULT_PRIORITY_OPTIONS;
    setType(types.some((o) => o.value === rawType) ? rawType : (types[0]?.value ?? 'GROWTH'));
    setNature(natures.some((o) => o.value === rawNature) ? rawNature : (natures[0]?.value ?? 'INFRASTRUCTURE'));
    setPriority(priorities.some((o) => o.value === rawPriority) ? rawPriority : (priorities[0]?.value ?? 'p2'));
    setCategory(p.category || '');
    setLocation(p.location || '');
    setWbsNumber(p.wbs_number || '');
    setIoWbsIssued(p.io_wbs_issued || false);
    setCoveredInMytp(p.covered_in_mytp || false);
    const rawCost = (p as { project_cost?: unknown }).project_cost ?? (project as { project_cost?: unknown }).project_cost;
    setProjectCost(
      rawCost != null && rawCost !== ''
        ? rupeesToLakhsForm(Number(rawCost))
        : undefined
    );
    const cur = (p as AopProject).currency || project.currency || 'INR';
    setCurrency(String(cur).toUpperCase().slice(0, 3));

    const toInt = (v: unknown): number => Math.floor(Number(v)) || 0;
    const plannedFromApiToLakhs = (v: unknown): number => rupeesToLakhsForm(Number(v)) ?? 0;
    const isUnbudgeted = bt === 'unbudgeted';
    const yrs = (p as { years?: unknown[] }).years;
    if (yrs && Array.isArray(yrs) && yrs.length > 0) {
      setYears(
        yrs.map((year: unknown) => {
          const y = year as Record<string, unknown>;
          const fy = toInt(y.fiscal_year) || currentFiscalYear;
          const plannedLakhs = plannedFromApiToLakhs(y.planned);
          return {
            fiscal_year: fy,
            planned: isUnbudgeted && fy === currentFiscalYear ? 0 : plannedLakhs,
            allocated_amount: toInt(y.allocated ?? y.allocated_amount),
            reserved_amount: toInt(y.reserved ?? y.reserved_amount),
            actuals_till_date: toInt(y.actuals_till_date),
            estimate: toInt(y.estimate),
            likely: toInt(y.likely),
          };
        })
      );
    } else {
      setYears([{ fiscal_year: currentFiscalYear, planned: 0 }]);
    }
    setErrors({});
  }, [project?.id, isOpen, projectDetail, project, currentFiscalYear, aopMetadata]);

  useEffect(() => {
    if (!isOpen) lastInitedRef.current = null;
  }, [isOpen]);

  useEffect(() => {
    if (years.length === prevYearsLengthRef.current + 1) {
      requestAnimationFrame(() => {
        const el = yearListScrollRef.current;
        if (el) el.scrollTop = el.scrollHeight;
      });
    }
    prevYearsLengthRef.current = years.length;
  }, [years.length]);

  const addYear = () => {
    const maxFiscalYear = Math.max(...years.map((y) => y.fiscal_year), currentFiscalYear);
    setYears([...years, { fiscal_year: maxFiscalYear + 1, planned: 0 }]);
  };

  const removeYear = (index: number) => {
    if (years.length === 1) return;
    setYears(years.filter((_, i) => i !== index));
  };

  const isUnbudgetedCurrentFyPlannedLocked = (
    fy: number
  ): boolean => budgetType === 'unbudgeted' && fy === currentFiscalYear;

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

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (years.length === 0) {
      newErrors.years = 'At least one year allocation is required';
    }
    years.forEach((year, index) => {
      if (!year.fiscal_year || year.fiscal_year < 2020 || year.fiscal_year > 2050) {
        newErrors[`year_${index}_fiscal_year`] = 'Valid fiscal year (2020-2050) is required';
      }
      if (year.planned < 0) {
        newErrors[`year_${index}_planned`] = 'Planned amount must be >= 0';
      }
      if (year.planned > MAX_LAKHS) {
        newErrors[`year_${index}_planned`] = `Planned must be at most ${MAX_LAKHS.toLocaleString('en-IN')} L`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!project?.id || !validate()) {
      return;
    }

    try {
      await updateProjectMutation.mutateAsync({
        projectId: project.id,
        data: {
          name: name.trim(),
          description: description.trim() || undefined,
          department_id: departmentId,
          status,
          budget_type: budgetType,
          type,
          nature,
          priority,
          category: category || undefined,
          location: location || undefined,
          wbs_number: wbsNumber || undefined,
          io_wbs_issued: ioWbsIssued,
          covered_in_mytp: coveredInMytp,
          project_cost: projectCost != null ? lakhsFormToRupees(projectCost) : undefined,
          currency: currency || undefined,
          years: years.map((year) => ({
            fiscal_year: year.fiscal_year,
            planned:
              budgetType === 'unbudgeted' && year.fiscal_year === currentFiscalYear
                ? 0
                : lakhsFormToRupees(year.planned),
            actuals_till_date: year.actuals_till_date || 0,
            estimate: year.estimate || 0,
            likely: year.likely || 0,
          })),
        },
      });

      handleClose();
      onSuccess?.();
    } catch (error) {
      console.error('Failed to update project:', error);
    }
  };

  const handleClose = () => {
    if (updateProjectMutation.isPending) return;
    setErrors({});
    onClose();
  };

  if (!project) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-full max-w-[calc(100vw-2rem)] sm:max-w-[640px] flex flex-col max-h-[85vh] min-h-0 p-0 gap-0 overflow-hidden">
        <div ref={dialogContentRef} className="flex flex-col flex-1 min-h-0 overflow-hidden">
          <DialogHeader className="px-4 sm:px-6 pt-4 sm:pt-6 pb-3 sm:pb-4 border-b shrink-0">
            <DialogTitle className="text-base font-semibold">Edit Project Details</DialogTitle>
          </DialogHeader>

          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden" style={{ scrollbarGutter: 'stable' }}>
            <div className="px-4 sm:px-6 py-4 space-y-4">
                <p className="text-xs text-muted-foreground">
                  Project No: <span className="font-medium text-foreground">{project.project_no}</span>
                  <span className="mx-2">·</span>
                  Department: <span className="font-medium text-foreground">{selectedDepartmentOption?.label || project.department_name || '—'}</span>
                  <span className="mx-2">·</span>
                  Budget Type: <span className="font-medium text-foreground">{budgetType === 'unbudgeted' ? 'Unbudgeted' : 'Budgeted'}</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  Project Name: <span className="font-medium text-foreground">{name}</span>
                </p>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Enter project description"
                    className="min-h-[80px] text-sm"
                    rows={3}
                  />
                </div>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <Label className="text-sm font-medium">Year Allocations *</Label>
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
                <div ref={yearListScrollRef} className="space-y-2 max-h-[300px] overflow-y-auto rounded border p-2 bg-muted/30">
                  {years.map((year, index) => {
                    const plannedLocked = isUnbudgetedCurrentFyPlannedLocked(year.fiscal_year);
                    return (
                    <div key={index} className="p-3 border rounded-md bg-background space-y-2">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium">Year {index + 1}</span>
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
                        <div>
                          <Label htmlFor={`year_${index}_fiscal_year`} className="text-xs">
                            Fiscal Year *
                          </Label>
                          <Input
                            id={`year_${index}_fiscal_year`}
                            type="number"
                            value={year.fiscal_year || ''}
                            onChange={(e) => updateYear(index, 'fiscal_year', parseInt(e.target.value, 10) || 0)}
                            placeholder={currentFiscalYear?.toString() || ''}
                            className="h-9 text-sm"
                            min={2020}
                            max={2050}
                          />
                          {errors[`year_${index}_fiscal_year`] && (
                            <p className="text-[11px] text-destructive mt-1">{errors[`year_${index}_fiscal_year`]}</p>
                          )}
                        </div>
                        <div>
                          <Label htmlFor={`year_${index}_planned`} className="text-xs">
                            Planned (L) *
                          </Label>
                          <Input
                            id={`year_${index}_planned`}
                            type="number"
                            step="0.01"
                            value={
                              plannedLocked
                                ? '0'
                                : year.planned === 0
                                  ? ''
                                  : year.planned
                            }
                            onChange={(e) => {
                              if (plannedLocked) return;
                              const raw = e.target.value;
                              if (raw === '') {
                                updateYear(index, 'planned', 0);
                                return;
                              }
                              const num = parseLakhsInput(raw);
                              updateYear(index, 'planned', num ?? 0);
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
                      {(year.allocated_amount !== undefined && year.allocated_amount > 0) ||
                      (year.reserved_amount !== undefined && year.reserved_amount > 0) ? (
                        <div className="pt-2 border-t space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">Allocated:</span>
                            <span className="font-medium">
                              {year.allocated_amount?.toLocaleString('en-IN', {
                                style: 'currency',
                                currency: 'INR',
                                maximumFractionDigits: 0,
                              }) || '₹0'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">Reserved:</span>
                            <span className="font-medium">
                              {year.reserved_amount?.toLocaleString('en-IN', {
                                style: 'currency',
                                currency: 'INR',
                                maximumFractionDigits: 0,
                              }) || '₹0'}
                            </span>
                          </div>
                        </div>
                      ) : null}
                    </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="type">Type</Label>
                    <Select value={type} onValueChange={setType} options={typeOptions} className="h-9 text-sm" />
                  </div>
                  <div>
                    <Label htmlFor="nature">Nature</Label>
                    <Select value={nature} onValueChange={setNature} options={natureOptions} className="h-9 text-sm" />
                  </div>
                  <div>
                    <Label htmlFor="priority">Priority</Label>
                    <Select value={priority} onValueChange={setPriority} options={priorityOptions} className="h-9 text-sm" />
                  </div>
                  <div>
                    <Label htmlFor="category">Category</Label>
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
                    <Label htmlFor="upd_status">Status</Label>
                    <Select
                      id="upd_status"
                      value={status}
                      onValueChange={setStatus}
                      options={STATUS_OPTIONS}
                      className="h-9 text-sm w-full"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="upd_project_cost">Project Cost (L)</Label>
                    <Input
                      id="upd_project_cost"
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
              disabled={updateProjectMutation.isPending}
              className="h-9 text-sm"
            >
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={updateProjectMutation.isPending} className="h-9 text-sm">
              {updateProjectMutation.isPending ? 'Updating...' : 'Update Project'}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};
