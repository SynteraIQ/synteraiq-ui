import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { PermissionRequirement } from '@synteraiq/compliance-iq';
import { ComponentType, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { usePermissions } from '@/src/features/platform/compliance/hooks/use-permissions';
/**
   * Higher Order Component that checks if user has required permissions
   * @param Component - The component to wrap
   * @param requiredPermissions - Permission requirement (string, array, or AND/OR object)
   * @returns Wrapped component that only renders if user has permissions
   */
export const exportWithPermissions = <P extends object>(
    Component: ComponentType<P>,
    requiredPermissions: PermissionRequirement
) => {
    const WrappedComponent = (props: P) => {
        const { isLoadingInitialAuth, user } = useAuth();
        const { hasPermissions } = usePermissions();

        const router = useRouter();

        // Check if user has required permissions using the extracted function
        const hasUserPermission = hasPermissions(requiredPermissions);



        useEffect(() => {
            // Don't redirect while auth is still loading
            if (isLoadingInitialAuth || !user) {
                return;
            }

            if (!hasUserPermission) {
                toast.error('You do not have permission to access this page');
                // Try to go back, if no history, go to home

                router.push('/');
            }
        }, [user, hasUserPermission, isLoadingInitialAuth, router]);

        // Don't render if no permission
        if (!hasUserPermission) {
            return null;
        }

        return <Component {...props} />;
    };

    WrappedComponent.displayName = `withPermission(${Component.displayName || Component.name})`;

    return WrappedComponent;
}