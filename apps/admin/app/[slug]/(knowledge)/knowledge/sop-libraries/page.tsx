'use client';

import { use } from 'react';
import { DocumentLibraryView } from '../views/DocumentLibraryView';
import { DocumentLibraryViewMobile } from '../views/DocumentLibraryViewMobile';
import { useIsMobile } from '@/src/features/platform/common/hooks/useIsMobile';
import { DEFAULT_SOP_TAG } from '@/src/features/platform/knowledge/model/constants';

interface SOPLibrariesPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function SOPLibrariesPage({ params }: SOPLibrariesPageProps) {
  const { slug } = use(params);
  const isMobile = useIsMobile();

  return isMobile ? (
    <DocumentLibraryViewMobile slug={slug} type={DEFAULT_SOP_TAG} />
  ) : (
    <DocumentLibraryView slug={slug} type={DEFAULT_SOP_TAG} />
  );
}