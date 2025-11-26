/**
 * UpdateProjectDialog Component
 *
 * Dialog for updating existing AOP projects with year allocations
 */

'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Button,
  Input,
  Textarea,
  Select,
  AsyncSelect,
  Label,
} from '@synteraiq/design-system';
import { useUpdateAOPProject } from '../../api/useUpdateAOPProject';
import { useSearchDepartments } from '@/src/features/platform/departments/api/useSearchDepartments';
import { getCurrentFiscalYear } from '@/src/features/playbooks/capex/utils/fiscal-year';
import type { SelectOption } from '@synteraiq/design-system';
import type { AopProject } from '../../model/types';

interface ProjectYear {
  fiscal_year: number;
  planned: number;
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
}

export const UpdateProjectDialog = ({
  isOpen,
  onClose,
  project,
  onSuccess,
}: UpdateProjectDialogProps) => {
  const updateProjectMutation = useUpdateAOPProject();
  const { searchDepartments } = useSearchDepartments();

  // Form state - initialized from project prop
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [selectedDepartmentOption, setSelectedDepartmentOption] = useState<SelectOption | null>(null);
  const [type, setType] = useState('GROWTH');
  const [nature, setNature] = useState('INFRASTRUCTURE');
  const [priority, setPriority] = useState('p2');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('draft');
  const [projectCost, setProjectCost] = useState<number | undefined>();
  const [balanceProjectValue, setBalanceProjectValue] = useState<number | undefined>();
  const [years, setYears] = useState<ProjectYear[]>([]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Initialize form from project prop
  useEffect(() => {
    if (project && isOpen) {
      setName(project.name || '');
      setDescription(project.description || '');
      setDepartmentId(project.department_id || '');
      setSelectedDepartmentOption(
        project.department_id
          ? { value: project.department_id, label: project.department_name || 'Department' }
          : null
      );
      setType(project.type || 'GROWTH');
      setNature(project.nature || 'INFRASTRUCTURE');
      setPriority(project.priority || 'p2');
      setCategory(project.category || '');
      setStatus(project.status || 'draft');
      // These fields don't exist on AopProject type - removed
      setProjectCost(undefined);
      setBalanceProjectValue(undefined);
      
      // Initialize years from project
      if (project.years && project.years.length > 0) {
        setYears(
          project.years.map(year => ({
            fiscal_year: year.fiscal_year,
            planned: year.planned || 0,
            approved: year.approved || 0,
            actuals_till_date: year.actuals_till_date || 0,
            estimate: (year as any).estimate || 0, // estimate field may not be in type yet
            likely: year.likely || 0,
          }))
        );
      } else {
        setYears([{ fiscal_year: getCurrentFiscalYear(), planned: 0 }]);
      }
      
      setErrors({});
    }
  }, [project, isOpen]);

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
    const currentFY = getCurrentFiscalYear();
    const maxFiscalYear = Math.max(...years.map(y => y.fiscal_year), currentFY);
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
          type,
          nature,
          priority,
          category: category || undefined,
          status,
          project_cost: projectCost,
          balance_project_value: balanceProjectValue,
          years: years.map(year => ({
            fiscal_year: year.fiscal_year,
            planned: year.planned,
            approved: year.approved || 0,
            actuals_till_date: year.actuals_till_date || 0,
            estimate: (year as any).estimate || 0, // estimate field may not be in type yet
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
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-base font-semibold">Update Project</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-4">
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

            <div>
              <Label htmlFor="department">Department *</Label>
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
              {errors.department_id && (
                <p className="text-[11px] text-destructive mt-1">{errors.department_id}</p>
              )}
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
                <Label htmlFor="status">Status</Label>
                <Select
                  value={status}
                  onValueChange={setStatus}
                  options={[
                    { value: 'draft', label: 'Draft' },
                    { value: 'active', label: 'Active' },
                    { value: 'on-hold', label: 'On Hold' },
                  ]}
                  className="h-9 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Year Allocations */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium">Year Allocations *</h4>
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

            <div className="space-y-2 max-h-[300px] overflow-y-auto">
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

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label htmlFor={`year_${index}_fiscal_year`} className="text-xs">Fiscal Year *</Label>
                      <Input
                        id={`year_${index}_fiscal_year`}
                        type="number"
                        value={year.fiscal_year || ''}
                        onChange={(e) => updateYear(index, 'fiscal_year', parseInt(e.target.value) || 0)}
                        placeholder="2025"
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
                        value={year.planned || ''}
                        onChange={(e) => updateYear(index, 'planned', parseFloat(e.target.value) || 0)}
                        placeholder="0"
                        className="h-9 text-sm"
                        min={0}
                        step="0.01"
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
        </div>

        <div className="pt-4 border-t">
          <div className="flex justify-end gap-2">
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
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

