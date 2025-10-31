/**
 * Email and Outlook Integration Types
 * 
 * TypeScript interfaces for email operations and Outlook connection management
 */

/**
 * Outlook connection status stored in localStorage
 */
export interface OutlookConnectionStatus {
  connected: boolean;
  email: string | null;
  connectedAt: string | null; // ISO date string
  accountId?: string; // MSAL account ID
  integrationId?: string; // Backend integration ID
}

/**
 * Email recipient information
 */
export interface EmailRecipient {
  email: string;
  name?: string;
}

/**
 * Email attachment data
 */
export interface EmailAttachment {
  filename: string;
  content: string; // Base64 encoded content
  contentType: string; // MIME type (e.g., 'application/pdf')
  size?: number; // Size in bytes
}

/**
 * Options for sending an email
 */
export interface EmailOptions {
  to: string[]; // Recipient email addresses
  cc?: string[]; // CC recipients (optional)
  bcc?: string[]; // BCC recipients (optional)
  subject: string;
  body: string;
  isHtml?: boolean; // Whether body is HTML (default: false)
  attachments?: EmailAttachment[];
  importance?: 'low' | 'normal' | 'high';
}

/**
 * Result of sending an email
 */
export interface SendEmailResult {
  success: boolean;
  messageId?: string; // Email message ID if successful
  error?: string; // Error message if failed
  timestamp?: string; // ISO timestamp of when email was sent
}

/**
 * Mock email data for testing
 */
export interface MockEmail {
  id: string;
  from: string;
  to: string[];
  subject: string;
  body: string;
  receivedAt: string; // ISO date string
  isRead: boolean;
  hasAttachments: boolean;
}

/**
 * Result of reading emails
 */
export interface ReadEmailsResult {
  success: boolean;
  emails?: MockEmail[];
  error?: string;
  count?: number;
}

