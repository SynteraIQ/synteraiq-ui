'use client';
import { getSchemaForWorkflowType } from '@/src/features/shared/workflow-builder/config/workflow-schemas';
import { WorkflowBuilder } from '@/src/features/shared/workflow-builder/ui/WorkflowBuilder/WorkflowBuilder';
import { createEmptyTemplate } from '@/src/features/shared/workflow-builder/utils/template-generator';

/**
 * Demo Workflow Page - Builder Mode
 * 
 * This page demonstrates the workflow builder in builder mode (not execution mode).
 * For execution visualization, use runningWorkflowId and isRunning props with a real workflow_run_id.
 */
export default function WorkflowPage() {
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
