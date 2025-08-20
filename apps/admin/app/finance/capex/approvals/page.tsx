'use client';

import { IQPanelProvider } from '@synteraiq/design-system/components/iq-panel/components/IqPanelProvider';
import { ApprovalIQComponent } from './ApprovalIQComponent';

export default function ApprovalIQ() {

    return (
        <IQPanelProvider>
            <ApprovalIQComponent />
        </IQPanelProvider>
    );
};