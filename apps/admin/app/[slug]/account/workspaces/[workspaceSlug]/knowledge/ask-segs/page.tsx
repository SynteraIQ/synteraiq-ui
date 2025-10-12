'use client';

import { use } from 'react';
import { AskSegsView } from './views/AskSegsView';

interface AskSegsPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function AskSegsPage({ params }: AskSegsPageProps) {
  const { slug } = use(params);

  return (
    <AskSegsView slug={slug} />
  );
}