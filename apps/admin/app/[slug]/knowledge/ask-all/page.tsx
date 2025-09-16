'use client';

import { use } from 'react';
import { AskAllDocumentsView } from './views/AskAllDocumentsView';

interface AskAllDocumentsPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function AskAllDocumentsPage({ params }: AskAllDocumentsPageProps) {
  const { slug } = use(params);
  
  return <AskAllDocumentsView slug={slug} />;
}