'use client';

import { use } from 'react';
import { SOPLibrariesView } from './views/SOPLibrariesView';
import { SOPLibrariesViewMobile } from './views/SOPLibrariesViewMobile';
import { useIsMobile } from '@/src/hooks/useIsMobile';

interface SOPLibrariesPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function SOPLibrariesPage({ params }: SOPLibrariesPageProps) {
  const { slug } = use(params);
  const isMobile = useIsMobile();

  return isMobile ? (
    <SOPLibrariesViewMobile slug={slug} />
  ) : (
    <SOPLibrariesView slug={slug} />
  );
}