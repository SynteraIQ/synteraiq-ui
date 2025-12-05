'use client';

import { useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { Button, Input, Badge } from '@synteraiq/design-system';
import { Plus, Trash2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useFetchProjectsWithBudget } from '@/src/features/playbooks/capex/proposals/api/useFetchProjectsWithBudget';
import { useCurrencySymbol, useCurrencyUnit } from '@/src/features/platform/account/hooks/useAccountSettings';
import {
  formatCrossUtilAmount,
  getDisplayUnitSuffix,
  getUnitMultiplier,
  normalizeDisplayUnit,
} from '@/src/features/playbooks/capex/cross-utilization/utils/amount-utils';

interface ProjectAllocation {
  aop_project_id: string;
  allocated_amount: number;
  project_name?: string;
}

interface ProjectAllocationFormProps {
  departmentId?: string; // Optional - if not provided, shows all departments' projects
  fiscalYear: number;
  requestedAmount: number;
  onAllocationsChange: (allocations: ProjectAllocation[]) => void;
  isSpgAllocation?: boolean; // Indicates SPG allocating from all departments
}

/**
 * HOD Project Allocation Form
 *
 * Clean Linear style form for HOD to allocate budgets from department's AOP projects.
 * Shows available projects, allows selecting multiple with amounts.
 * Displays running total vs requested amount.
 */
export const ProjectAllocationForm = ({
  departmentId,
  fiscalYear,
  requestedAmount,
  onAllocationsChange,
  isSpgAllocation = false,
}: ProjectAllocationFormProps) => {
  const params = useParams();
  const playbookSlug = (params?.playbookSlug as string) || 'capex';
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const currencySymbol = useCurrencySymbol();
  const normalizedUnit = normalizeDisplayUnit(useCurrencyUnit());
  const multiplier = getUnitMultiplier(normalizedUnit);
  const displayUnit = getDisplayUnitSuffix(normalizedUnit);

  // Convert between absolute and display values
  const toDisplayValue = (absolute: number) => {
    if (absolute === 0) return '';
    // Round to 4 decimal places to avoid floating-point precision display issues
    const displayValue = absolute / multiplier;
    const rounded = Math.round(displayValue * 10000) / 10000;
    return rounded.toString();
  };
  const toAbsoluteValue = (display: number) => display * multiplier;

  const [allocations, setAllocations] = useState<ProjectAllocation[]>([]);

  // Fetch available projects with budget
  // If isSpgAllocation, don't filter by department (fetch all)
  const { data: projects = [], isLoading } = useFetchProjectsWithBudget({
    playbookSlug,
    workspaceSlug,
    department_id: isSpgAllocation ? undefined : departmentId,
    fiscal_year: fiscalYear,
    enabled: !!fiscalYear,
  });

  console.log('🔍 ProjectAllocationForm:', {
    departmentId,
    fiscalYear,
    projectsCount: projects.length,
    isLoading,
    isSpgAllocation,
    fetchingFromAllDepartments: isSpgAllocation && !departmentId,
  });

  // Calculate totals
  const totalAllocated = useMemo(() => {
    return allocations.reduce((sum, alloc) => sum + (alloc.allocated_amount || 0), 0);
  }, [allocations]);

  const shortfall = Math.max(0, requestedAmount - totalAllocated);
  const isFullyAllocated = totalAllocated >= requestedAmount;
  const hasOverAllocation = totalAllocated > requestedAmount;

  // Add new allocation row
  const handleAddProject = () => {
    setAllocations([
      ...allocations,
      { aop_project_id: '', allocated_amount: 0 },
    ]);
  };

  // Remove allocation row
  const handleRemoveProject = (index: number) => {
    const newAllocations = allocations.filter((_, i) => i !== index);
    setAllocations(newAllocations);
    onAllocationsChange(newAllocations);
  };

  // Update allocation
  const handleUpdateAllocation = (index: number, field: keyof ProjectAllocation, value: any) => {
    const newAllocations = [...allocations];

    // If updating amount, convert from display value to absolute value
    if (field === 'allocated_amount') {
      const displayValue = parseFloat(value) || 0;
      newAllocations[index] = { ...newAllocations[index], [field]: toAbsoluteValue(displayValue) };
    } else {
      newAllocations[index] = { ...newAllocations[index], [field]: value };
    }

    // If project selected, add name
    if (field === 'aop_project_id' && value) {
      const project = projects.find(p => p.id === value);
      if (project) {
        newAllocations[index].project_name = project.name;
      }
    }

    setAllocations(newAllocations);
    onAllocationsChange(newAllocations);
  };

  if (isLoading) {
    return <div className="text-sm text-muted-foreground">Loading available projects...</div>;
  }

  if (projects.length === 0) {
    return (
      <div className="p-4 border border-amber-200 bg-amber-50 rounded-md">
        <p className="text-sm text-amber-800">
          {isSpgAllocation 
            ? 'No AOP projects with available budget found across all departments.'
            : 'No projects with available budget found in this department.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* SPG Mode Indicator */}
      {isSpgAllocation && (
        <div className="text-xs text-muted-foreground bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded px-2 py-1.5">
          📊 Selecting from all departments' AOP projects
        </div>
      )}
      
      {/* Summary bar */}
      <div className="flex gap-4 text-sm">
        <div>
          <span className="text-muted-foreground">Requested:</span>{' '}
          <span className="font-medium">
            {formatCrossUtilAmount({
              absValue: requestedAmount,
              unit: normalizedUnit,
              currencySymbol,
            })}
          </span>
        </div>
        <div>
          <span className="text-muted-foreground">Allocated:</span>{' '}
          <span className={`font-medium ${isFullyAllocated ? 'text-green-600' : 'text-orange-600'}`}>
            {formatCrossUtilAmount({
              absValue: totalAllocated,
              unit: normalizedUnit,
              currencySymbol,
            })}
          </span>
        </div>
        {shortfall > 0 && (
          <div>
            <span className="text-muted-foreground">Shortfall:</span>{' '}
            <span className="font-medium text-red-600">
              {formatCrossUtilAmount({
                absValue: shortfall,
                unit: normalizedUnit,
                currencySymbol,
              })}
            </span>
          </div>
        )}
      </div>

      {/* Table header */}
      <div className="grid grid-cols-[1fr,100px,32px] gap-2 text-xs text-muted-foreground font-medium pb-1 border-b">
        <div>AOP Project</div>
        <div>Amount {displayUnit && `(${displayUnit})`}</div>
        <div></div>
      </div>

      {/* Allocation rows - scrollable */}
      <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
        {allocations.map((allocation, index) => (
          <div key={index} className="grid grid-cols-[1fr,100px,32px] gap-2 items-center">
            {/* Project dropdown */}
            <select
              value={allocation.aop_project_id}
              onChange={(e) => handleUpdateAllocation(index, 'aop_project_id', e.target.value)}
              className="w-full h-8 px-2 text-sm border rounded"
            >
              <option value="">Select project...</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name} ({project.total_available_display || `${currencySymbol}0`})
                </option>
              ))}
            </select>

            {/* Amount input */}
            <Input
              type="number"
              placeholder="0.0"
              value={toDisplayValue(allocation.allocated_amount || 0) || ''}
              onChange={(e) => handleUpdateAllocation(index, 'allocated_amount', e.target.value)}
              className="h-8 text-sm"
              step="0.01"
              min="0"
            />

            {/* Remove icon */}
            <button
              type="button"
              onClick={() => handleRemoveProject(index)}
              className="h-8 w-8 flex items-center justify-center hover:bg-muted rounded"
              title="Remove"
            >
              <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
            </button>
          </div>
        ))}
      </div>

      {/* Add button */}
      <button
        type="button"
        onClick={handleAddProject}
        disabled={allocations.length >= projects.length}
        className="w-full h-8 flex items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground border border-dashed rounded hover:border-solid hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Plus className="h-4 w-4" />
        Add Project
      </button>

      {/* Status message */}
      {isFullyAllocated && (
        <p className="text-xs text-green-600">✓ SPG step will auto-complete</p>
      )}
      {shortfall > 0 && (
        <p className="text-xs text-orange-600">
          → SPG must allocate remaining{' '}
          {formatCrossUtilAmount({
            absValue: shortfall,
            unit: normalizedUnit,
            currencySymbol,
          })}
        </p>
      )}
    </div>
  );
};

