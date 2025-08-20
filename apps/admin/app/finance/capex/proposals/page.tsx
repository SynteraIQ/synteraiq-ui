'use client';

import { IQPanelProvider } from '@synteraiq/design-system/components/iq-panel/components/IqPanelProvider';
import { ProposalIQComponent } from './ProposalIQComponent';

export default function ProposalIQ() {

    return (
        <IQPanelProvider>
            <ProposalIQComponent />
        </IQPanelProvider>
    );
};