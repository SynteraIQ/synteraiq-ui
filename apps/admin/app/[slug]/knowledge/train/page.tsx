'use client';

import { use } from 'react';
import { TrainIQView } from './TrainIQView';

interface TrainIQPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function TrainIQPage({ params }: TrainIQPageProps) {
  const { slug } = use(params);

  return <TrainIQView slug={slug} />;
}