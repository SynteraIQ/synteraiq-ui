/**
 * Outlook Email Integration Configuration
 * 
 * Defines scopes and configuration for Outlook email integration
 * Separate from main SSO login to allow optional email permissions
 */

/**
 * Microsoft Graph API scopes for Outlook email operations
 * These are requested separately from the main SSO login
 */
export const OUTLOOK_SCOPES = [
  'User.Read',        // Basic user profile
  'Mail.ReadWrite',   // Read and write access to user's mailbox
  'Mail.Send',        // Send emails on behalf of the user
  'Calendars.Read',   // Read user's calendar
  'Calendars.ReadWrite', // Manage user's calendar
  'offline_access',   // Required for refresh tokens
];

/**
 * Login request configuration for Outlook connection
 * Note: prompt is handled dynamically in azure-auth-service.ts
 */
export const outlookLoginRequest = {
  scopes: OUTLOOK_SCOPES,
};

/**
 * LocalStorage key for storing Outlook connection status
 */
export const OUTLOOK_CONNECTION_STORAGE_KEY = 'outlook_connection_status';

console.log('[Outlook Config] Configuration loaded with scopes:', OUTLOOK_SCOPES);

