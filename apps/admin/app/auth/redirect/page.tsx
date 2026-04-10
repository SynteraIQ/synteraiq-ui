"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAzureAuth } from "@/src/features/platform/integrations/hooks/useAzureAuth";
import { isAuthDevEnvironment } from "@/src/features/platform/auth/utils/auth-ui-environment";

export default function AzureRedirectPage() {
  const isDev = isAuthDevEnvironment();
  const router = useRouter();
  const [redirected, setRedirected] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  
  const { 
    user, 
    isAuthenticated, 
    isBackendAuthenticated,
    error,
    msalInProgress,
  } = useAzureAuth();

  // Handle Azure authentication and backend callback
  useEffect(() => {
    const handleAzureCallback = async () => {
      // Prevent multiple calls
      if (redirected) {
        return;
      }

      // Check for Azure auth error from the service
      const azureAuthError = sessionStorage.getItem('azure_auth_error');
      if (azureAuthError) {
        console.log('[Azure Redirect] Azure auth error from service:', azureAuthError);
        sessionStorage.removeItem('azure_auth_error'); // Clean up
        setLocalError(azureAuthError);
        setRedirected(true);
        
        // Delay redirect slightly to show error message
        setTimeout(() => {
          router.replace(`/auth/signin?message=${encodeURIComponent(azureAuthError)}`);
        }, 2000);
        return;
      }

      const backendAuthRequired = sessionStorage.getItem('backend_auth_required');
      const azureUserDetails = sessionStorage.getItem('azure_user_details');
      
      console.log('[Azure Redirect] backendAuthRequired:', backendAuthRequired);

      if (backendAuthRequired && azureUserDetails) {
        console.log('[Azure Redirect] Backend auth required or Azure user details found, redirecting to verify-otp');
        setRedirected(true);
        router.replace('/auth/verify-otp');
        return;
      }

      // Wait for MSAL to finish processing
      if (msalInProgress !== 'none') {
        console.log('[Azure Redirect] MSAL still processing:', msalInProgress);
        return;
      }

      // If there's already an error from Azure auth hook, handle it
      if (error) {
        console.log('[Azure Redirect] Azure auth error detected:', error);
        setLocalError(error);
        setRedirected(true);
        
        // Delay redirect slightly to show error message
        setTimeout(() => {
          router.replace(`/auth/signin?message=${encodeURIComponent(error)}`);
        }, 2000);
        return;
      }

      // If user is already backend authenticated (from cache), redirect to dashboard
      if (isBackendAuthenticated && user) {
        console.log('[Azure Redirect] User already backend authenticated, redirecting to dashboard', user.account_slug);
        setRedirected(true);
        const redirectPath = user.account_slug ? `/${user.account_slug}` : '/';
        router.replace(redirectPath);
        return;
      }
    };

    handleAzureCallback();
  }, [isAuthenticated, isBackendAuthenticated, user, error, msalInProgress, redirected, router]);

  // Show different messages based on status
  const getStatusMessage = () => {
    if (localError || error) {
      return {
        title: "Authentication Failed",
        message: localError || error,
        isError: true
      };
    }
    
    if (isBackendAuthenticated) {
      return {
        title: "Authentication Successful",
        message: "Redirecting to your dashboard...",
        isError: false
      };
    }
    
    if (isAuthenticated && !isBackendAuthenticated) {
      return {
        title: "Authentication Successful", 
        message: "Verifying your account with our system...",
        isError: false
      };
    }
    
    return {
      title: "Processing Microsoft Authentication",
      message: "Verifying your Microsoft account and setting up your session...",
      isError: false
    };
  };

  const status = getStatusMessage();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center max-w-md mx-auto p-8">
        {status.isError ? (
          <>
            <div className="rounded-full h-12 w-12 bg-red-100 mx-auto mb-6 flex items-center justify-center">
              <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">{status.title}</h2>
            <p className="text-red-600 text-sm mb-4">{status.message}</p>
            <p className="text-gray-600 text-xs">Redirecting back to sign in...</p>
          </>
        ) : (
          <>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-6"></div>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">{status.title}</h2>
            <p className="text-gray-600 text-sm mb-2">{status.message}</p>
            <div className="flex items-center justify-center space-x-1 text-gray-500 text-xs">
              <div className="animate-pulse">●</div>
              <div className="animate-pulse" style={{ animationDelay: '0.2s' }}>●</div>
              <div className="animate-pulse" style={{ animationDelay: '0.4s' }}>●</div>
            </div>
          </>
        )}

        {isDev && (
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-600">
              Powered by{" "}
              <span className="font-semibold text-primary">SynteraIQ</span>
              <span className="text-gray-500 ml-1">• AI Assistant Platform</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
