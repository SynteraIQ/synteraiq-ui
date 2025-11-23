/**
 * Outlook API Service
 * 
 * Handles all Outlook email operations through backend API
 * Backend manages tokens and makes Microsoft Graph API calls
 */

import { EmailOptions, SendEmailResult, ReadEmailsResult, MockEmail } from '@/src/features/platform/integrations/model/email';
import { authStorage } from '@/src/features/platform/auth/utils/auth-storage';
import { env } from '@/src/features/platform/common/config/env';

/**
 * List emails from a specific folder
 * @param folder Folder name (e.g., 'inbox', 'sent', 'drafts')
 * @param top Number of emails to retrieve (default: 20)
 */
export async function listEmails(folder: string = 'inbox', top: number = 20): Promise<ReadEmailsResult> {
  try {
    const backendToken = authStorage.getAccessToken();
    if (!backendToken) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(
      `${env.API_URL}/connect/microsoft/outlook/messages?folder=${folder}&top=${top}`,
      {
        headers: {
          'Authorization': `Bearer ${backendToken}`,
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || 'Failed to list emails');
    }

    const data = await response.json();
    
    // Transform backend response to our format
    const emails: MockEmail[] = (data.value || []).map((email: any) => ({
      id: email.id,
      from: email.from?.emailAddress?.address || '',
      to: email.toRecipients?.map((r: any) => r.emailAddress?.address) || [],
      subject: email.subject || '',
      body: email.bodyPreview || '',
      receivedAt: email.receivedDateTime,
      isRead: email.isRead,
      hasAttachments: email.hasAttachments || false,
    }));

    return {
      success: true,
      emails,
      count: emails.length,
    };
  } catch (error: any) {
    console.error('[Outlook API] List emails failed:', error);
    return {
      success: false,
      error: error.message || 'Failed to list emails',
    };
  }
}

/**
 * Send an email via backend
 * @param options Email options including recipients, subject, body
 */
export async function sendEmail(options: EmailOptions): Promise<SendEmailResult> {
  try {
    console.log('[Outlook API] Sending email via backend...', {
      to: options.to,
      subject: options.subject,
    });

    const backendToken = authStorage.getAccessToken();
    if (!backendToken) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${env.API_URL}/connect/microsoft/outlook/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${backendToken}`,
      },
      body: JSON.stringify({
        to: options.to,
        cc: options.cc || [],
        bcc: options.bcc || [],
        subject: options.subject,
        body: options.body,
        body_type: options.isHtml ? 'HTML' : 'Text',
        importance: options.importance || 'normal',
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      // Handle specific error cases
      if (response.status === 401) {
        throw new Error('Outlook connection expired. Please reconnect.');
      }
      
      throw new Error(errorData.detail || 'Failed to send email');
    }

    const data = await response.json();

    console.log('[Outlook API] Email sent successfully:', data);

    return {
      success: true,
      messageId: data.message_id || data.id,
      timestamp: new Date().toISOString(),
    };
  } catch (error: any) {
    console.error('[Outlook API] Send email failed:', error);
    return {
      success: false,
      error: error.message || 'Failed to send email',
    };
  }
}

/**
 * Get details of a specific email
 * @param messageId Email message ID
 */
export async function getEmail(messageId: string): Promise<{
  success: boolean;
  email?: any;
  error?: string;
}> {
  try {
    const backendToken = authStorage.getAccessToken();
    if (!backendToken) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(
      `${env.API_URL}/connect/microsoft/outlook/messages/${messageId}`,
      {
        headers: {
          'Authorization': `Bearer ${backendToken}`,
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || 'Failed to get email');
    }

    const email = await response.json();

    return {
      success: true,
      email,
    };
  } catch (error: any) {
    console.error('[Outlook API] Get email failed:', error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Delete an email
 * @param messageId Email message ID
 */
export async function deleteEmail(messageId: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const backendToken = authStorage.getAccessToken();
    if (!backendToken) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(
      `${env.API_URL}/connect/microsoft/outlook/messages/${messageId}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${backendToken}`,
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || 'Failed to delete email');
    }

    return {
      success: true,
    };
  } catch (error: any) {
    console.error('[Outlook API] Delete email failed:', error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Mark email as read or unread
 * @param messageId Email message ID
 * @param isRead Whether to mark as read (true) or unread (false)
 */
export async function markAsRead(
  messageId: string,
  isRead: boolean = true
): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const backendToken = authStorage.getAccessToken();
    if (!backendToken) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(
      `${env.API_URL}/connect/microsoft/outlook/messages/${messageId}/mark-read?is_read=${isRead}`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${backendToken}`,
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || 'Failed to mark email');
    }

    return {
      success: true,
    };
  } catch (error: any) {
    console.error('[Outlook API] Mark as read failed:', error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Send a test email to verify connection
 * @param recipientEmail Email address to send to
 */
export async function sendTestEmail(recipientEmail: string): Promise<SendEmailResult> {
  const testEmailOptions: EmailOptions = {
    to: [recipientEmail],
    subject: 'Test Email from SynteraIQ',
    body: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Test Email from SynteraIQ</h2>
        <p>This is a test email sent from the SynteraIQ Outlook integration.</p>
        <p>If you received this email, your Outlook connection is working correctly!</p>
        <p style="color: #6b7280; font-size: 14px; margin-top: 20px;">
          Sent at: ${new Date().toLocaleString()}
        </p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
        <p style="color: #9ca3af; font-size: 12px;">
          Powered by SynteraIQ
        </p>
      </div>
    `,
    isHtml: true,
    importance: 'normal',
  };

  return sendEmail(testEmailOptions);
}

// Export service object
export const outlookApiService = {
  listEmails,
  sendEmail,
  getEmail,
  deleteEmail,
  markAsRead,
  sendTestEmail,
};

