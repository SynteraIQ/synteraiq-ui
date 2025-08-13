'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to analytics as the default route
    router.replace('/assistants');
  }, [router]);

  return null;
}
