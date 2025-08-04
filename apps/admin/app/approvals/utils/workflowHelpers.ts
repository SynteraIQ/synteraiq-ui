import { ApprovalWorkflowStep } from '../types';
import { ApprovalStep } from '@synteraiq/design-system';

/**
 * Converts approval workflow steps from the API format to the format expected by the ApprovalWorkflow components
 */
export function convertWorkflowSteps(steps: ApprovalWorkflowStep[]): ApprovalStep[] {
  if (!steps || steps.length === 0) return [];

  return steps.map(step => {
    // Get the primary approver (first one or the one with a decision)
    const primaryApprover = step.approvers.length > 0 ? step.approvers[0] : null;
    const completedDecision = step.decisions.find(d => d.decision === 'approved');
    const rejectedDecision = step.decisions.find(d => d.decision === 'rejected');
    const decision = completedDecision || rejectedDecision;
    
    const approverName = decision?.approver_name || primaryApprover?.name || 'Unassigned';
    const approverRole = primaryApprover?.role || '';
    
    return {
      id: step.step_number.toString(),
      name: step.name,
      status: step.status,
      approver: approverRole ? `${approverName} (${approverRole})` : approverName,
      completed_at: step.completed_at || decision?.decided_at || null,
      notes: decision?.comments,
    };
  });
}

/**
 * Gets the current active step index from the workflow
 */
export function getCurrentStepIndex(steps: ApprovalWorkflowStep[]): number {
  if (!steps || steps.length === 0) return 0;
  
  const inProgressIndex = steps.findIndex(step => step.status === 'in_progress');
  if (inProgressIndex !== -1) return inProgressIndex;
  
  // If no in-progress step, find the first pending step
  const pendingIndex = steps.findIndex(step => step.status === 'pending');
  if (pendingIndex !== -1) return pendingIndex;
  
  // If all completed or failed, return the last step
  return steps.length - 1;
}

/**
 * Formats the approval level text
 */
export function formatApprovalLevel(level: string): string {
  return level.replace(/Level\s*/i, 'Level ');
}

/**
 * Calculates the workflow progress percentage
 */
export function calculateWorkflowProgress(steps: ApprovalWorkflowStep[]): number {
  if (!steps || steps.length === 0) return 0;
  
  const completedSteps = steps.filter(step => step.status === 'completed').length;
  return Math.round((completedSteps / steps.length) * 100);
}