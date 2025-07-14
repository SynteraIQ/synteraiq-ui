'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to dashboard since switcher is now available globally
    router.replace('/dashboard');
  }, [router]);

  return null;
}
