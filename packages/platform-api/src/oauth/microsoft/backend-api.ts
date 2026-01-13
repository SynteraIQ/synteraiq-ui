/**
 * Microsoft Backend API Integration
 * 
 * Functions to exchange Microsoft tokens with backend for application tokens
 */

import type { OAuthUserInfo, BackendAuthResponse } from '../types';

export interface MicrosoftTokenExchangeRequest {
  azure_token: string;
  user_info: OAuthUserInfo;
}

/**
 * Exchange Microsoft token with backend for application tokens
 */
export async function exchangeMicrosoftTokenWithBackend(
  request: MicrosoftTokenExchangeRequest,
  backendUrl: string
): Promise<BackendAuthResponse> {
  console.log('[Microsoft Backend] Exchanging token with backend...');
  
  try {
    const response = await fetch(backendUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${request.azure_token}`,
      },
      body: JSON.stringify({
        azure_token: request.azure_token,
        user_info: request.user_info,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      
      let errorMessage = `Backend authentication failed: ${response.status} ${response.statusText}`;
      
      if (errorData) {
        if (errorData.detail && typeof errorData.detail === 'object' && errorData.detail.message) {
          errorMessage = errorData.detail.message;
        } else if (typeof errorData.detail === 'string') {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
      }
      
      const error = new Error(errorMessage);
      (error as any).detail = errorData?.detail;
      (error as any).errorData = errorData;
      throw error;
    }

    const data = await response.json();
    console.log('[Microsoft Backend] Token exchange successful');
    
    return data;
  } catch (error) {
    console.error('[Microsoft Backend] Token exchange failed:', error);
    throw error;
  }
}

