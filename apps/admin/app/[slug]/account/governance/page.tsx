'use client';

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { ComplianceIQView } from './views/ComplianceIQView';
import { useRequiredSlug } from '@/src/providers/SlugContext';

export default function ComplianceIQPage() {
    const { slug } = useRequiredSlug();

    const views: IQPanelViewType[] = [
        {
            id: 'compliance-iq',
            mainComponent: (
                <ComplianceIQView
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