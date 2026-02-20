/**
 * Internal Cross-Utilization Dialog
 *
 * Fetches available projects and allows initiator to select budget sources.
 * Uses the unified CrossUtilAllocationDialog with resolver='initiator'.
 */

"use client";

import { useMemo } from 'react';
import { CrossUtilAllocationDialog } from '@/src/features/playbooks/capex/cross-utilization/ui/CrossUtilAllocationDialog';
import { useFetchAvailableProjects } from '@/src/features/playbooks/capex/cross-utilization/api/useFetchAvailableProjects';

export interface InternalProjectSelection {
  project_id: string;
  project_name: string;
  amount: number;
}

interface InternalCrossUtilDialogProps {
  isOpen: boolean;
  onClose: () => void;
  departmentId: string;
  fiscalYear: number;
  shortfallAmount: number;
  excludeProjectId?: string; // Exclude the current proposal's project
  initialSelections?: InternalProjectSelection[];
  onConfirm: (selections: InternalProjectSelection[]) => void;
}

export const InternalCrossUtilDialog = ({
  isOpen,
  onClose,
  departmentId,
  fiscalYear,
  shortfallAmount,
  excludeProjectId,
  initialSelections = [],
  onConfirm,
}: InternalCrossUtilDialogProps) => {
  // Fetch available projects for the department
  const { data: departmentsData, isLoading } = useFetchAvailableProjects({
    filters: {
      department_id: departmentId,
      fiscal_year: fiscalYear,
      min_available: 0.01  // Exclude projects with 0 budget
    },
    enabled: isOpen && !!departmentId && !!fiscalYear
  });

  // Flatten departments to projects, exclude current project, and add department info
  const availableProjects = useMemo(() => {
    if (!departmentsData || departmentsData.length === 0) return [];
    
    return departmentsData.flatMap(dept => 
      dept.projects
        .filter(p => p.id !== excludeProjectId)
        .map(p => ({
          id: p.id,
          project_name: p.project_name,
          project_no: p.project_no,
          department_id: dept.id,
          department_name: dept.name,
          available_budget: p.available_budget,
          available_budget_display: p.available_budget_display,
          allocated_budget: 0,
          reserved_budget: 0
        }))
    );
  }, [departmentsData, excludeProjectId]);

  return (
    <CrossUtilAllocationDialog
      isOpen={isOpen}
      onClose={onClose}
      requiredAmount={shortfallAmount}
      availableProjects={availableProjects}
      isLoadingProjects={isLoading}
      initialSelections={initialSelections}
      onSubmit={({ selections }) => {
        onConfirm(selections);
        onClose();
      }}
      resolver="initiator"
      showComment={false}
      requireExactMatch
    />
  );
};

