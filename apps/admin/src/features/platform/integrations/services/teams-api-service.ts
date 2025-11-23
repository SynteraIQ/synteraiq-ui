/**
 * Teams API Service
 * 
 * Handles all Microsoft Teams messaging operations through backend API
 * Backend manages tokens and makes Microsoft Graph API calls
 */

import { authStorage } from '@/src/features/platform/auth/utils/auth-storage';
import { env } from '@/src/features/platform/common/config/env';

export interface SendTeamsMessageOptions {
  recipientEmail: string;
  message: string;
  contentType?: 'text' | 'html';
}

export interface SendTeamsMessageResult {
  success: boolean;
  messageId?: string;
  chatId?: string;
  timestamp?: string;
  error?: string;
}

/**
 * Send a 1:1 Teams message to a user by their email address
 * @param options Message options including recipient email, message content, and content type
 */
export async function sendTeamsMessage(
  options: SendTeamsMessageOptions
): Promise<SendTeamsMessageResult> {
  try {
    console.log('[Teams API] Sending Teams message via backend...', {
      recipientEmail: options.recipientEmail,
      contentType: options.contentType || 'text',
    });

    const backendToken = authStorage.getAccessToken();
    if (!backendToken) {
      throw new Error('Not authenticated');
    }

    // Build URL with query parameters
    const url = new URL(`${env.API_URL}/connect/microsoft/teams/messages/send-to-user`);
    url.searchParams.append('recipient_email', options.recipientEmail);
    url.searchParams.append('message', options.message);
    url.searchParams.append('content_type', options.contentType || 'text');

    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${backendToken}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      // Handle specific error cases
      if (response.status === 401) {
        throw new Error('Teams connection expired. Please reconnect.');
      }
      
      if (response.status === 404) {
        const errorMsg = errorData.detail || 'Microsoft 365 not connected or recipient not found';
        throw new Error(errorMsg);
      }

      if (response.status === 403) {
        throw new Error('Missing required scopes. Please reconnect with Chat.ReadWrite permission.');
      }
      
      throw new Error(errorData.detail || 'Failed to send Teams message');
    }

    const data = await response.json();

    console.log('[Teams API] Teams message sent successfully:', data);

    return {
      success: true,
      messageId: data.message_id,
      chatId: data.chat_id,
      timestamp: data.created_datetime || new Date().toISOString(),
    };
  } catch (error: any) {
    console.error('[Teams API] Send Teams message failed:', error);
    return {
      success: false,
      error: error.message || 'Failed to send Teams message',
    };
  }
}

/**
 * Send a test Teams message to verify connection
 * @param recipientEmail Email address to send to
 */
export async function sendTestTeamsMessage(
  recipientEmail: string
): Promise<SendTeamsMessageResult> {
  const testMessage = 'This is a test message sent from the SynteraIQ platform using Microsoft Teams integration.\n\nIf you received this message, your Teams connection is working correctly! ✅';

  return sendTeamsMessage({
    recipientEmail,
    message: testMessage,
    contentType: 'text',
  });
}

// Export service object
export const teamsApiService = {
  sendTeamsMessage,
  sendTestTeamsMessage,
};

