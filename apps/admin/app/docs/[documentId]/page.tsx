'use client';

import { use } from 'react';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { DocumentDetailView } from '../views/DocumentDetailView';

interface DocumentPageProps {
    params: Promise<{ documentId: string }>;
}

export default function DocumentPage(props: DocumentPageProps) {
    const params = use(props.params);
    
    console.log('DocumentPage received props:', props);
    console.log('DocumentPage params after use():', params);
    console.log('DocumentPage documentId:', params.documentId);
    
    const views: IQPanelViewType[] = [
        {
            id: 'document-detail',
            mainComponent: <DocumentDetailView documentId={params.documentId} />,
        },
    ];

    return (
        <IQPanelWrapper documentId={params.documentId}>
            <IQPanel views={views} />
        </IQPanelWrapper>
    );
}