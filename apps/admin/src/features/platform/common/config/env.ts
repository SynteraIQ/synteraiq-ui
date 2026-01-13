type RuntimeConfig = Record<string, string | undefined>;

function getRuntimeConfig(): RuntimeConfig | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as unknown as { __RUNTIME_CONFIG__?: RuntimeConfig }).__RUNTIME_CONFIG__;
}

function getPublicEnv(key: string): string | undefined {
  // In the browser, use runtime-config.js (generated at container startup).
  const runtime = getRuntimeConfig();
  if (runtime && key in runtime) return runtime[key];

  // On the server, read process env.
  if (typeof window === "undefined") return process.env[key];

  return undefined;
}

function isTrue(v: string | undefined): boolean {
  return v === "true";
}

export const env = {
  APP_NAME: getPublicEnv("NEXT_PUBLIC_APP_NAME") || "Beezops Admin",
  APP_TYPE: getPublicEnv("NEXT_PUBLIC_APP_TYPE") || "admin",
  API_URL: getPublicEnv("NEXT_PUBLIC_API_URL") || "http://localhost:8000/api/v1",
  AUTH_ENABLED: isTrue(getPublicEnv("NEXT_PUBLIC_AUTH_ENABLED")),
  APP_VERSION: getPublicEnv("NEXT_PUBLIC_APP_VERSION") || "1.0.0",
  ENABLE_AI_ASSISTANT: isTrue(getPublicEnv("NEXT_PUBLIC_ENABLE_AI_ASSISTANT")),
  ENABLE_ANALYTICS: isTrue(getPublicEnv("NEXT_PUBLIC_ENABLE_ANALYTICS")),

  // Mock API Response for development
  MOCK_API_RESPONSE: isTrue(getPublicEnv("NEXT_PUBLIC_MOCK_API_RESPONSE")),

  // Advanced Agent Features
  ENABLE_ADVANCED_AGENTS: isTrue(getPublicEnv("NEXT_PUBLIC_ENABLE_ADVANCED_AGENTS")),
  ENABLE_STREAMING_AUTOFILL: isTrue(getPublicEnv("NEXT_PUBLIC_ENABLE_STREAMING_AUTOFILL")),
  ENABLE_AGENT_MONITORING: isTrue(getPublicEnv("NEXT_PUBLIC_ENABLE_AGENT_MONITORING")),
  ENABLE_CUSTOM_WORKFLOWS: isTrue(getPublicEnv("NEXT_PUBLIC_ENABLE_CUSTOM_WORKFLOWS")),

  // Auth
  TEST_EMAIL: getPublicEnv("NEXT_PUBLIC_TEST_EMAIL") || "test@example.com",
  TEST_PASSWORD: getPublicEnv("NEXT_PUBLIC_TEST_PASSWORD") || "Test@123",

  // Azure SSO Configuration
  AZURE_CLIENT_ID: getPublicEnv("NEXT_PUBLIC_AZURE_CLIENT_ID") || "",
  AZURE_TENANT_ID: getPublicEnv("NEXT_PUBLIC_AZURE_TENANT_ID") || "",
  AZURE_REDIRECT_PATH: getPublicEnv("NEXT_PUBLIC_AZURE_REDIRECT_PATH") || "/auth/redirect",
  AZURE_LOGOUT_PATH: getPublicEnv("NEXT_PUBLIC_AZURE_LOGOUT_PATH") || "/auth/signin",

  // Base URLs (for constructing full redirect URLs)
  BASE_URL: getPublicEnv("NEXT_PUBLIC_BASE_URL") || "http://localhost:3000",
} as const;
