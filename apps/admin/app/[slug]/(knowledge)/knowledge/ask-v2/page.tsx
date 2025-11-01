'use client';

import { use } from 'react';
import { AskV2View } from './views/AskV2View';

interface AskV2PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function AskV2Page({ params }: AskV2PageProps) {
  const { slug } = use(params);

  return <AskV2View slug={slug} />;
}