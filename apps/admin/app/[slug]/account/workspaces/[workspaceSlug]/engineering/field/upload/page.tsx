'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams, useParams } from 'next/navigation';

// Redirect workspace-level FieldIQ Upload to Knowledge Upload, preserving workspace in query
export default function FieldUploadRedirect() {
  const router = useRouter();
  const search = useSearchParams();
  const { slug, workspaceSlug } = useParams() as { slug: string; workspaceSlug: string };

  useEffect(() => {
    const qs = new URLSearchParams(search?.toString() || '');
    if (workspaceSlug) qs.set('workspace', workspaceSlug);
    router.replace(`/${slug}/engineering/field/upload${qs.toString() ? `?${qs.toString()}` : ''}`);
  }, [router, search, slug, workspaceSlug]);

  return null;
}


