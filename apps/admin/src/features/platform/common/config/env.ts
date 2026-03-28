type RuntimeConfig = Record<string, string | undefined>;

function getRuntimeConfig(): RuntimeConfig | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as unknown as { __RUNTIME_CONFIG__?: RuntimeConfig }).__RUNTIME_CONFIG__;
}

export function getPublicEnv(key: string): string | undefined {
  // In the browser, use runtime-config.js (generated at container startup).
  const runtime = getRuntimeConfig();
  if (runtime && key in runtime) return runtime[key];

  // Server: fall back to process env (SSR / route handlers)
  if (typeof window === "undefined") return process.env[key];

  return undefined;
}

function isTrue(v: string | undefined): boolean {
  return v === "true";
}

export const env = {
  // IMPORTANT: these are getters so values are read *after* /runtime-config.js executes
  // (prevents early module-evaluation from freezing defaults like localhost:8000).
  get APP_NAME(): string {
    return getPublicEnv("NEXT_PUBLIC_APP_NAME") || "Beezops Admin";
  },
  get APP_TYPE(): string {
    return getPublicEnv("NEXT_PUBLIC_APP_TYPE") || "admin";
  },
  get API_URL(): string {
    return getPublicEnv("NEXT_PUBLIC_API_URL") || "http://localhost:8000/api/v1";
  },
  get AUTH_ENABLED(): boolean {
    return isTrue(getPublicEnv("NEXT_PUBLIC_AUTH_ENABLED"));
  },
  get APP_VERSION(): string {
    return getPublicEnv("NEXT_PUBLIC_APP_VERSION") || "1.0.0";
  },
  get ENABLE_AI_ASSISTANT(): boolean {
    return isTrue(getPublicEnv("NEXT_PUBLIC_ENABLE_AI_ASSISTANT"));
  },
  get ENABLE_ANALYTICS(): boolean {
    return isTrue(getPublicEnv("NEXT_PUBLIC_ENABLE_ANALYTICS"));
  },

  // Mock API Response for development
  get MOCK_API_RESPONSE(): boolean {
    return isTrue(getPublicEnv("NEXT_PUBLIC_MOCK_API_RESPONSE"));
  },

  // Advanced Agent Features
  get ENABLE_ADVANCED_AGENTS(): boolean {
    return isTrue(getPublicEnv("NEXT_PUBLIC_ENABLE_ADVANCED_AGENTS"));
  },
  get ENABLE_STREAMING_AUTOFILL(): boolean {
    return isTrue(getPublicEnv("NEXT_PUBLIC_ENABLE_STREAMING_AUTOFILL"));
  },
  get ENABLE_AGENT_MONITORING(): boolean {
    return isTrue(getPublicEnv("NEXT_PUBLIC_ENABLE_AGENT_MONITORING"));
  },
  get ENABLE_CUSTOM_WORKFLOWS(): boolean {
    return isTrue(getPublicEnv("NEXT_PUBLIC_ENABLE_CUSTOM_WORKFLOWS"));
  },

  // Auth
  get TEST_EMAIL(): string {
    return getPublicEnv("NEXT_PUBLIC_TEST_EMAIL") || "test@example.com";
  },
  get TEST_PASSWORD(): string {
    return getPublicEnv("NEXT_PUBLIC_TEST_PASSWORD") || "Test@123";
  },

  // Azure SSO Configuration
  get AZURE_CLIENT_ID(): string {
    return getPublicEnv("NEXT_PUBLIC_AZURE_CLIENT_ID") || "";
  },
  get AZURE_TENANT_ID(): string {
    return getPublicEnv("NEXT_PUBLIC_AZURE_TENANT_ID") || "";
  },
  get AZURE_REDIRECT_PATH(): string {
    return getPublicEnv("NEXT_PUBLIC_AZURE_REDIRECT_PATH") || "/auth/redirect";
  },
  get AZURE_LOGOUT_PATH(): string {
    return getPublicEnv("NEXT_PUBLIC_AZURE_LOGOUT_PATH") || "/auth/signin";
  },

  // Base URLs (for constructing full redirect URLs)
  get BASE_URL(): string {
    return getPublicEnv("NEXT_PUBLIC_BASE_URL") || "http://localhost:3000";
  },

  // User manual / Help (opens in new tab when set)
  get USER_MANUAL_URL(): string {
    return getPublicEnv("NEXT_PUBLIC_USER_MANUAL_URL") || "";
  },

  /**
   * In-app notification bell + polling (should align with engine NOTIFICATION_IN_APP_ENABLED).
   * Defaults to false when unset; set NEXT_PUBLIC_NOTIFICATION_IN_APP_ENABLED=true to enable.
   */
  get NOTIFICATION_IN_APP_ENABLED(): boolean {
    const v = getPublicEnv("NEXT_PUBLIC_NOTIFICATION_IN_APP_ENABLED");
    if (v === undefined) return false;
    return isTrue(v);
  },
};
