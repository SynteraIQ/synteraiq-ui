'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams, useParams } from 'next/navigation';

// Redirect workspace-level FieldIQ Ask to Knowledge Ask, preserving workspace in query
export default function FieldAskRedirect() {
  const router = useRouter();
  const search = useSearchParams();
  const { slug, workspaceSlug } = useParams() as { slug: string; workspaceSlug: string };

  useEffect(() => {
    const qs = new URLSearchParams(search?.toString() || '');
    if (workspaceSlug) qs.set('workspace', workspaceSlug);
    router.replace(`/${slug}/engineering/field/ask${qs.toString() ? `?${qs.toString()}` : ''}`);
  }, [router, search, slug, workspaceSlug]);

  return null;
}


