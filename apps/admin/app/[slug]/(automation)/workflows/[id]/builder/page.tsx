'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { Node, Edge } from '@xyflow/react';
import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, type IQPanelViewType } from '@synteraiq/design-system';
import { WorkflowBuilder } from '@/src/features/platform/workflow-builder/ui/WorkflowBuilder/WorkflowBuilder';
import { getSchemaForWorkflowType } from '@/src/features/platform/workflow-builder/config/workflow-schemas';
import {
    useFetchWorkflow,
    useMutateUpdateWorkflow,
} from '@/src/features/platform/workflow-builder/api/use-workflow-api';
import { toast } from 'sonner';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';

interface WorkflowBuilderPageProps {
    params: {
        slug: string;
        id: string;
    };
}

export default function WorkflowBuilderPage({ params }: WorkflowBuilderPageProps) {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const workflowId = params.id;

    // Fetch existing workflow from database
    const { data: workflowData, isLoading, error } = useFetchWorkflow({
        workflowId,
        enabled: !!workflowId,
    });

    // Mutation for updating workflow
    const updateMutation = useMutateUpdateWorkflow(workflowId);

    // Handle workflow update
    const handleSubmit = useCallback(
        (nodes: Node[], edges: Edge[]) => {
            updateMutation.mutate(
                {
                    nodes,
                    edges,
                },
                {
                    onSuccess: () => {
                        toast.success('Workflow updated successfully!');
                        // Navigate back to workflows list
                        router.push(`/${slug}/workflows`);
                    },
                    onError: (error) => {
                        toast.error(`Failed to update workflow: ${error.message}`);
                    },
                }
            );
        },
        [updateMutation, router, slug]
    );

    // Loading state
    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-sm text-muted-foreground">Loading workflow...</div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-sm text-destructive">
                    Failed to load workflow: {error.message}
                </div>
            </div>
        );
    }

    // No data state
    if (!workflowData) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-sm text-muted-foreground">Workflow not found</div>
            </div>
        );
    }

    // Determine workflow type from node types (for now, use custom as default)
    // TODO: Fetch workflow metadata from backend API
    const workflowType = 'custom';

    // Get schema for this workflow type
    const schemaConfig = getSchemaForWorkflowType(workflowType);

    const views: IQPanelViewType[] = [
        {
            id: 'workflow-builder',
            mainComponent: (
<div className="h-full flex flex-col">
                    {/* Workflow Builder - Full Height */}
                    <div className="flex-1">
                        <WorkflowBuilder
                            workflowSchemaConfig={schemaConfig}
                            template={{
                                nodes: workflowData.nodes,
                                edges: workflowData.edges,
                            }}
                            onSubmit={handleSubmit}
                            isSubmitting={updateMutation.isPending}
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
