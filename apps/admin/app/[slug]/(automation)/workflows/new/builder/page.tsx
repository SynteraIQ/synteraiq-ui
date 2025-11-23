'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Node, Edge } from '@xyflow/react';
import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelView, type IQPanelViewType } from '@synteraiq/design-system';
import { WorkflowBuilder } from '@/src/features/platform/workflow-builder/ui/WorkflowBuilder/WorkflowBuilder';
import { getSchemaForWorkflowType } from '@/src/features/platform/workflow-builder/config/workflow-schemas';
import { createEmptyTemplate } from '@/src/features/platform/workflow-builder/utils/template-generator';
import { useMutateSubmitWorkflow, useMutateSaveDraft, useMutateUpdateDraft } from '@/src/features/platform/workflow-builder/api/use-workflow-api';
import { toast } from 'sonner';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';

export default function NewWorkflowBuilderPage() {
    const router = useRouter();
    const { slug } = useRequiredSlug();
    const [workflowMeta, setWorkflowMeta] = useState<{
        name: string;
        description: string;
        workflow_type: string;
        draft_id?: string;  // ID of saved draft
        nodes?: Node[];
        edges?: Edge[];
        last_saved?: string;
    } | null>(null);

    // Mutations for creating/updating workflow
    const submitMutation = useMutateSubmitWorkflow();
    const saveDraftMutation = useMutateSaveDraft();
    const updateDraftMutation = useMutateUpdateDraft(workflowMeta?.draft_id || '');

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
            if (!workflowMeta) {
                console.error('❌ Cannot publish: workflowMeta is null');
                toast.error('Workflow metadata is missing. Please try again.');
                return;
            }

            console.log('📤 Publishing workflow:', {
                name: workflowMeta.name,
                type: workflowMeta.workflow_type,
                nodes: nodes.length,
                edges: edges.length
            });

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
                        console.log('✅ Workflow published successfully:', response);
                        toast.success('Workflow published successfully!');
                        // Clear session storage
                        sessionStorage.removeItem('new-workflow-data');
                        // Navigate to workflows list
                        router.push(`/${slug}/workflows`);
                    },
                    onError: (error) => {
                        console.error('❌ Failed to publish workflow:', error);
                        toast.error(`Failed to publish workflow: ${error.message}`);
                    },
                }
            );
        },
        [workflowMeta, submitMutation, router, slug]
    );

    // Handle save as draft (hybrid: sessionStorage + backend)
    const handleSaveAsDraft = useCallback(
        async (nodes: Node[], edges: Edge[]) => {
            if (!workflowMeta) {
                console.error('❌ Cannot save draft: workflowMeta is null');
                return;
            }

            // Check if we're in the browser
            if (typeof window === 'undefined') return;

            // Step 1: Immediate local save (fast feedback)
            const draftData = {
                ...workflowMeta,
                nodes,
                edges,
                last_saved: new Date().toISOString(),
            };

            sessionStorage.setItem('new-workflow-data', JSON.stringify(draftData));

            // Step 2: Save to backend (persistent)
            try {
                if (workflowMeta.draft_id) {
                    // Update existing draft
                    console.log('💾 Updating existing draft:', workflowMeta.draft_id);
                    await updateDraftMutation.mutateAsync({
                        nodes,
                        edges,
                    });
                } else {
                    // Create new draft
                    console.log('💾 Creating new draft');
                    const response = await saveDraftMutation.mutateAsync({
                        name: workflowMeta.name,
                        description: workflowMeta.description,
                        workflow_type: workflowMeta.workflow_type,
                        react_flow: { nodes, edges },
                    });

                    // Store draft_id for future updates
                    const updatedMeta = {
                        ...draftData,
                        draft_id: response.id,
                    };
                    setWorkflowMeta(updatedMeta);
                    sessionStorage.setItem('new-workflow-data', JSON.stringify(updatedMeta));
                }

                toast.success('Draft saved');
            } catch (error) {
                console.error('Failed to save draft to backend:', error);
                toast.warning('Draft saved locally only - will sync when online');
            }
        },
        [workflowMeta, saveDraftMutation, updateDraftMutation]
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
                    <div className="flex-1 min-h-0">
                        <WorkflowBuilder
                            workflowSchemaConfig={schemaConfig}
                            template={template}
                            onSubmit={handlePublish}
                            onSaveAsDraft={handleSaveAsDraft}
                            isSubmitting={submitMutation.isPending}
                            isSavingDraft={saveDraftMutation.isPending || updateDraftMutation.isPending}
                            workflowName={workflowMeta.name}
                            workflowType={workflowMeta.workflow_type}
                        />
                    </div>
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
