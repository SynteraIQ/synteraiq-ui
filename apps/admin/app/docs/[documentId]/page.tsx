'use client';

import { use } from 'react';
import { DocumentDetailView } from '../views/DocumentDetailView';

interface DocumentPageProps {
    params: Promise<{ documentId: string }>;
}

export default function DocumentPage(props: DocumentPageProps) {
    const params = use(props.params);
    
    console.log('DocumentPage received props:', props);
    console.log('DocumentPage params after use():', params);
    console.log('DocumentPage documentId:', params.documentId);
    
    return <DocumentDetailView documentId={params.documentId} />;
}