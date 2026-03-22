/**
 * UpdateProjectDialog Component
 *
 * Dialog for updating existing AOP projects with year allocations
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
  allocated_amount?: number; // Read-only, computed
  reserved_amount?: number; // Read-only, computed
  approved?: number;
  actuals_till_date?: number;
  estimate?: number;
  likely?: number;
}

/** Default options when no AOP metadata is available */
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

interface UpdateProjectDialogProps {
  isOpen: boolean;
  onClose: () => void;
  project: AopProject | null;
  onSuccess?: () => void;
  /** Current fiscal year from backend metadata (single source of truth) */
  currentFiscalYear: number;
  /** Playbook slug for fetching project detail (default: capex) */
  playbookSlug?: string;
}

export const UpdateProjectDialog = ({
  isOpen,
  onClose,
  project,
  onSuccess,
  currentFiscalYear,
  playbookSlug = 'capex',
}: UpdateProjectDialogProps) => {
  const updateProjectMutation = useUpdateAOPProject();
  const { data: projectDetail } = useFetchAOPProjectDetail({
    projectId: project?.id ?? '',
    playbookSlug,
    enabled: isOpen && !!project?.id,
  });
  const { data: aopMetadata } = useFetchAOPProjectMetadata({
    playbookSlug,
  });

  // Type, Nature, Priority options from AOP metadata (same as Create dialog)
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

  // Form state - initialized from project prop (name is read-only; not stored in form state)
  const [description, setDescription] = useState('');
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

  // Initialize form when dialog opens: from detail API if loaded, else from list project; only re-run when detail loads
  useEffect(() => {
    if (!project || !isOpen) return;
    const p = projectDetail ?? project;
    const detailLoaded = !!projectDetail;
    const alreadyInited = lastInitedRef.current?.projectId === project.id && (lastInitedRef.current.hadDetail || !detailLoaded);
    if (alreadyInited) return;
    lastInitedRef.current = { projectId: project.id, hadDetail: detailLoaded };

    setDescription(p.description || '');

    // Type, nature, priority: use API value if it exists in options, else first option (so Select can display)
    const rawType = (p as any).type != null ? String((p as any).type).trim().toUpperCase() : '';
    const rawNature = (p as any).nature != null ? String((p as any).nature).trim().toUpperCase() : '';
    const rawPriority = (p as any).priority != null ? String((p as any).priority).trim() : '';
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
    // Same as Create dialog: reference "Project Cost (L)" only — not total_budget (sum of planned)
    const rawCost = (p as any).project_cost;
    setProjectCost(
      rawCost != null && rawCost !== ''
        ? rupeesToLakhsForm(Number(rawCost))
        : undefined
    );
    setCurrency(p.currency || 'INR');

    const toInt = (v: unknown): number => Math.floor(Number(v)) || 0;
    const plannedFromApiToLakhs = (v: unknown): number =>
      rupeesToLakhsForm(Number(v)) ?? 0;
    const yrs = (p as any).years;
    if (yrs && Array.isArray(yrs) && yrs.length > 0) {
      setYears(
        yrs.map((year: any) => ({
          fiscal_year: toInt(year.fiscal_year) || currentFiscalYear,
          planned: plannedFromApiToLakhs(year.planned),
          allocated_amount: toInt(year.allocated ?? year.allocated_amount),
          reserved_amount: toInt(year.reserved ?? year.reserved_amount),
          actuals_till_date: toInt(year.actuals_till_date),
          estimate: toInt(year.estimate),
          likely: toInt(year.likely),
        }))
      );
    } else {
      setYears([{ fiscal_year: currentFiscalYear, planned: 0 }]);
    }
    setErrors({});
  }, [project?.id, isOpen, projectDetail, project, currentFiscalYear, aopMetadata]);

  useEffect(() => {
    if (!isOpen) lastInitedRef.current = null;
  }, [isOpen]);

  // Scroll year list to bottom when a new year is added (including from Add Project Year dialog), not on initial load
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
    const maxFiscalYear = Math.max(...years.map(y => y.fiscal_year), currentFiscalYear);
    setYears([...years, { fiscal_year: maxFiscalYear + 1, planned: 0 }]);
  };

  const removeYear = (index: number) => {
    if (years.length === 1) return;
    setYears(years.filter((_, i) => i !== index));
  };

  const updateYear = (index: number, field: keyof ProjectYear, value: any) => {
    setYears(years.map((year, i) => 
      i === index ? { ...year, [field]: value } : year
    ));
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

    const projectName = (projectDetail?.name ?? project.name ?? '').trim();
    try {
      await updateProjectMutation.mutateAsync({
        projectId: project.id,
        data: {
          name: projectName,
          description: description.trim() || undefined,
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
          years: years.map(year => ({
            fiscal_year: year.fiscal_year,
            planned: lakhsFormToRupees(year.planned),
            actuals_till_date: year.actuals_till_date || 0,
            estimate: (year as any).estimate || 0,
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
        <DialogHeader className="px-4 sm:px-6 pt-4 sm:pt-6 pb-3 sm:pb-4 border-b shrink-0">
          <DialogTitle className="text-base font-semibold">Edit Project Details</DialogTitle>
        </DialogHeader>

        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden" style={{ scrollbarGutter: 'stable' }}>
          <div className="px-4 sm:px-6 py-4 space-y-4">
          {/* Read-only Project Info */}
          <div className="space-y-2 p-3 bg-muted/50 rounded-md">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Project No:</span>
              <span className="font-medium">{project.project_no}</span>
            </div>
            <div className="flex items-center justify-between text-sm gap-2">
              <span className="text-muted-foreground shrink-0">Project Name:</span>
              <span className="font-medium text-right break-words">
                {projectDetail?.name ?? project.name ?? '—'}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Department:</span>
              <span className="font-medium">{project.department_name || 'N/A'}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Status:</span>
              <span className="font-medium">{project.status_label || project.status || 'N/A'}</span>
            </div>
          </div>

          <div className="space-y-3">
            <div>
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
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label htmlFor="type">Type</Label>
                <Select
                  value={type}
                  onValueChange={setType}
                  options={typeOptions}
                  className="h-9 text-sm"
                />
              </div>

              <div>
                <Label htmlFor="nature">Nature</Label>
                <Select
                  value={nature}
                  onValueChange={setNature}
                  options={natureOptions}
                  className="h-9 text-sm"
                />
              </div>

              <div>
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={priority}
                  onValueChange={setPriority}
                  options={priorityOptions}
                  className="h-9 text-sm"
                />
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

              <div>
                <Label htmlFor="project_cost" className="block text-sm font-medium">
                  Project Cost (L)
                </Label>
                <Input
                  id="project_cost"
                  type="number"
                  value={projectCost === undefined ? '' : projectCost}
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (raw === '' || raw === null) {
                      setProjectCost(undefined);
                      return;
                    }
                    const num = parseLakhsInput(raw);
                    setProjectCost(num);
                  }}
                  className="h-9 text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-inner-spin-button]:m-0"
                  min={0}
                  max={MAX_LAKHS}
                  step="0.01"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <Label className="text-sm font-medium">Year Allocations *</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addYear}
                className="h-8 text-xs"
              >
                + Add Year
              </Button>
            </div>

            {errors.years && (
              <p className="text-xs text-destructive">{errors.years}</p>
            )}

            <div ref={yearListScrollRef} className="space-y-2 max-h-[300px] overflow-y-auto">
              {years.map((year, index) => (
                <div key={index} className="p-3 border rounded-md space-y-2">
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

                  <div className="space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <Label htmlFor={`year_${index}_fiscal_year`} className="text-xs">Fiscal Year *</Label>
                        <Input
                          id={`year_${index}_fiscal_year`}
                          type="number"
                          value={year.fiscal_year || ''}
                          onChange={(e) => updateYear(index, 'fiscal_year', parseInt(e.target.value) || 0)}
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
                        <Label htmlFor={`year_${index}_planned`} className="text-xs">Planned *</Label>
                        <Input
                          id={`year_${index}_planned`}
                          type="number"
                          step="0.01"
                          value={year.planned === 0 ? '' : year.planned}
                          onChange={(e) => {
                            const raw = e.target.value;
                            if (raw === '') {
                              updateYear(index, 'planned', 0);
                              return;
                            }
                            const num = parseLakhsInput(raw);
                            updateYear(index, 'planned', num ?? 0);
                          }}
                          className="h-9 text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-inner-spin-button]:m-0"
                          min={0}
                          max={MAX_LAKHS}
                        />
                        {errors[`year_${index}_planned`] && (
                          <p className="text-[11px] text-destructive mt-1">{errors[`year_${index}_planned`]}</p>
                        )}
                      </div>
                    </div>

                    {/* Read-only computed fields */}
                    {(year.allocated_amount !== undefined && year.allocated_amount > 0) || 
                     (year.reserved_amount !== undefined && year.reserved_amount > 0) ? (
                      <div className="pt-2 border-t space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Allocated:</span>
                          <span className="font-medium">{year.allocated_amount?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }) || '₹0'}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Reserved:</span>
                          <span className="font-medium">{year.reserved_amount?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }) || '₹0'}</span>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}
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
          <Button
            onClick={handleSubmit}
            disabled={updateProjectMutation.isPending}
            className="h-9 text-sm"
          >
            {updateProjectMutation.isPending ? 'Updating...' : 'Update Project'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

