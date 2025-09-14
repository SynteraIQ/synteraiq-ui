'use client';

import { DocumentDetailView } from '../views/DocumentDetailView';

interface DocumentPageProps {
  params: {
    slug: string;
    documentId: string;
  };
}

export default function DocumentPage({ params }: DocumentPageProps) {
  return <DocumentDetailView documentId={params.documentId} slug={params.slug} />;
}