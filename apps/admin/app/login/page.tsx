'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to the auth/signin page
    router.replace('/auth/signin');
  }, [router]);

  // Show nothing while redirecting
  return null;
}