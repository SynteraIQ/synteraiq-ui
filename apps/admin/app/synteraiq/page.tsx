'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authStorage } from '@/src/features/auth/utils/auth-storage';
import { getLandingRoute } from '@/src/utils/landing-route';

// Redirect to slug-based URL
export default function IQPage() {
    const router = useRouter();

    useEffect(() => {
        // Get account slug from localStorage
        const userInfo = authStorage.getCachedUser();
        let accountSlug = '';

        if (userInfo) {
            try {
                accountSlug = userInfo.account_slug || '';
            } catch (error) {
                console.error('Error parsing user info:', error);
            }
        }

        // Redirect based on permissions and last visited
        if (accountSlug) {
            const dest = getLandingRoute(accountSlug);
            router.replace(dest);
        } else {
            // If no slug, redirect to auth
            router.replace('/auth/signin');
        }
    }, [router]);

    // Show loading state while redirecting
    return (
        <div className="min-h-screen flex items-center justify-center bg-background">
            <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Redirecting to your dashboard...</p>
            </div>
        </div>
    );
};
