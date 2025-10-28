'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Node, Edge } from '@xyflow/react';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelView, type IQPanelViewType } from '@synteraiq/design-system';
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
        nodes?: Node[];
        edges?: Edge[];
        last_saved?: string;
    } | null>(null);

    // Mutation for creating workflow
    const submitMutation = useMutateSubmitWorkflow();

    // Load workflow metadata from session storage
    useEffect(() => {
        // Check if we're in the browser (sessionStorage only available client-side)
        if (typeof window === 'undefined') return;

        const data = sessionStorage.getItem('new-workflow-data');
        if (data) {
            try {
                const parsed = JSON.parse(data);

                // Validate the data structure - ensure it has required fields
                if (!parsed.name || !parsed.workflow_type) {
                    console.warn('Invalid workflow data structure, clearing...');
                    sessionStorage.removeItem('new-workflow-data');
                    toast.error('Workflow data was corrupted. Please start again.');
                    router.push(`/${slug}/workflows`);
                    return;
                }

                setWorkflowMeta(parsed);
            } catch (error) {
                console.error('Failed to parse workflow data:', error);
                sessionStorage.removeItem('new-workflow-data'); // Clear corrupted data
                toast.error('Invalid workflow data. Please start again.');
                router.push(`/${slug}/workflows`);
            }
        } else {
            // No workflow data, redirect back
            toast.error('No workflow data found. Please create a new workflow.');
            router.push(`/${slug}/workflows`);
        }
    }, [router, slug]);

    // Handle workflow publish (with validation)
    const handlePublish = useCallback(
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
                        toast.success('Workflow published successfully!');
                        // Clear session storage
                        sessionStorage.removeItem('new-workflow-data');
                        // Navigate to workflows list
                        router.push(`/${slug}/workflows`);
                    },
                    onError: (error) => {
                        toast.error(`Failed to publish workflow: ${error.message}`);
                    },
                }
            );
        },
        [workflowMeta, submitMutation, router, slug]
    );

    // Handle save as draft (updates sessionStorage only)
    const handleSaveAsDraft = useCallback(
        (nodes: Node[], edges: Edge[]) => {
            if (!workflowMeta) return;

            // Check if we're in the browser
            if (typeof window === 'undefined') return;

            // Save workflow state to sessionStorage
            const draftData = {
                ...workflowMeta,
                nodes,
                edges,
                last_saved: new Date().toISOString(),
            };

            sessionStorage.setItem('new-workflow-data', JSON.stringify(draftData));
            toast.success('Draft saved locally');
        },
        [workflowMeta]
    );

    if (!workflowMeta) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-sm text-muted-foreground">Loading workflow data...</div>
            </div>
        );
    }

    // Get schema for this workflow type
    let schemaConfig;
    let template;

    try {
        schemaConfig = getSchemaForWorkflowType(workflowMeta.workflow_type);

        // Load draft from sessionStorage if available, otherwise start with empty canvas
        template = workflowMeta.nodes && workflowMeta.edges
            ? { nodes: workflowMeta.nodes, edges: workflowMeta.edges }
            : createEmptyTemplate();
    } catch (error) {
        console.error('Error loading workflow configuration:', error);
        sessionStorage.removeItem('new-workflow-data');
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center">
                    <div className="text-sm text-destructive mb-2">Failed to load workflow configuration</div>
                    <div className="text-xs text-muted-foreground">Please try creating a new workflow</div>
                </div>
            </div>
        );
    }

    const views: IQPanelViewType[] = [
        {
            id: 'workflow-builder',
            mainComponent: (
                <IQPanelView className="h-full flex flex-col" showChat={false}>
                    <>
                        {/* Header with workflow name */}
                        <div className="px-6 py-4 border-b border-border bg-muted/30">
                            <h1 className="text-xl font-semibold">{workflowMeta.name}</h1>
                            {workflowMeta.description && (
                                <p className="text-sm text-muted-foreground mt-1">
                                    {workflowMeta.description}
                                </p>
                            )}
                            <p className="text-xs text-amber-600 mt-2">
                                ⚠️ Draft - not yet published
                            </p>
                        </div>

                        {/* Workflow Builder */}
                        <div className="flex-1">
                            <WorkflowBuilder
                                workflowSchemaConfig={schemaConfig}
                                template={template}
                                onSubmit={handlePublish}
                                onSaveAsDraft={handleSaveAsDraft}
                                isSubmitting={submitMutation.isPending}
                            />
                        </div></>
                </IQPanelView>
            ),
        },
    ];

    return (
        <IQPanelWrapper>
            <IQPanel views={views} />
        </IQPanelWrapper>
    );
}
