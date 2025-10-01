"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAzureAuth } from "@/src/hooks/useAzureAuth";
import { exchangeAzureTokenWithBackend, BackendAuthResponse, UnregisteredUserResponse } from "@/src/services/azure-backend-api";

export default function AzureRedirectPage() {
  const router = useRouter();
  const [redirected, setRedirected] = useState(false);
  const [hasCalledBackend, setHasCalledBackend] = useState(false);
  
  const { 
    user, 
    isAuthenticated, 
    isBackendAuthenticated,
    isLoading,
    error,
    msalInProgress,
    getAccessToken,
  } = useAzureAuth();

  // Handle Azure authentication and backend callback
  useEffect(() => {
    const handleAzureCallback = async () => {
      // Prevent multiple calls
      if (hasCalledBackend || redirected) {
        return;
      }

      // Wait for MSAL to finish processing
      if (msalInProgress !== 'none') {
        console.log('[Azure Redirect] MSAL still processing:', msalInProgress);
        return;
      }

      // If there's already an error from Azure auth, handle it
      if (error) {
        console.log('[Azure Redirect] Azure auth error detected:', error);
        setRedirected(true);
        router.replace(`/auth/signin?message=${encodeURIComponent(error)}`);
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

      // If Azure authenticated but not backend authenticated, exchange tokens
      if (sessionStorage.getItem('backend_auth_required')) {
        setRedirected(true);
        router.replace('/auth/verify-otp');
      }
      // if (isAuthenticated && !isBackendAuthenticated && user) {
      //   console.log('[Azure Redirect] Azure authenticated, exchanging tokens with backend...');
      //   setHasCalledBackend(true);
        
      //   try {
      //     // Get Azure access token
      //     const azureToken = await getAccessToken();
      //     if (!azureToken) {
      //       console.error('[Azure Redirect] Failed to get Azure access token');
      //       setRedirected(true);
      //       router.replace('/auth/signin?message=Failed to get authentication token');
      //       return;
      //     }

      //     // Exchange with backend
      //     const backendResponse: BackendAuthResponse = await exchangeAzureTokenWithBackend({
      //       azure_token: azureToken,
      //       user_info: {
      //         id: user.id,
      //         email: user.email,
      //         name: user.name,
      //         tenantId: user.tenantId,
      //       },
      //     });

      //     console.log('[Azure Redirect] Backend response:', backendResponse);

      //     if (backendResponse.user_exists) {
      //       // User is registered - redirect to dashboard
      //       const registeredResponse = backendResponse as any;
        
      //       // Store authentication tokens and user data
      //       if (registeredResponse.access_token && registeredResponse.refresh_token) {
      //         console.log('[Azure Redirect] Storing authentication tokens...');
              
      //         // Import auth storage
      //         const { authStorage } = await import('@/src/features/auth/utils/auth-storage');
              
      //         // Store tokens
      //         authStorage.setAccessToken(registeredResponse.access_token);
      //         authStorage.setRefreshToken(registeredResponse.refresh_token);
              
      //         // Store user data
      //         const userData = {
      //           user_id: registeredResponse.user.id,
      //           email: registeredResponse.user.email,
      //           first_name: registeredResponse.user.first_name,
      //           last_name: registeredResponse.user.last_name,
      //           account_id: registeredResponse.account.id,
      //           account_slug: registeredResponse.account.slug,
      //           account_name: registeredResponse.account.name,
      //           account_status: registeredResponse.account.status as 'trial' | 'active' | 'suspended',
      //           workspace_id: registeredResponse.workspace?.id,
      //           roles: registeredResponse.user.roles,
      //           permissions: registeredResponse.user.permissions,
      //         };
      //         authStorage.setCachedUser(userData);
              
      //         // Set account slug cookie for routing
      //         if (registeredResponse.account.slug) {
      //           document.cookie = `account_slug=${registeredResponse.account.slug}; path=/; max-age=31536000`;
      //         }
              
      //         console.log('[Azure Redirect] Authentication data stored successfully');
      //       } else {
      //         console.warn('[Azure Redirect] No tokens found in response');
      //       }
            
      //       setRedirected(true);
      //       const redirectPath = registeredResponse.account?.slug ? `/${registeredResponse.account.slug}` : '/';
      //       console.log('[Azure Redirect] Redirecting to dashboard:', redirectPath);
      //       router.replace(redirectPath);
      //     } else {
      //       // User not registered - check if registration is required
      //       const unregisteredResponse = backendResponse as UnregisteredUserResponse;
      //       if (unregisteredResponse.registration_required) {
      //         console.log('[Azure Redirect] Registration required, redirecting to verify-otp');
            
      //         // Store Azure user details for the verification process
      //         sessionStorage.setItem('azure_user_details', JSON.stringify({
      //           email: unregisteredResponse.user_details.email,
      //           first_name: unregisteredResponse.user_details.first_name,
      //           last_name: unregisteredResponse.user_details.last_name,
      //           azure_id: unregisteredResponse.user_details.azure_id,
      //           tenant_id: unregisteredResponse.user_details.tenant_id,
      //           display_name: unregisteredResponse.user_details.display_name,
      //           azure_token: azureToken,
      //         }));
              
      //         setRedirected(true);
      //         router.replace('/auth/verify-otp');
      //       } else {
      //         console.log('[Azure Redirect] User not registered but no registration required');
      //         setRedirected(true);
      //         router.replace('/auth/signin?message=Account not found. Please contact support.');
      //       }
      //     }
      //   } catch (error: any) {
      //     console.error('[Azure Redirect] Backend token exchange failed:', error);
      //     setRedirected(true);
      //     router.replace(`/auth/signin?message=${encodeURIComponent(error.message || 'Authentication failed')}`);
      //   }
      //   return;
      // }

      // If not Azure authenticated and MSAL finished processing, there's an issue
      if (!isAuthenticated && msalInProgress === 'none') {
        console.log('[Azure Redirect] No Azure authentication detected');
        setRedirected(true);
        router.replace('/auth/signin?message=Microsoft authentication failed');
        return;
      }
    };

    handleAzureCallback();
  }, [isAuthenticated, isBackendAuthenticated, user, error, msalInProgress, hasCalledBackend, redirected, router, getAccessToken]);

  // Show different messages based on status
  const getStatusMessage = () => {
    if (error) {
      return {
        title: "Authentication Failed",
        message: error,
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
        message: hasCalledBackend ? "Processing your account..." : "Verifying your account with our system...",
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

        {/* Powered by SynteraIQ */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-600">
            Powered by{" "}
            <span className="font-semibold text-primary">SynteraIQ</span>
            <span className="text-gray-500 ml-1">• AI Assistant Platform</span>
          </p>
        </div>
      </div>
    </div>
  );
}
