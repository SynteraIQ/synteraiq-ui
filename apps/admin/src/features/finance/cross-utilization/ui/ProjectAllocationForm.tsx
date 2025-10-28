'use client';

import { useState, useMemo } from 'react';
import { Button, Input, Badge } from '@synteraiq/design-system';
import { Plus, Trash2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useFetchProjectsWithBudget } from '@/src/features/proposals/api/useFetchProjectsWithBudget';

interface ProjectAllocation {
  aop_project_id: string;
  allocated_amount: number;
  project_name?: string;
}

interface ProjectAllocationFormProps {
  departmentId: string;
  fiscalYear: number;
  requestedAmount: number;
  onAllocationsChange: (allocations: ProjectAllocation[]) => void;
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
}: ProjectAllocationFormProps) => {
  const [allocations, setAllocations] = useState<ProjectAllocation[]>([]);

  // Fetch available projects with budget
  const { data: projects = [], isLoading } = useFetchProjectsWithBudget({
    department_id: departmentId,
    fiscal_year: fiscalYear,
    enabled: !!departmentId && !!fiscalYear,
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
    newAllocations[index] = { ...newAllocations[index], [field]: value };
    
    // If project selected, add name
    if (field === 'aop_project_id' && value) {
      const project = projects.find(p => p.id === value);
      if (project) {
        newAllocations[index].project_name = project.project_name;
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
          No projects with available budget found in this department.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header with requested amount */}
      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-md">
        <div>
          <p className="text-xs text-muted-foreground">Requested Amount</p>
          <p className="text-lg font-semibold">₹{requestedAmount.toFixed(2)} Lacs</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Total Allocated</p>
          <p className={`text-lg font-semibold ${
            isFullyAllocated ? 'text-green-600' : 'text-amber-600'
          }`}>
            ₹{totalAllocated.toFixed(2)} Lacs
          </p>
        </div>
        {shortfall > 0 && (
          <div>
            <p className="text-xs text-muted-foreground">Shortfall</p>
            <p className="text-lg font-semibold text-red-600">₹{shortfall.toFixed(2)} Lacs</p>
          </div>
        )}
      </div>

      {/* Status badge */}
      <div>
        {isFullyAllocated && !hasOverAllocation && (
          <Badge className="bg-green-50 text-green-700 border-green-200">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Fully Allocated - SPG will auto-complete
          </Badge>
        )}
        {hasOverAllocation && (
          <Badge className="bg-amber-50 text-amber-700 border-amber-200">
            <AlertCircle className="h-3 w-3 mr-1" />
            Over-allocated by ₹{(totalAllocated - requestedAmount).toFixed(2)} Lacs
          </Badge>
        )}
        {shortfall > 0 && (
          <Badge className="bg-amber-50 text-amber-700 border-amber-200">
            <AlertCircle className="h-3 w-3 mr-1" />
            Shortfall - SPG will need to allocate remaining ₹{shortfall.toFixed(2)} Lacs
          </Badge>
        )}
      </div>

      {/* Allocation rows */}
      <div className="space-y-2">
        {allocations.map((allocation, index) => (
          <div key={index} className="flex gap-2 items-start p-3 border rounded-md bg-card">
            {/* Project selector */}
            <div className="flex-1">
              <select
                value={allocation.aop_project_id}
                onChange={(e) => handleUpdateAllocation(index, 'aop_project_id', e.target.value)}
                className="w-full h-9 px-3 text-sm border rounded-md bg-background"
              >
                <option value="">Select Project</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.project_name} (Available: ₹{project.available_budget?.toFixed(2) || 0} Lacs)
                  </option>
                ))}
              </select>
            </div>

            {/* Amount input */}
            <div className="w-32">
              <Input
                type="number"
                placeholder="Amount"
                value={allocation.allocated_amount || ''}
                onChange={(e) => handleUpdateAllocation(index, 'allocated_amount', parseFloat(e.target.value) || 0)}
                className="h-9 text-sm"
                step="0.01"
                min="0"
              />
            </div>

            {/* Remove button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleRemoveProject(index)}
              className="h-9 px-2"
              title="Remove allocation"
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}
      </div>

      {/* Add project button */}
      <Button
        variant="outline"
        size="sm"
        onClick={handleAddProject}
        className="w-full"
        disabled={allocations.length >= projects.length}
      >
        <Plus className="h-4 w-4 mr-2" />
        Add Project
      </Button>

      {/* Info message */}
      <div className="text-xs text-muted-foreground space-y-1">
        <p>• Select projects from your department with available budget</p>
        <p>• Allocate partial or full amount from each project</p>
        <p>• If total matches requested amount, SPG step will auto-complete</p>
        <p>• If shortfall exists, SPG will need to allocate remaining amount</p>
      </div>
    </div>
  );
};

