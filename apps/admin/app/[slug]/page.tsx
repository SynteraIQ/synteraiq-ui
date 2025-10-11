'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useRequiredSlug } from '@/src/providers/SlugContext';

// Force redirect to account landing at /<slug>
export default function SlugDashboardPage() {
    const router = useRouter();
    const { slug } = useRequiredSlug();

    useEffect(() => {
        if (slug) {
            router.replace(`/${slug}/account`);
        }
    }, [router, slug]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-background">
            <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Redirecting…</p>
            </div>
        </div>
    );
}