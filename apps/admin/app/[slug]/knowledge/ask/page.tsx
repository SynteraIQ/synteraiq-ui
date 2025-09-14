'use client';

import { useRouter, useParams } from 'next/navigation';
import { useEffect } from 'react';

export default function AskIQPage() {
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;
  
  useEffect(() => {
    // Redirect to knowledge page for the current workspace
    router.push(`/${slug}/knowledge`);
  }, [router, slug]);
  
  return (
    <div className="flex items-center justify-center h-screen">
      <p className="text-muted-foreground">Redirecting to Knowledge...</p>
    </div>
  );
}