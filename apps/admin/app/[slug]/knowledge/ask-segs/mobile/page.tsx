'use client';

import { use } from 'react';
import { AskSegsViewMobile } from '../views/AskSegsViewMobile';

interface AskSegsMobilePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function AskSegsMobilePage({ params }: AskSegsMobilePageProps) {
  const { slug } = use(params);

  return <AskSegsViewMobile slug={slug} />;
}