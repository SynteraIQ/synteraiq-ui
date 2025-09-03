// Environment configuration
export const config = {
  webViewUrl: process.env.EXPO_PUBLIC_WEBVIEW_URL || 'https://web.beezops.ai/',
  apiUrl: process.env.EXPO_PUBLIC_API_URL || 'https://api.beezops.ai/',
  appName: process.env.EXPO_PUBLIC_APP_NAME || 'SynteraIQ',
} as const;

// Type-safe environment variables
export type Config = typeof config;