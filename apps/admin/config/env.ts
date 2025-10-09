export const env = {
  APP_NAME: process.env.NEXT_PUBLIC_APP_NAME || "Beezops Admin",
  APP_TYPE: process.env.NEXT_PUBLIC_APP_TYPE || "admin",
  API_URL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1",
  AUTH_ENABLED: process.env.NEXT_PUBLIC_AUTH_ENABLED === "true",
  APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION || "1.0.0",
  ENABLE_AI_ASSISTANT: process.env.NEXT_PUBLIC_ENABLE_AI_ASSISTANT === "true",
  ENABLE_ANALYTICS: process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === "true",
  
  // Mock API Response for development
  MOCK_API_RESPONSE: process.env.NEXT_PUBLIC_MOCK_API_RESPONSE === "true",

  // Advanced Agent Features
  ENABLE_ADVANCED_AGENTS: process.env.NEXT_PUBLIC_ENABLE_ADVANCED_AGENTS === "true",
  ENABLE_STREAMING_AUTOFILL: process.env.NEXT_PUBLIC_ENABLE_STREAMING_AUTOFILL === "true",
  ENABLE_AGENT_MONITORING: process.env.NEXT_PUBLIC_ENABLE_AGENT_MONITORING === "true",
  ENABLE_CUSTOM_WORKFLOWS: process.env.NEXT_PUBLIC_ENABLE_CUSTOM_WORKFLOWS === "true",

  // Auth
  TEST_EMAIL: process.env.NEXT_PUBLIC_TEST_EMAIL || "test@example.com",
  TEST_PASSWORD: process.env.NEXT_PUBLIC_TEST_PASSWORD || "Test@123",

  // Azure SSO Configuration
  AZURE_CLIENT_ID: process.env.NEXT_PUBLIC_AZURE_CLIENT_ID || "",
  AZURE_TENANT_ID: process.env.NEXT_PUBLIC_AZURE_TENANT_ID || "",
  AZURE_REDIRECT_PATH: process.env.NEXT_PUBLIC_AZURE_REDIRECT_PATH || "/auth/redirect",
  AZURE_LOGOUT_PATH: process.env.NEXT_PUBLIC_AZURE_LOGOUT_PATH || "/auth/signin",
  
  // Base URLs (for constructing full redirect URLs)
  BASE_URL: process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000",
} as const;
