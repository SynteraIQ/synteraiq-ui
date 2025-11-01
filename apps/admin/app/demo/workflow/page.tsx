'use client';
import { useFetchWorkflowRunningStatus } from '@/src/features/shared/workflow-builder/api/use-fetch-workflow-running-status';
import { getSchemaForWorkflowType } from '@/src/features/shared/workflow-builder/config/workflow-schemas';
import { WorkflowBuilder } from '@/src/features/shared/workflow-builder/ui/WorkflowBuilder/WorkflowBuilder';
import { createEmptyTemplate } from '@/src/features/shared/workflow-builder/utils/template-generator';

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

    // Get default schema config and template (same as builder page)
    const schemaConfig = getSchemaForWorkflowType('capex');
    const template = createEmptyTemplate();

    return (
        <WorkflowBuilder
            workflowSchemaConfig={schemaConfig}
            template={template}
        />
    );
}
