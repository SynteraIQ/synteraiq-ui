'use client';

import { use } from 'react';
import { AskSegsView } from './views/AskSegsView';
import { AskSegsViewMobile } from './views/AskSegsViewMobile';
import { useIsMobile } from '@/src/hooks/useIsMobile';

interface AskSegsPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function AskSegsPage({ params }: AskSegsPageProps) {
  const { slug } = use(params);
  const isMobile = useIsMobile();

  return isMobile ? (
    <AskSegsViewMobile slug={slug} />
  ) : (
    <AskSegsView slug={slug} />
  );
}