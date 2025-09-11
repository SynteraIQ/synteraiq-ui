'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/src/providers/AuthContext';

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    // Check if user has an account slug stored
    let accountSlug = null;

    if (user) {
      accountSlug = user.account_slug;
    }

    // Redirect to account-specific dashboard or default
    if (accountSlug) {
      router.replace(`/${accountSlug}`);
    } else {
      // Fallback to auth if no slug
      router.replace('/auth/signin');
    }
  }, [router, user]);

  return null;
}
