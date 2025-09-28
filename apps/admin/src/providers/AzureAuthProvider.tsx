'use client';

/**
 * Step 3: Basic Azure MSAL Provider
 * 
 * Simple provider that wraps MSAL functionality with proper initialization
 */

import React, { ReactNode, useState, useEffect } from 'react';
import { PublicClientApplication } from '@azure/msal-browser';
import { MsalProvider } from '@azure/msal-react';
import { msalConfig } from '@/src/config/azure-config';
import { azureAuthService } from '@/src/services/azure-auth-service';

interface AzureAuthProviderProps {
  children: ReactNode;
}

export function AzureAuthProvider({ children }: AzureAuthProviderProps) {
  const [msalInstance, setMsalInstance] = useState<PublicClientApplication | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    const initializeAzureAuth = async () => {
      try {
        console.log('[Azure Auth Provider] Initializing Azure Auth Service...');
        
        // Initialize the Azure auth service
        await azureAuthService.initialize();
        
        // Create MSAL instance for the provider
        const instance = new PublicClientApplication(msalConfig);
        await instance.initialize();
        
        setMsalInstance(instance);
        setIsInitialized(true);
        
        console.log('[Azure Auth Provider] Azure Auth Service initialized successfully');
        
      } catch (error) {
        console.error('[Azure Auth Provider] Failed to initialize Azure Auth:', error);
        setInitError(error instanceof Error ? error.message : 'Unknown error');
      }
    };

    initializeAzureAuth();
  }, []);

  // Show loading state while initializing
  if (!isInitialized) {
    if (initError) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-red-600 mb-2">Azure Auth Error</h2>
            <p className="text-gray-600">{initError}</p>
          </div>
        </div>
      );
    }
    
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-600">Initializing Azure Authentication...</p>
        </div>
      </div>
    );
  }

  // Render the provider once MSAL is initialized
  return (
    <MsalProvider instance={msalInstance!}>
      {children}
    </MsalProvider>
  );
}
