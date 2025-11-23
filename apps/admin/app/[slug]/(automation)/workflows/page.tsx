'use client';

import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';
import { WorkflowsIQView } from './views/WorkflowsIQView';

/**
 * Account-Level Workflows Page
 *
 * Displays all workflows at the account level (global workflows)
 * Uses Linear table model for consistent workflow management
 */
export default function WorkflowsPage() {
    const { slug } = useRequiredSlug();

    const views: IQPanelViewType[] = [
        {
            id: 'workflows-list',
            mainComponent: (
                <WorkflowsIQView accountSlug={slug} />
            ),
        },
    ];

    return (
        <IQPanelWrapper>
            <IQPanel views={views} />
        </IQPanelWrapper>
    );
}
