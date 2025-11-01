/**
 * Utility functions for handling workflow progress data
 * Handles both legacy (number) and new (object) formats for current_step
 */

interface WorkflowStepObject {
  name: string;
  status: string;
  assignee?: string | null;
}

interface WorkflowProgressData {
  currentStepNumber: number;
  currentStepName?: string;
  totalSteps: number;
  completedSteps: number;
  progressPercentage: number;
}

interface WorkflowItem {
  current_step?: number | WorkflowStepObject | null;
  current_step_name?: string;
  total_steps?: number;
  completed_steps?: number;
  progress_percentage?: number;
}

/**
 * Extracts workflow progress data from a proposal/approval object
 * Handles current_step being either a number or an object with {name, status, assignee}
 */
export function extractWorkflowProgress(item: WorkflowItem): WorkflowProgressData {
  // Handle current_step being either a number or an object
  let currentStepNumber = 0;
  let currentStepName = item.current_step_name;

  if (item.current_step !== null && item.current_step !== undefined) {
    if (typeof item.current_step === 'object') {
      // New format: current_step is an object
      const stepObj = item.current_step as WorkflowStepObject;
      currentStepNumber = 1; // Default to 1 if it's an object (can be improved with actual step number if available)
      currentStepName = stepObj.name || currentStepName;
    } else {
      // Legacy format: current_step is a number
      currentStepNumber = item.current_step;
    }
  }

  return {
    currentStepNumber,
    currentStepName,
    totalSteps: item.total_steps || 0,
    completedSteps: item.completed_steps || 0,
    progressPercentage: item.progress_percentage || 0
  };
}

/**
 * Safely extracts a string value from a field that might be an object
 * Used for fields like workflow_stage that might be an object instead of a string
 */
export function extractStringField(value: string | Record<string, unknown> | null | undefined): string | undefined {
  if (!value) return undefined;
  
  if (typeof value === 'string') {
    return value;
  }
  
  if (typeof value === 'object') {
    // If it's an object with a name property, use that
    if ('name' in value && typeof value.name === 'string') {
      return value.name;
    }
    // Otherwise, stringify it for debugging purposes
    return JSON.stringify(value);
  }

  return String(value);
}