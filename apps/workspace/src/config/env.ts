type RuntimeConfig = Record<string, string | undefined>;

function getRuntimeConfig(): RuntimeConfig | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as unknown as { __RUNTIME_CONFIG__?: RuntimeConfig }).__RUNTIME_CONFIG__;
}

export function getPublicEnv(key: string): string | undefined {
  const runtime = getRuntimeConfig();
  if (runtime && key in runtime) return runtime[key];
  if (typeof window === "undefined") return process.env[key];
  return undefined;
}

export const env = {
  API_URL: getPublicEnv("NEXT_PUBLIC_API_URL") || "http://localhost:8000",
} as const;


