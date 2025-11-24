/**
 * Props Validation Utility
 * 
 * Validates component props against JSON Schema definitions.
 */

import Ajv, { ValidateFunction } from 'ajv';

// Create Ajv instance (reused across validations)
const ajv = new Ajv({
  allErrors: true,
  verbose: true,
});

/**
 * Validation result
 */
export interface ValidationResult {
  valid: boolean;
  errors?: string[];
}

/**
 * Cache for compiled validation functions
 */
const validatorCache = new Map<string, ValidateFunction>();

/**
 * Validate props against a JSON Schema
 * 
 * @param props - Component props to validate
 * @param schema - JSON Schema definition
 * @param cacheKey - Optional cache key for performance
 * @returns Validation result with errors if invalid
 */
export function validateProps(
  props: any,
  schema: any,
  cacheKey?: string
): ValidationResult {
  try {
    // Get or compile validator
    let validator: ValidateFunction;
    
    if (cacheKey && validatorCache.has(cacheKey)) {
      validator = validatorCache.get(cacheKey)!;
    } else {
      validator = ajv.compile(schema);
      if (cacheKey) {
        validatorCache.set(cacheKey, validator);
      }
    }

    // Validate props
    const valid = validator(props);

    if (!valid && validator.errors) {
      const errors = validator.errors.map((error) => {
        const details = error as {
          instancePath?: string;
          dataPath?: string;
          schemaPath?: string;
          message?: string;
        };
        const path =
          (details.instancePath && details.instancePath.length > 0
            ? details.instancePath
            : undefined) ??
          (details.dataPath && details.dataPath.length > 0
            ? details.dataPath
            : undefined) ??
          details.schemaPath ??
          'root';
        return `${path}: ${details.message ?? 'Validation error'}`;
      });
      
      return { valid: false, errors };
    }

    return { valid: true };
  } catch (error) {
    return {
      valid: false,
      errors: [`Schema validation error: ${error instanceof Error ? error.message : 'Unknown error'}`]
    };
  }
}

/**
 * Clear validation cache
 * Useful when schemas are updated
 */
export function clearValidationCache() {
  validatorCache.clear();
}

