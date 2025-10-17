'use client';

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

/**
 * Root slug page - redirects to account landing
 * /{slug} → /{slug}/account
 */
export default function SlugRootPage() {
  const router = useRouter();
  const params = useParams();
  const slug = params?.slug as string;

  useEffect(() => {
    if (slug) {
      // Always redirect to account landing page
      router.replace(`/${slug}/account`);
    }
  }, [slug, router]);

  // Show loading spinner while redirecting
  return (
    <div className="flex h-screen items-center justify-center bg-background">
      <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
    </div>
  );
}
