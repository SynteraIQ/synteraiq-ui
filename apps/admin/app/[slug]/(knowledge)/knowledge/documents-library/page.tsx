'use client';

import { use } from 'react';
import { DocumentLibraryView } from '../views/DocumentLibraryView';
import { DocumentLibraryViewMobile } from '../views/DocumentLibraryViewMobile';
import { useIsMobile } from '@/src/features/platform/common/hooks/useIsMobile';
import { KnowledgePlaybookSubNav } from '@/src/features/platform/knowledge/ui/KnowledgePlaybookSubNav/KnowledgePlaybookSubNav';

interface DocumentsLibraryPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function DocumentsLibraryPage({ params }: DocumentsLibraryPageProps) {
  const { slug } = use(params);
  const isMobile = useIsMobile();

  return (
    <>
      <KnowledgePlaybookSubNav />
      {isMobile ? (
        <DocumentLibraryViewMobile
          slug={slug}
          type={null}
          title="All Documents Library"
          description="Browse and view all documents in the knowledge base"
          searchPlaceholder="Search all documents..."
        />
      ) : (
        <DocumentLibraryView
          slug={slug}
          type={null}
          title="All Documents Library"
          description="Browse and view all documents in the knowledge base"
          searchPlaceholder="Search all documents..."
        />
      )}
    </>
  );
}