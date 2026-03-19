/**
 * Browser-safe structured logging for the admin app.
 * - Never log tokens, cookies, or full JWTs.
 * - Verbose `debug`: set NEXT_PUBLIC_DEBUG_LOGS=1 (or true), or run NODE_ENV=development.
 */

import { getPublicEnv } from '@/src/features/platform/common/config/env';

type LogContext = Record<string, unknown>;

const SCOPE_PREFIX = 'SynteraIQ';

function isDebugEnabled(): boolean {
  const flag = getPublicEnv('NEXT_PUBLIC_DEBUG_LOGS');
  if (flag === '1' || flag === 'true') return true;
  if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'development') {
    return true;
  }
  return false;
}

function serialize(ctx?: LogContext): string {
  if (!ctx || Object.keys(ctx).length === 0) return '';
  try {
    return JSON.stringify(ctx);
  } catch {
    return '[ctx serialize error]';
  }
}

export interface ScopedLogger {
  debug: (event: string, ctx?: LogContext) => void;
  info: (event: string, ctx?: LogContext) => void;
  warn: (event: string, ctx?: LogContext) => void;
  error: (event: string, ctx?: LogContext) => void;
}

/**
 * Create a logger scoped to a feature (e.g. "notifications", "auth").
 */
export function createScopedLogger(scope: string): ScopedLogger {
  const tag = `${SCOPE_PREFIX}:${scope}`;
  const debugOn = isDebugEnabled();

  return {
    debug(event, ctx) {
      if (!debugOn) return;
      console.debug(`[${tag}]`, event, serialize(ctx));
    },
    info(event, ctx) {
      console.info(`[${tag}]`, event, serialize(ctx));
    },
    warn(event, ctx) {
      console.warn(`[${tag}]`, event, serialize(ctx));
    },
    error(event, ctx) {
      console.error(`[${tag}]`, event, serialize(ctx));
    },
  };
}

/** High-resolution duration in ms (browser). */
export function nowMs(): number {
  if (typeof performance !== 'undefined' && performance.now) {
    return performance.now();
  }
  return Date.now();
}
