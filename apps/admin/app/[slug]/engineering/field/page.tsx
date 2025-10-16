'use client';

import { useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';

// Redirect FieldIQ base route to analytics as the landing page
export default function FieldIQLandingRedirect() {
  const router = useRouter();
  const params = useParams() as { slug: string };
  const search = useSearchParams();

  useEffect(() => {
    const qs = new URLSearchParams(search?.toString() || '');
    router.replace(`/${params.slug}/engineering/field/analytics${qs.toString() ? `?${qs.toString()}` : ''}`);
  }, [router, params.slug, search]);

  return null;
}


