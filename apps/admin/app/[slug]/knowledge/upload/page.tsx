'use client';

import { use } from 'react';
import { UploadIQView } from './UploadIQView';

interface UploadIQPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function UploadIQPage({ params }: UploadIQPageProps) {
  const { slug } = use(params);

  return <UploadIQView slug={slug} />;
}