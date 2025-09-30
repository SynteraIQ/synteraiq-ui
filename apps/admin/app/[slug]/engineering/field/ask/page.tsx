'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function FieldAskRedirect({ params }: { params: Promise<{ slug: string }> }) {
  const router = useRouter();
  const search = useSearchParams();

  useEffect(() => {
    (async () => {
      const { slug } = await params;
      const qs = search?.toString();
      router.replace(`/${slug}/knowledge/ask-segs${qs ? `?${qs}` : ''}`);
    })();
  }, [router, params, search]);

  return null;
}


