/**
 * Internal Cross-Utilization Dialog
 *
 * Thin wrapper that forwards props to the shared CrossUtilAllocationDialog for initiators.
 */

"use client";

import { CrossUtilAllocationDialog } from '@/src/features/playbooks/capex/cross-utilization/ui/CrossUtilAllocationDialog';

export interface InternalProjectSelection {
  project_id: string;
  project_name: string;
  amount: number;
}

interface AOPProject {
  id: string;
  name: string;
  project_no: string;
  total_available: number;
  total_available_display?: string;
  department_id?: string;
}

interface InternalCrossUtilDialogProps {
  isOpen: boolean;
  onClose: () => void;
  projects: AOPProject[];
  shortfallAmount: number;
  initialSelections?: InternalProjectSelection[];
  onConfirm: (selections: InternalProjectSelection[]) => void;
}

export const InternalCrossUtilDialog = ({
  isOpen,
  onClose,
  projects,
  shortfallAmount,
  initialSelections = [],
  onConfirm,
}: InternalCrossUtilDialogProps) => {
  const mappedProjects = projects.map((project) => ({
    id: project.id,
    name: project.name,
    project_no: project.project_no,
    total_available: project.total_available,
    total_available_display: project.total_available_display,
    department_id: project.department_id,
  }));

  return (
    <CrossUtilAllocationDialog
      isOpen={isOpen}
      onClose={onClose}
      requiredAmount={shortfallAmount}
      projects={mappedProjects}
      initialSelections={initialSelections}
      onSubmit={({ selections }) => {
        onConfirm(selections);
        onClose();
      }}
      mode="initiator"
      showComment={false}
      requireExactMatch
      infoMessage="Select projects from your department to cover the budget shortfall. You can adjust the amounts before confirming."
      title="Select Budget Sources (Internal)"
      subtitle="Choose projects to reallocate funds from. Allocations must cover the entire shortfall."
      primaryActionLabel="Confirm Selections"
    />
  );
};

