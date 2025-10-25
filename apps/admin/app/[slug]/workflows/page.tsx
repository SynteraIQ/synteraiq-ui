'use client';

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { useAuth } from '@/src/providers/AuthContext';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { WorkflowsIQView } from './views/WorkflowsIQView';

/**
 * Account-Level Workflows Page
 *
 * Displays all workflows at the account level (global workflows)
 * Uses Linear table model for consistent workflow management
 */
export default function WorkflowsPage() {
    const { user } = useAuth();
    const { slug } = useRequiredSlug();

    const views: IQPanelViewType[] = [
        {
            id: 'workflows-list',
            mainComponent: (
                <WorkflowsIQView
                    userName={user?.name || ''}
                    userRole={user?.primary_role?.name || ''}
                    accountSlug={slug}
                />
            ),
        },
    ];

    return (
        <IQPanelWrapper>
            <IQPanel views={views} />
        </IQPanelWrapper>
    );
}
