'use client';

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { AskDocumentView } from '../../views/AskDocumentView';

interface AskPageProps {
    params: {
        documentId: string;
    };
}

export default function AskPage({ params }: AskPageProps) {
    const views: IQPanelViewType[] = [
        {
            id: 'ask-document',
            mainComponent: <AskDocumentView documentId={params.documentId} />,
        },
    ];

    return (
        <IQPanelWrapper>
            <IQPanel views={views} />
        </IQPanelWrapper>
    );
}