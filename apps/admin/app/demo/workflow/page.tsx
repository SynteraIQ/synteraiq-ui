'use client';
import { WorkflowBuilder } from '@/src/features/workflow-builder/ui/WorkflowBuilder/WorkflowBuilder';
import { useFetchWorkflowRunningStatus } from '@/src/features/workflow-builder/api/use-fetch-workflow-running-status';
import { CAPEX_WORKFLOW_SCHEMA_CONFIG, CAPEX_DRAFT_WORKFLOW_DATA } from './workflow-config';

export default function WorkflowPage() {
    // Fetch workflow execution status for demo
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
