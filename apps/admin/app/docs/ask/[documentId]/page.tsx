'use client';

import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { AskDocumentView } from '../../views/AskDocumentView';
import { use } from 'react';

interface AskPageProps {
    params: Promise<{
        documentId: string;
    }>;
}

export default function AskPage({ params }: AskPageProps) {
    const resolvedParams = use(params);
    
    const views: IQPanelViewType[] = [
        {
            id: 'ask-document',
            mainComponent: <AskDocumentView documentId={resolvedParams.documentId} />,
        },
    ];

    return (
        <IQPanelWrapper>
            <IQPanel views={views} />
        </IQPanelWrapper>
    );
}