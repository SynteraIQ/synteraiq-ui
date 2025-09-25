'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/src/providers/AuthContext';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { getUserPrimaryLanding } from '@/src/config/product-permissions';

// Workspace-first approach: Redirect to Ask AI or user's primary workspace
export default function SlugDashboardPage() {
    const router = useRouter();
    const { user } = useAuth();
    const { userPermissions } = usePermissions();

    useEffect(() => {
        if (user && user.account_slug) {
            // Check if user has specific permissions for a primary landing
            const primaryLanding = getUserPrimaryLanding(userPermissions);

            // Default to Ask AI page for workspace-first experience
            const destination = primaryLanding || '/ask';

            // Redirect to the appropriate workspace
            router.replace(`/${user.account_slug}${destination}`);
        }
    }, [user, userPermissions, router]);

    // Show loading state while redirecting
    return (
        <div className="flex items-center justify-center h-screen">
            <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-sm text-muted-foreground">Loading workspace...</p>
            </div>
        </div>
    );
}