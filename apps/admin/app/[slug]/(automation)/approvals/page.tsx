'use client';

import { IQPanelWrapper } from '@/src/shared/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { useRequiredSlug } from '@/src/shared/providers/SlugContext';
import { ApprovalsIQView } from './views/ApprovalsIQView';

/**
 * Account-level Approvals Page
 *
 * Displays workflow runs that contain approval steps and are pending approval.
 * This is a filtered view of workflow runs showing only those requiring user action.
 */
export default function ApprovalsPage() {
    const { slug } = useRequiredSlug();

    const views: IQPanelViewType[] = [
        {
            id: 'approvals-list',
            mainComponent: (
                <ApprovalsIQView accountSlug={slug} />
            ),
        },
    ];

    return (
        <IQPanelWrapper>
            <IQPanel views={views} />
        </IQPanelWrapper>
    );
}
