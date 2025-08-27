import { WorkflowStatusResponse } from "../api/useFetchWorkflowStatus";
import { WorkflowStep } from "./types";

const steps: WorkflowStep[] = [
    {
      "id": "cc8ab2bb-6467-493e-9f33-6fdb2c557b19",
      "step_id": "approval_evp",
      "step_name": "Executive VP Approval",
      "status": "pending", // Used for showing the step status in the UI
      "started_at": "2025-07-27T18:14:41.275499+00:00", // Used for Assigned On
      "completed_at": "2025-08-27T18:14:41.275499+00:00",
      "metadata": { 
        "next_approver": "Luke Skywalker",
        "custom_note": "this is a note",
        "description": "this is a description",
        "amount": "9755 lacs",
      }
    },
    {
      "id": "cc8ab2bb-6467-493e-9f33-6fdb2c557b18",
      "step_id": "approval_evp",
      "step_name": "Director Approval",
      "status": "completed", // Used for showing the step status in the UI
      "started_at": "2025-07-27T18:14:41.275499+00:00", // Used for Assigned On
      "completed_at": "2025-08-27T18:14:41.275499+00:00",
      "assigned_to": "Luke Skywalker",
      "metadata": { 
        "next_approver": "Darth Vader",
        "custom_note": "May the Force be with you",
      }
    },
    {
      "id": "cc8ab2bb-6467-493e-9f33-6fdb2c557b17",
      "step_id": "approval_evp",
      "step_name": "Director Approval",
      "status": "failed", // Used for showing the step status in the UI
      "started_at": "2025-07-27T18:14:41.275499+00:00", // Used for Assigned On
      "completed_at": "2025-08-27T18:14:41.275499+00:00",
      "assigned_to": "Luke Skywalker",
      "metadata": { 
        "reason": "I am your father",
      }
    },
    {
      "id": "cc8ab2bb-6467-493e-9f33-6fdb2c557b17",
      "step_id": "approval_evp",
      "step_name": "Director Approval",
      "status": "skipped", // Used for showing the step status in the UI
      "started_at": "2025-07-27T18:14:41.275499+00:00", // Used for Assigned On
      "completed_at": "2025-08-27T18:14:41.275499+00:00",
      "assigned_to": "Luke Skywalker",
      "metadata": { 
        "reason": "I am your father",
      }
    },
    {
      "id": "cc8ab2bb-6467-493e-9f33-6fdb2c557b17",
      "step_id": "approval_evp",
      "step_name": "Director Approval",
      "status": "paused", // Used for showing the step status in the UI
      "started_at": "2025-07-27T18:14:41.275499+00:00", // Used for Assigned On
      "completed_at": "2025-08-27T18:14:41.275499+00:00",
      "assigned_to": "Luke Skywalker",
      "metadata": { 
        "reason": "This is a super long text to show how it looks like when the texts are super long.",
        "another_field": "This is just another field"
      }
    },
  ]

export const mockWorkflowStatus: WorkflowStatusResponse = {
    workflow_run_id: '1',
    status: 'pending',
    current_step: 'Step 1',
    steps: steps,
    created_at: '2022-01-01T00:00:00.000Z',
    updated_at: '2022-01-01T00:00:00.000Z',
}
