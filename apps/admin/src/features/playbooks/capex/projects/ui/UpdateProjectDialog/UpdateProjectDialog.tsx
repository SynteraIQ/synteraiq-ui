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
  ScrollArea,
} from '@synteraiq/design-system';
import { useUpdateAOPProject } from '../../api/useUpdateAOPProject';
import { AddProjectYearDialog } from '../AddProjectYearDialog/AddProjectYearDialog';
import type { AopProject } from '../../model/types';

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

interface UpdateProjectDialogProps {
  isOpen: boolean;
  onClose: () => void;
  project: AopProject | null;
  onSuccess?: () => void;
  /** Current fiscal year from backend metadata (single source of truth) */
  currentFiscalYear: number;
}

export const UpdateProjectDialog = ({
  isOpen,
  onClose,
  project,
  onSuccess,
  currentFiscalYear,
}: UpdateProjectDialogProps) => {
  const updateProjectMutation = useUpdateAOPProject();

  // Form state - initialized from project prop
  const [name, setName] = useState('');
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
  const [addYearDialogOpen, setAddYearDialogOpen] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const yearListScrollRef = useRef<HTMLDivElement>(null);
  const prevYearsLengthRef = useRef(years.length);

  // Initialize form from project prop
  useEffect(() => {
    if (project && isOpen) {
      setName(project.name || '');
      setDescription(project.description || '');
      setType(project.type || 'GROWTH');
      setNature(project.nature || 'INFRASTRUCTURE');
      setPriority(project.priority || 'p2');
      setCategory(project.category || '');
      setLocation(project.location || '');
      setWbsNumber(project.wbs_number || '');
      setIoWbsIssued(project.io_wbs_issued || false);
      setCoveredInMytp(project.covered_in_mytp || false);
      setProjectCost(project.total_budget);
      setCurrency(project.currency || 'INR');
      
      // Initialize years from project
      if (project.years && project.years.length > 0) {
        setYears(
          project.years.map(year => ({
            fiscal_year: year.fiscal_year,
            planned: year.planned || 0,
            allocated_amount: year.allocated || 0,
            reserved_amount: year.reserved || 0,
            actuals_till_date: year.actuals_till_date || 0,
            estimate: (year as any).estimate || 0,
            likely: year.likely || 0,
          }))
        );
      } else {
        setYears([{ fiscal_year: currentFiscalYear, planned: 0 }]);
      }
      
      setErrors({});
    }
  }, [project, isOpen]);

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

    if (!name.trim()) {
      newErrors.name = 'Project name is required';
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
      if (!Number.isInteger(year.planned)) {
        newErrors[`year_${index}_planned`] = 'Planned must be a whole number';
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
          type,
          nature,
          priority,
          category: category || undefined,
          location: location || undefined,
          wbs_number: wbsNumber || undefined,
          io_wbs_issued: ioWbsIssued,
          covered_in_mytp: coveredInMytp,
          project_cost: projectCost,
          currency: currency || undefined,
          years: years.map(year => ({
            fiscal_year: year.fiscal_year,
            planned: year.planned,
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

  const handleAddYearSuccess = (newYear?: { fiscal_year: number; planned: number; approved?: number; actuals_till_date?: number; estimate?: number; likely?: number }) => {
    setAddYearDialogOpen(false);
    if (newYear) {
      setYears(prev => [...prev, {
        fiscal_year: newYear.fiscal_year,
        planned: newYear.planned,
        allocated_amount: 0,
        reserved_amount: 0,
        actuals_till_date: newYear.actuals_till_date ?? 0,
        estimate: newYear.estimate ?? 0,
        likely: newYear.likely ?? 0,
      }]);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[640px] flex flex-col max-h-[90vh] p-0 gap-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-4 border-b shrink-0">
          <DialogTitle className="text-base font-semibold">Edit Project Details</DialogTitle>
        </DialogHeader>

        <ScrollArea className="flex-1 min-h-0">
          <div className="px-6 py-4 space-y-4">
          {/* Read-only Project Info */}
          <div className="space-y-2 p-3 bg-muted/50 rounded-md">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Project No:</span>
              <span className="font-medium">{project.project_no}</span>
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

          {/* Basic Information */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium">Basic Information</h4>
            
            <div>
              <Label htmlFor="name">Project Name *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) {
                    setErrors(prev => {
                      const next = { ...prev };
                      delete next.name;
                      return next;
                    });
                  }
                }}
                placeholder="Enter project name"
                className="h-9 text-sm"
              />
              {errors.name && (
                <p className="text-[11px] text-destructive mt-1">{errors.name}</p>
              )}
            </div>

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

          {/* Classification */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium">Classification</h4>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="type">Type</Label>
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

              <div>
                <Label htmlFor="nature">Nature</Label>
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

              <div>
                <Label htmlFor="priority">Priority</Label>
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
          </div>

          {/* Project Cost */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium">Project Cost</h4>
            <div>
              <Label htmlFor="project_cost">Project Cost</Label>
              <Input
                id="project_cost"
                type="number"
                value={projectCost || ''}
                onChange={(e) => setProjectCost(e.target.value ? parseFloat(e.target.value) : undefined)}
                placeholder="0.00"
                className="h-9 text-sm"
                min={0}
                step="0.01"
              />
            </div>
          </div>

          {/* Year Allocations */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h4 className="text-sm font-medium">Year Allocations *</h4>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setAddYearDialogOpen(true)}
                  className="h-8 text-xs"
                >
                  Add Project Year
                </Button>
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
                    <div className="grid grid-cols-2 gap-2">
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
                          step={1}
                          value={year.planned === 0 ? '' : year.planned}
                          onChange={(e) => updateYear(index, 'planned', Math.floor(Number(e.target.value)) || 0)}
                          className="h-9 text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-inner-spin-button]:m-0"
                          min={0}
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
        </ScrollArea>

        <DialogFooter className="px-6 py-4 border-t shrink-0 gap-3 justify-end">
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

      <AddProjectYearDialog
        isOpen={addYearDialogOpen}
        onClose={() => setAddYearDialogOpen(false)}
        projectId={project.id}
        existingYears={years.map(y => y.fiscal_year)}
        currentFiscalYear={currentFiscalYear}
        onSuccess={handleAddYearSuccess}
      />
    </Dialog>
  );
};

