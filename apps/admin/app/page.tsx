'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    // Check if user has an account slug stored
    const userInfo = localStorage.getItem('user_info');
    let accountSlug = null;
    
    if (userInfo) {
      try {
        const parsed = JSON.parse(userInfo);
        accountSlug = parsed.account_slug;
      } catch (e) {
        console.error('Error parsing user info:', e);
      }
    }
    
    // Redirect to account-specific dashboard or default
    if (accountSlug) {
      router.replace(`/${accountSlug}`);
    } else {
      // Fallback to old route if no slug
      router.replace('/synteraiq');
    }
  }, [router]);

  return null;
}
