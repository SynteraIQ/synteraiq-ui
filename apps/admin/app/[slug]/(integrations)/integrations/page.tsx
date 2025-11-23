'use client';

import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';
import { IntegrationsIQView } from './views/IntegrationsIQView';

/**
 * Account-level Integrations Page
 *
 * Displays all integrations available at the account level for connecting
 * with external systems (ERP, CRM, data sources, etc.)
 */
export default function IntegrationsPage() {
    const { slug } = useRequiredSlug();

    const views: IQPanelViewType[] = [
        {
            id: 'integrations-list',
            mainComponent: (
                <IntegrationsIQView accountSlug={slug} />
            ),
        },
    ];

    return (
        <IQPanelWrapper>
            <IQPanel views={views} />
        </IQPanelWrapper>
    );
}
