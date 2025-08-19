'use client';

import { IQPanelProvider } from '@synteraiq/design-system/components/iq-panel/components/IqPanelProvider';
import { ApprovalIQComponent } from './ApprovalIQComponent';
import { useMutateChatMessage } from '@/src/features/chat/api/useMutateChatMessage';

export default function ApprovalIQ() {
    const chatMutation = useMutateChatMessage();

    const handleFetch = async (params: {
        message: string;
        agent_type: string;
        session_id?: string;
        context?: any;
    }) => {
        const data = await chatMutation.mutateAsync(params);
        return data;
    };
    return (
        <IQPanelProvider handleFetch={handleFetch}>
            <ApprovalIQComponent />
        </IQPanelProvider>
    );
};