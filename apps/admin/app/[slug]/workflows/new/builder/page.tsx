'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Node, Edge } from '@xyflow/react';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, type IQPanelViewType } from '@synteraiq/design-system';
import { WorkflowBuilder } from '@/src/features/workflow-builder/ui/WorkflowBuilder/WorkflowBuilder';
import { getSchemaForWorkflowType } from '@/src/features/workflow-builder/config/workflow-schemas';
import { createEmptyTemplate } from '@/src/features/workflow-builder/utils/template-generator';
import { useMutateSubmitWorkflow } from '@/src/features/workflow-builder/api/use-workflow-api';
import { toast } from 'sonner';
import { useRequiredSlug } from '@/src/providers/SlugContext';

export default function NewWorkflowBuilderPage() {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const [workflowMeta, setWorkflowMeta] = useState<{
        name: string;
        description: string;
        workflow_type: string;
    } | null>(null);

    // Mutation for creating workflow
    const submitMutation = useMutateSubmitWorkflow();

    // Load workflow metadata from session storage
    useEffect(() => {
        const data = sessionStorage.getItem('new-workflow-data');
        if (data) {
            try {
                const parsed = JSON.parse(data);
                setWorkflowMeta(parsed);
            } catch (error) {
                console.error('Failed to parse workflow data:', error);
                toast.error('Invalid workflow data');
                router.push(`/${slug}/workflows`);
            }
        } else {
            // No workflow data, redirect back
            toast.error('No workflow data found');
            router.push(`/${slug}/workflows`);
        }
    }, [router, slug]);

    // Handle workflow submission
    const handleSubmit = useCallback(
        (nodes: Node[], edges: Edge[]) => {
            if (!workflowMeta) return;

            submitMutation.mutate(
                {
                    name: workflowMeta.name,
                    description: workflowMeta.description,
                    workflow_type: workflowMeta.workflow_type,
                    react_flow: {
                        nodes,
                        edges,
                    },
                },
                {
                    onSuccess: (response) => {
                        toast.success('Workflow created successfully!');
                        // Clear session storage
                        sessionStorage.removeItem('new-workflow-data');
                        // Navigate to workflows list
                        router.push(`/${slug}/workflows`);
                    },
                    onError: (error) => {
                        toast.error(`Failed to create workflow: ${error.message}`);
                    },
                }
            );
        },
        [workflowMeta, submitMutation, router, slug]
    );

    if (!workflowMeta) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-sm text-muted-foreground">Loading...</div>
            </div>
        );
    }

    // Get schema for this workflow type
    const schemaConfig = getSchemaForWorkflowType(workflowMeta.workflow_type);

    // Start with empty canvas (just Start step)
    const emptyTemplate = createEmptyTemplate();

    const views: IQPanelViewType[] = [
        {
            id: 'workflow-builder',
            mainComponent: (
                <div className="h-full flex flex-col">
                    {/* Header with workflow name */}
                    <div className="px-6 py-4 border-b border-border bg-muted/30">
                        <h1 className="text-xl font-semibold">{workflowMeta.name}</h1>
                        {workflowMeta.description && (
                            <p className="text-sm text-muted-foreground mt-1">
                                {workflowMeta.description}
                            </p>
                        )}
                        <p className="text-xs text-amber-600 mt-2">
                            ⚠️ Draft workflow - not yet saved to database
                        </p>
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
