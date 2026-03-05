/**
 * CreateProjectDialog Component
 *
 * Dialog for creating new AOP projects with year allocations
 */

'use client';

import { useState, useEffect } from 'react';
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
  Checkbox,
  ScrollArea,
} from '@synteraiq/design-system';
import { useCreateAOPProject } from '../../api/useCreateAOPProject';
import { useSearchDepartments } from '@/src/features/platform/departments/api/useSearchDepartments';
import type { SelectOption } from '@synteraiq/design-system';

interface ProjectYear {
  fiscal_year: number;
  planned: number;
  approved?: number;
  actuals_till_date?: number;
  estimate?: number;
  likely?: number;
}

interface CreateProjectDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  /** Current fiscal year from backend metadata (single source of truth) */
  currentFiscalYear: number;
}

export const CreateProjectDialog = ({
  isOpen,
  onClose,
  onSuccess,
  currentFiscalYear,
}: CreateProjectDialogProps) => {
  const createProjectMutation = useCreateAOPProject();
  const { searchDepartments } = useSearchDepartments();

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
    { fiscal_year: currentFiscalYear, planned: 0 }
  ]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  // When Unbudgeted, keep current fiscal year planned = 0
  useEffect(() => {
    if (budgetType === 'unbudgeted') {
      setYears(prev =>
        prev.map(y =>
          y.fiscal_year === currentFiscalYear ? { ...y, planned: 0 } : y
        )
      );
    }
  }, [budgetType, currentFiscalYear]);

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
    setYears([...years, { fiscal_year: maxFiscalYear + 1, planned: 0 }]);
  };

  const removeYear = (index: number) => {
    if (years.length === 1) return;
    setYears(years.filter((_, i) => i !== index));
  };

  const updateYear = (index: number, field: keyof ProjectYear, value: any) => {
    setYears(years.map((year, i) => {
      if (i !== index) return year;
      // Unbudgeted: current fiscal year planned must stay 0
      if (budgetType === 'unbudgeted' && field === 'planned' && year.fiscal_year === currentFiscalYear) {
        return { ...year, planned: 0 };
      }
      return { ...year, [field]: value };
    }));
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
      if (year.planned < 0) {
        newErrors[`year_${index}_planned`] = 'Planned amount must be >= 0';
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
        project_cost: projectCost,
        currency: currency || undefined,
        status,
        years: years.map(year => ({
          fiscal_year: year.fiscal_year,
          planned: year.planned,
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
    setYears([{ fiscal_year: currentFiscalYear, planned: 0 }]);
    setErrors({});
    onClose();
  };

  const formatFyLabel = (fy: number) => `FY ${fy - 1}-${String(fy).slice(2)}`;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[640px] flex flex-col max-h-[90vh] p-0 gap-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-4 border-b shrink-0">
          <DialogTitle className="text-base font-semibold">Add New Project</DialogTitle>
        </DialogHeader>

        <ScrollArea className="flex-1 min-h-0">
          <div className="px-6 py-4 space-y-5">
            {/* Identity */}
            <section className="space-y-3">
              <p className="text-xs font-medium text-muted-foreground">Identity</p>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="name" className="text-sm font-medium">Project Name *</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => { const n = { ...prev }; delete n.name; return n; });
                    }}
                    placeholder="Enter project name"
                    className="h-9 text-sm"
                  />
                  {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="description" className="text-sm font-medium">Description</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Enter project description"
                    className="min-h-[72px] text-sm resize-none"
                    rows={3}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="department" className="text-sm font-medium">Department *</Label>
                  <AsyncSelect
                    value={departmentId}
                    selectedOption={selectedDepartmentOption}
                    onValueChange={handleDepartmentChange}
                    searchFn={searchDepartments}
                    placeholder="Search departments..."
                    searchPlaceholder="Type to search departments"
                    minQueryLength={0}
                    className="h-9 text-sm"
                  />
                  {errors.department_id && <p className="text-xs text-destructive">{errors.department_id}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="location" className="text-sm font-medium">Location</Label>
                  <Input
                    id="location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Enter project location"
                    className="h-9 text-sm"
                  />
                </div>
              </div>
            </section>

            {/* Budget */}
            <section className="space-y-3">
              <p className="text-xs font-medium text-muted-foreground">Budget</p>
              <div className="space-y-1.5">
                <Label htmlFor="budget_type" className="text-sm font-medium">Budget type</Label>
                <Select
                  id="budget_type"
                  value={budgetType}
                  onValueChange={(v) => setBudgetType(v as 'budgeted' | 'unbudgeted')}
                  options={[
                    { value: 'budgeted', label: 'Budgeted' },
                    { value: 'unbudgeted', label: 'Unbudgeted' },
                  ]}
                  className="h-9 text-sm w-full max-w-[200px]"
                />
                {budgetType === 'unbudgeted' && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Unbudgeted projects have zero planned budget for the current year.
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Year Allocations *</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addYear} className="h-8 text-xs">
                    + Add Year
                  </Button>
                </div>
                {errors.years && <p className="text-xs text-destructive">{errors.years}</p>}
                <div className="space-y-2 max-h-[200px] overflow-y-auto rounded border p-2 bg-muted/30">
                  {years.map((year, index) => (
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
                    <div className="grid grid-cols-2 gap-2">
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
                        <Label htmlFor={`year_${index}_planned`} className="text-xs font-medium">Planned *</Label>
                        <Input
                          id={`year_${index}_planned`}
                          type="number"
                          value={year.planned ?? ''}
                          onChange={(e) => updateYear(index, 'planned', parseFloat(e.target.value) || 0)}
                          placeholder="0"
                          className="h-9 text-sm"
                          min={0}
                          step="0.01"
                          disabled={budgetType === 'unbudgeted' && year.fiscal_year === currentFiscalYear}
                        />
                        {errors[`year_${index}_planned`] && (
                          <p className="text-[11px] text-destructive mt-1">{errors[`year_${index}_planned`]}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                </div>
              </div>
            </section>

            {/* Classification */}
            <section className="space-y-3">
              <p className="text-xs font-medium text-muted-foreground">Classification</p>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="type" className="text-sm font-medium">Type</Label>
                  <Select
                    value={type}
                    onValueChange={setType}
                    options={[
                      { value: 'GROWTH', label: 'Growth' },
                      { value: 'MAINTENANCE', label: 'Maintenance' },
                      { value: 'REPLACEMENT', label: 'Replacement' },
                    ]}
                    className="h-9 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="nature" className="text-sm font-medium">Nature</Label>
                  <Select
                    value={nature}
                    onValueChange={setNature}
                    options={[
                      { value: 'INFRASTRUCTURE', label: 'Infrastructure' },
                      { value: 'SOFTWARE', label: 'Software' },
                      { value: 'EQUIPMENT', label: 'Equipment' },
                    ]}
                    className="h-9 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="priority" className="text-sm font-medium">Priority</Label>
                  <Select
                    value={priority}
                    onValueChange={setPriority}
                    options={[
                      { value: 'p1', label: 'P1 - Critical' },
                      { value: 'p2', label: 'P2 - High' },
                      { value: 'p3', label: 'P3 - Medium' },
                      { value: 'p4', label: 'P4 - Low' },
                    ]}
                    className="h-9 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="category" className="text-sm font-medium">Category</Label>
                  <Input
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Enter category"
                    className="h-9 text-sm"
                  />
                </div>
              </div>
            </section>

            {/* Optional */}
            <section className="space-y-3">
              <p className="text-xs font-medium text-muted-foreground">Optional</p>
              <div className="space-y-1.5">
                <Label htmlFor="status" className="text-sm font-medium">Status</Label>
                <Select
                  id="status"
                  value={status}
                  onValueChange={setStatus}
                  options={[
                    { value: 'draft', label: 'Draft' },
                    { value: 'active', label: 'Active' },
                    { value: 'on-hold', label: 'On Hold' },
                  ]}
                  className="h-9 text-sm w-full max-w-[180px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="wbs_number" className="text-sm font-medium">WBS Number</Label>
                  <Input
                    id="wbs_number"
                    value={wbsNumber}
                    onChange={(e) => setWbsNumber(e.target.value)}
                    placeholder="Enter WBS number"
                    className="h-9 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="currency" className="text-sm font-medium">Currency</Label>
                  <Select
                    value={currency}
                    onValueChange={setCurrency}
                    options={[
                      { value: 'INR', label: 'INR (₹)' },
                      { value: 'USD', label: 'USD ($)' },
                      { value: 'EUR', label: 'EUR (€)' },
                    ]}
                    className="h-9 text-sm"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-6 pt-1">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="io_wbs_issued"
                    checked={ioWbsIssued}
                    onCheckedChange={(checked) => setIoWbsIssued(checked === true)}
                  />
                  <Label htmlFor="io_wbs_issued" className="text-sm font-normal cursor-pointer">
                    IO/WBS Issued
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="covered_in_mytp"
                    checked={coveredInMytp}
                    onCheckedChange={(checked) => setCoveredInMytp(checked === true)}
                  />
                  <Label htmlFor="covered_in_mytp" className="text-sm font-normal cursor-pointer">
                    Covered in MYTP
                  </Label>
                </div>
              </div>
              <div className="space-y-1.5 max-w-[200px]">
                <Label htmlFor="project_cost" className="text-sm font-medium">Project Cost</Label>
                <Input
                  id="project_cost"
                  type="number"
                  value={projectCost ?? ''}
                  onChange={(e) => setProjectCost(e.target.value ? parseFloat(e.target.value) : undefined)}
                  placeholder="0.00"
                  className="h-9 text-sm"
                  min={0}
                  step="0.01"
                />
              </div>
            </section>
          </div>
        </ScrollArea>

        <DialogFooter className="px-6 py-4 border-t shrink-0 gap-3 justify-end">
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
      </DialogContent>
    </Dialog>
  );
};

