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
} as const;
