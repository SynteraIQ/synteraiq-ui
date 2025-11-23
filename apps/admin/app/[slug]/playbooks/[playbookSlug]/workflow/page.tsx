'use client';

import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { CapexWorkflowView } from './views/CapexWorkflowView';

/**
 * CapEx Workflow Page
 * 
 * Displays the workflow builder for CapEx approval workflows
 * Uses IQPanel structure consistent with other CapEx pages
 */
export default function CapexWorkflowPage() {
    const views: IQPanelViewType[] = [
        {
            id: 'capex-workflow',
            mainComponent: (
                <CapexWorkflowView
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

