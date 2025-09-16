'use client';

import { use } from 'react';
import { AskIQView } from './views/AskIQView';

interface AskIQPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function AskIQPage({ params }: AskIQPageProps) {
  const { slug } = use(params);

  return <AskIQView slug={slug} />;
}