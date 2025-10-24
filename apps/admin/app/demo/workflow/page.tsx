'use client';
import { WorkflowBuilder } from '@/src/features/workflow-builder/ui/WorkflowBuilder/WorkflowBuilder';
import { useFetchWorkflowRunningStatus } from '@/src/features/workflow-builder/api/use-fetch-workflow-running-status';
import { CAPEX_WORKFLOW_SCHEMA_CONFIG, CAPEX_DRAFT_WORKFLOW_DATA } from './workflow-config';

/**
 * Demo Workflow Page
 * 
 * NOTE: This page uses the deprecated useFetchWorkflowRunningStatus hook with mocked data
 * for demonstration purposes. For production workflows, use useFetchWorkflowSteps with a real
 * workflow_run_id from the API.
 */
export default function WorkflowPage() {
    // Fetch workflow execution status for demo (using mock data)
    const { data: executionStatusData } = useFetchWorkflowRunningStatus('123', {
        enabled: true,
    });

    return (
        <WorkflowBuilder
            workflowSchemaConfig={CAPEX_WORKFLOW_SCHEMA_CONFIG}
            template={CAPEX_DRAFT_WORKFLOW_DATA}
        />
    );
}
