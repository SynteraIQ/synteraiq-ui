'use client';

/**
 * Non-blocking Azure MSAL Provider
 * 
 * Initializes Azure auth in the background without blocking render.
 * Children render immediately, Azure SSO becomes available when ready.
 */

import React, { ReactNode, useState, useEffect } from 'react';
import { PublicClientApplication } from '@azure/msal-browser';
import { MsalProvider } from '@azure/msal-react';
import { msalConfig } from '@/src/features/platform/integrations/config/azure-config';
import { azureAuthService } from '@/src/features/platform/integrations/services/azure-auth-service';

interface AzureAuthProviderProps {
  children: ReactNode;
}

export function AzureAuthProvider({ children }: AzureAuthProviderProps) {
  const [msalInstance, setMsalInstance] = useState<PublicClientApplication | null>(null);

  useEffect(() => {
    // Initialize Azure auth asynchronously in the background
    // This doesn't block the initial render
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
        console.warn('[Azure Auth Provider] Azure SSO unavailable, continuing without it');
        // Don't block app - continue without Azure SSO
      }
    };

    // Start initialization but don't await it
    initializeAzureAuth();
  }, []);

  // Always render children immediately - wrap with MsalProvider only when ready
  // This prevents blocking the entire app on Azure initialization
  return msalInstance ? (
    <MsalProvider instance={msalInstance}>
      {children}
    </MsalProvider>
  ) : (
    <>{children}</>
  );
}