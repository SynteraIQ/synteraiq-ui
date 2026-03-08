'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    // Check if user has an account slug stored
    let accountSlug = null;

    if (user) {
      accountSlug = user.account_slug;
    }

    // Redirect to account-specific dashboard or default (landing=1 so account page redirects to first playbook)
    if (accountSlug) {
      router.replace(`/${accountSlug}?landing=1`);
    } else {
      // Fallback to auth if no slug
      router.replace('/auth/signin');
    }
  }, [router, user]);

  // Show loading state instead of null
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600 mx-auto"></div>
        <p className="text-gray-600">Loading...</p>
      </div>
    </div>
  );
}
