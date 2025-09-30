'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function FieldUploadRedirect({ params }: { params: Promise<{ slug: string }> }) {
  const router = useRouter();
  const search = useSearchParams();

  useEffect(() => {
    (async () => {
      const { slug } = await params;
      const qs = search?.toString();
      router.replace(`/${slug}/knowledge/upload${qs ? `?${qs}` : ''}`);
    })();
  }, [router, params, search]);

  return null;
}


