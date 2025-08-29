'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to SynteraIQ Suite as the default route
    router.replace('/synteraiq');
  }, [router]);

  return null;
}
