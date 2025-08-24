/**
 * Type helpers for working with generated OpenAPI types
 */

import type { paths, components } from './api.generated';

// Extract response type helper
export type ApiResponse<
  Path extends keyof paths,
  Method extends keyof paths[Path],
> = paths[Path][Method] extends {
  responses: {
    200: {
      content: {
        'application/json': infer Response
      }
    }
  }
} ? Response : never;

// Extract request body type helper
export type ApiRequestBody<
  Path extends keyof paths,
  Method extends keyof paths[Path],
> = paths[Path][Method] extends {
  requestBody: {
    content: {
      'application/json': infer Body
    }
  }
} ? Body : never;

// Extract query parameters type helper
export type ApiQueryParams<
  Path extends keyof paths,
  Method extends keyof paths[Path],
> = paths[Path][Method] extends {
  parameters: {
    query?: infer Query
  }
} ? Query : never;

// Common schema types
export type Schema<T extends keyof components['schemas']> = components['schemas'][T];

// Example usage:
// type LoginResponse = ApiResponse<'/api/v1/auth/login', 'post'>;
// type LoginRequest = ApiRequestBody<'/api/v1/auth/login', 'post'>;
// type User = Schema<'User'>;
