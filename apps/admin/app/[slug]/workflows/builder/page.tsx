'use client';

import { Suspense, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { Node, Edge } from '@xyflow/react';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, type IQPanelViewType } from '@synteraiq/design-system';
import { WorkflowBuilder } from '@/src/features/workflow-builder/ui/WorkflowBuilder/WorkflowBuilder';
import { getSchemaForWorkflowType } from '@/src/features/workflow-builder/config/workflow-schemas';
import { createEmptyTemplate } from '@/src/features/workflow-builder/utils/template-generator';
import { useMutateSubmitWorkflow } from '@/src/features/workflow-builder/api/use-workflow-api';
import { toast } from 'sonner';
import { useRequiredSlug } from '@/src/providers/SlugContext';

function WorkflowBuilderContent() {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const searchParams = useSearchParams();

    // Get workflow metadata from URL
    const workflowName = searchParams.get('name') || 'Untitled Workflow';
    const workflowType = searchParams.get('type') || 'custom';
    const workflowDescription = searchParams.get('description') || '';

    // Get schema for this workflow type
    const schemaConfig = getSchemaForWorkflowType(workflowType);

    // Start with empty canvas (just a Start step)
    const emptyTemplate = createEmptyTemplate();

    // Mutation for submitting workflow
    const submitMutation = useMutateSubmitWorkflow();

    // Handle workflow submission
    const handleSubmit = useCallback((nodes: Node[], edges: Edge[]) => {
        submitMutation.mutate(
            {
                name: workflowName,
                description: workflowDescription,
                workflow_type: workflowType,
                react_flow: {
                    nodes,
                    edges,
                },
            },
            {
                onSuccess: (response) => {
                    toast.success('Workflow created successfully!');
                    console.log('Workflow created:', response.id);
                    // Navigate back to workflows list
                    router.push(`/${slug}/workflows`);
                },
                onError: (error) => {
                    toast.error(`Failed to create workflow: ${error.message}`);
                },
            }
        );
    }, [workflowName, workflowDescription, workflowType, submitMutation, router, slug]);

    const views: IQPanelViewType[] = [
        {
            id: 'workflow-builder',
            mainComponent: (
                <div className="h-full flex flex-col">
                    {/* Header with workflow name */}
                    <div className="px-6 py-4 border-b border-border bg-muted/30">
                        <h1 className="text-xl font-semibold">{workflowName}</h1>
                        {workflowDescription && (
                            <p className="text-sm text-muted-foreground mt-1">
                                {workflowDescription}
                            </p>
                        )}
                    </div>

                    {/* Workflow Builder */}
                    <div className="flex-1">
                        <WorkflowBuilder
                            workflowSchemaConfig={schemaConfig}
                            template={emptyTemplate}
                            onSubmit={handleSubmit}
                            isSubmitting={submitMutation.isPending}
                        />
                    </div>
                </div>
            ),
        },
    ];

    return (
        <IQPanelWrapper>
            <IQPanel views={views} />
        </IQPanelWrapper>
    );
}

/**
 * Workflow Builder Page
 *
 * Creates a new workflow with an empty canvas
 * Users build their workflow step by step using the Step Palette
 */
export default function WorkflowBuilderPage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center h-screen">
                <div className="text-sm text-muted-foreground">Loading workflow builder...</div>
            </div>
        }>
            <WorkflowBuilderContent />
        </Suspense>
    );
}
