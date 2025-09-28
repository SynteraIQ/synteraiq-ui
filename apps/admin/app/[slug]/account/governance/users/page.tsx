// This page has been moved to account-level at /[slug]/account/users.
// Keeping a lightweight redirect for backward compatibility.
'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';

export default function LegacyGovernanceUsersRedirect() {
  const router = useRouter();
  const { slug } = useRequiredSlug();

  useEffect(() => {
    router.replace(`/${slug}/account/users`);
  }, [router, slug]);

  return null;
}