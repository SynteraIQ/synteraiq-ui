'use client';

import { use } from 'react';
import { DocumentDetailView } from '../../views/DocumentDetailView';

interface DocumentPageProps {
  params: Promise<{
    slug: string;
    documentId: string;
  }>;
}

export default function DocumentPage({ params }: DocumentPageProps) {
  const { slug, documentId } = use(params);
  return <DocumentDetailView documentId={documentId} slug={slug} />;
}