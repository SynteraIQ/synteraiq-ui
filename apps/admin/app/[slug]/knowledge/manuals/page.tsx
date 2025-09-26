'use client';

import { use } from 'react';
import { DocumentLibraryView } from '../views/DocumentLibraryView';
import { DocumentLibraryViewMobile } from '../views/DocumentLibraryViewMobile';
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
    <DocumentLibraryViewMobile slug={slug} type="manual" />
  ) : (
    <DocumentLibraryView slug={slug} type="manual" />
  );
}