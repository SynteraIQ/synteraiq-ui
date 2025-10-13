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
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    const initializeAzureAuth = async () => {
      try {
        console.log('[Azure Auth Provider] Initializing Azure Auth Service in background...');
        
        // Initialize the Azure auth service
        await azureAuthService.initialize();
        
        // Create MSAL instance for the provider
        const instance = new PublicClientApplication(msalConfig);
        await instance.initialize();
        
        setMsalInstance(instance);
        
        console.log('[Azure Auth Provider] Azure Auth Service initialized successfully');
        
      } catch (error) {
        console.error('[Azure Auth Provider] Failed to initialize Azure Auth:', error);
        setInitError(error instanceof Error ? error.message : 'Unknown error');
      }
    };

    initializeAzureAuth();
  }, []);

  if (initError) {
    console.warn('[Azure Auth Provider] Azure SSO unavailable:', initError);
  }

  return msalInstance ? (
    <MsalProvider instance={msalInstance}>
      {children}
    </MsalProvider>
  ) : (
    <>{children}</>
  );
}