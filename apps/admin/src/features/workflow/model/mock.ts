import { WorkflowStatusResponse } from "../api/useFetchWorkflowStatus";
import { WorkflowStep } from "./types";

export const mockWorkflowSteps: WorkflowStep[] = [
    {
        step_id: '1',
        step_name: 'Step 1',
        status: 'pending',
        assigned_to: '1',
        assigned_to_name: 'John Doe',
        completed_at: '2022-01-01T00:00:00.000Z',
        comments: 'Test comments',
        decision: 'Test decision',
    },
    {
        step_id: '2',
        step_name: 'Step 2',
        status: 'pending',
        assigned_to: '2',
        assigned_to_name: 'Jane Doe',
        completed_at: '2022-01-01T00:00:00.000Z',
        comments: 'Test comments',
        decision: 'Test decision',
    },
    {
        step_id: '3',
        step_name: 'Step 3',
        status: 'pending',
        assigned_to: '3',
        assigned_to_name: 'John Doe',
        completed_at: '2022-01-01T00:00:00.000Z',
        comments: 'Test comments',
        decision: 'Test decision',
    },
    {
        step_id: '3',
        step_name: 'Step 3',
        status: 'pending',
        assigned_to: '3',
        assigned_to_name: 'John Doe',
        completed_at: '2022-01-01T00:00:00.000Z',
        comments: 'Test comments',
        decision: 'Test decision',
    },
]

export const mockWorkflowStatus: WorkflowStatusResponse = {
    workflow_run_id: '1',
    status: 'pending',
    current_step: 'Step 1',
    steps: mockWorkflowSteps,
    created_at: '2022-01-01T00:00:00.000Z',
    updated_at: '2022-01-01T00:00:00.000Z',
}
