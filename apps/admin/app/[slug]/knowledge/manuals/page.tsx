'use client';

import { use } from 'react';
import { ManualsView } from './views/ManualsView';
import { ManualsViewMobile } from './views/ManualsViewMobile';
import { useIsMobile } from '@/src/hooks/useIsMobile';

interface ManualsPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function ManualsPage({ params }: ManualsPageProps) {
  const { slug } = use(params);
  const isMobile = useIsMobile();

  return isMobile ? (
    <ManualsViewMobile slug={slug} />
  ) : (
    <ManualsView slug={slug} />
  );
}