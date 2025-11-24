'use client';

import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';
import { WorkflowRunsIQView } from './views/WorkflowRunsIQView';

/**
 * Workflow Runs Page
 *
 * Displays execution history for all workflows
 * Shows real-time status, duration, and execution details
 */
export default function WorkflowRunsPage() {
    const { slug } = useRequiredSlug();

    const views: IQPanelViewType[] = [
        {
            id: 'workflow-runs-list',
            mainComponent: (
                <WorkflowRunsIQView accountSlug={slug} />
            ),
        },
    ];

    return (
        <IQPanelWrapper>
            <IQPanel views={views} />
        </IQPanelWrapper>
    );
}
