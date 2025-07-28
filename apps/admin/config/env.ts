export const env = {
  APP_NAME: process.env.NEXT_PUBLIC_APP_NAME || "Beezops Admin",
  APP_TYPE: process.env.NEXT_PUBLIC_APP_TYPE || "admin",

  API_URL: process.env.NEXT_PUBLIC_API_URL,
  IS_MOCK_API: false,
  getBaseUrl: () => {
    // TODO: Update this to use the fallback value
    return env.IS_MOCK_API ? '/api' : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
  },
  AUTH_ENABLED: process.env.NEXT_PUBLIC_AUTH_ENABLED === "true",
  APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION || "1.0.0",
  ENABLE_AI_ASSISTANT: process.env.NEXT_PUBLIC_ENABLE_AI_ASSISTANT === "true",
  ENABLE_ANALYTICS: process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === "true",
} as const;
