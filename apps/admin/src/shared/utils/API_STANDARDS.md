# API Response Standards

**MANDATORY** for all new API hooks and backend integration.

---

## 📋 Table of Contents
- [Standard Response Format](#standard-response-format)
- [Required Parsers](#required-parsers)
- [Hook Examples](#hook-examples)
- [Migration Guide](#migration-guide)
- [Testing Guidelines](#testing-guidelines)

---

## 🎯 Standard Response Format

All backend APIs MUST follow this standardized format:

### List/Search Endpoints
```typescript
{
  success: true,
  data: [...],           // Direct array of items
  meta: {
    pagination: {
      page: number,
      page_size: number,
      total: number,
      total_pages: number,
      has_next: boolean,
      has_prev: boolean
    }
  },
  message?: string
}
```

### Single Item Endpoints
```typescript
{
  success: true,
  data: {...},           // Single object
  message?: string
}
```

### Error Responses
```typescript
{
  success: false,
  message: string,       // Human-readable error message
  detail?: {...}         // Optional error details
}
```

---

## 🛠️ Required Parsers

**Location:** `@/src/shared/utils/api-response-parser`

### For List Endpoints - `parseListResponse<T>()`

```typescript
import { parseListResponse, PaginatedListResponse } from '@/src/shared/utils/api-response-parser';

// Use in your hook
const result = await response.json();
return parseListResponse<YourType>(result, page, page_size);
```

**Returns:**
```typescript
{
  items: T[],
  total: number,
  page: number,
  page_size: number,
  total_pages: number
}
```

### For Single Item Endpoints - `parseItemResponse<T>()`

```typescript
import { parseItemResponse } from '@/src/shared/utils/api-response-parser';

// Use in your hook
const result = await response.json();
return parseItemResponse<YourType>(result);
```

**Returns:** `T` (the data object)

---

## 💡 Hook Examples

### ✅ CORRECT - List Hook

```typescript
import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import { parseListResponse, PaginatedListResponse } from '@/src/shared/utils/api-response-parser';
import type { YourType } from '../model/types';

interface FetchParams {
  playbookSlug: string;
  page?: number;
  page_size?: number;
  search?: string;
}

export const useFetchYourData = (params: FetchParams) => {
  const { playbookSlug, page = 1, page_size = 20, search } = params;

  return useQuery<PaginatedListResponse<YourType>>({
    queryKey: ['your-data', playbookSlug, page, page_size, search],
    queryFn: async () => {
      const searchParams = new URLSearchParams({
        page: page.toString(),
        page_size: page_size.toString(),
        ...(search && { search })
      });

      const response = await fetchClient(
        `/playbooks/${playbookSlug}/your-endpoint?${searchParams}`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch data');
      }

      const result = await response.json();

      // ✅ Use standardized parser
      return parseListResponse<YourType>(result, page, page_size);
    },
  });
};
```

### ✅ CORRECT - Mutation Hook

```typescript
import { useMutation } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import { parseItemResponse } from '@/src/shared/utils/api-response-parser';
import type { CreateResponse } from '../model/types';

export const useMutateCreateItem = () => {
  return useMutation<CreateResponse, Error, CreateParams>({
    mutationFn: async (params) => {
      const response = await fetchClient('/your-endpoint', {
        method: 'POST',
        body: JSON.stringify(params),
      });

      if (!response.ok) {
        throw new Error('Failed to create item');
      }

      const result = await response.json();

      // ✅ Use standardized parser
      return parseItemResponse<CreateResponse>(result);
    },
  });
};
```

### ❌ INCORRECT - Manual Parsing

```typescript
// ❌ DON'T DO THIS
const result = await response.json();
return {
  items: result.data || [],
  total: result.meta?.pagination?.total || 0,
  page: result.meta?.pagination?.page || 1,
  // ... manual parsing
};

// ❌ DON'T DO THIS
const result = await response.json();
if (!result.success) throw new Error(...);
return result.data;

// ✅ USE THIS INSTEAD
return parseListResponse<T>(result, page, page_size);
// or
return parseItemResponse<T>(result);
```

---

## 🔄 Migration Guide

### Step 1: Update Imports
```typescript
// Remove old imports
- import { PaginatedResponse } from '@/src/shared/utils/pagination-utils';

// Add new imports
+ import { parseListResponse, PaginatedListResponse } from '@/src/shared/utils/api-response-parser';
```

### Step 2: Update Return Type
```typescript
// Change hook return type
- return useQuery<CustomResponseType>({
+ return useQuery<PaginatedListResponse<YourType>>({
```

### Step 3: Replace Manual Parsing
```typescript
// Remove manual parsing logic
- const result = await response.json();
- return {
-   items: result.data || [],
-   total: result.meta?.pagination?.total || 0,
-   // ...
- };

// Use standardized parser
+ const result = await response.json();
+ return parseListResponse<YourType>(result, page, page_size);
```

### Step 4: Update Component Usage
```typescript
// Components automatically work with new format
const { data, isLoading } = useFetchYourData({ playbookSlug });

// Access data the same way
const items = data?.items || [];
const total = data?.total || 0;
```

---

## 🧪 Testing Guidelines

### 1. Validate Success Response
```typescript
const mockResponse = {
  success: true,
  data: [{ id: '1', name: 'Test' }],
  meta: {
    pagination: {
      page: 1,
      page_size: 20,
      total: 1,
      total_pages: 1,
      has_next: false,
      has_prev: false
    }
  }
};

const result = parseListResponse(mockResponse, 1, 20);
expect(result.items).toHaveLength(1);
expect(result.total).toBe(1);
```

### 2. Validate Error Response
```typescript
const errorResponse = {
  success: false,
  message: 'Not found'
};

expect(() => parseListResponse(errorResponse, 1, 20))
  .toThrow('Not found');
```

### 3. Validate Type Safety
```typescript
// TypeScript should enforce correct types
const result: PaginatedListResponse<YourType> =
  parseListResponse<YourType>(response, 1, 20);

// ✅ Type-safe access
result.items.forEach(item => {
  console.log(item.yourField); // TypeScript knows the type
});
```

---

## 🚫 What NOT to Do

### ❌ No Backward Compatibility
```typescript
// DON'T support multiple formats
if (result.items) return result.items;
if (result.data?.items) return result.data.items;
if (result.projects) return result.projects;
```

**Why?** Maintaining multiple formats creates technical debt and makes code unmaintainable.

### ❌ No Custom Response Interfaces
```typescript
// DON'T create custom interfaces
interface CustomPaginatedResponse {
  items: T[];
  total: number;
  has_next: boolean;
  // ...
}
```

**Why?** Use the standardized `PaginatedListResponse<T>` for consistency.

### ❌ No Direct result.data Usage
```typescript
// DON'T access result.data directly
return result.data as YourType[];
```

**Why?** Bypasses validation and error handling.

---

## ✅ Benefits of Standardization

1. **Single Source of Truth** - All parsing logic in one place
2. **Type Safety** - Generic types ensure compile-time safety
3. **Consistent Errors** - Standardized error handling across all endpoints
4. **Easy Maintenance** - Update once, applies everywhere
5. **Code Reduction** - 18+ lines → 2 lines per hook
6. **No Backward Compatibility** - Clean, maintainable code

---

## 🔒 ESLint Enforcement

The API standards are enforced through ESLint rules to prevent violations during development.

### Automatic Detection

ESLint will automatically flag violations in:
- **API Hook Files:** `**/api/useFetch*.ts` and `**/api/useMutate*.ts`

### Rules Enforced

#### 1. Deprecated Import Detection
```typescript
// ❌ ESLint Error
import { PaginatedResponse } from '@/src/shared/utils/pagination-utils';

// ✅ Correct
import { PaginatedListResponse } from '@/src/shared/utils/api-response-parser';
```

**Error Message:**
```
❌ API STANDARDS VIOLATION: Do not use deprecated PaginatedResponse.

✅ Use PaginatedListResponse<T> from api-response-parser instead:
   import { PaginatedListResponse } from '@/src/shared/utils/api-response-parser';

📖 Read: apps/admin/src/shared/utils/API_STANDARDS.md
```

#### 2. Manual Parsing Detection
```typescript
// ❌ ESLint Error - Manual items extraction
return {
  items: result.data || [],
  total: result.meta?.pagination?.total || 0
};

// ✅ Correct - Use parser
return parseListResponse<T>(result, page, page_size);
```

**Error Message:**
```
❌ API STANDARDS VIOLATION: Do not manually parse API responses.

✅ Use parseListResponse<T>() instead:
   return parseListResponse<YourType>(result, page, page_size);

📖 Read: apps/admin/src/shared/utils/API_STANDARDS.md
```

### TypeScript Errors for Removed Types

The deprecated `PaginatedResponse` type has been **completely removed** from the codebase. Any code that attempts to import or use it will result in a TypeScript compilation error:

```typescript
// ❌ TypeScript Error: Cannot find name 'PaginatedResponse'
import { PaginatedResponse } from '@/src/shared/utils/pagination-utils';

// ✅ Use the standardized type instead
import { PaginatedListResponse } from '@/src/shared/utils/api-response-parser';
```

This ensures all new code uses the standardized API response format.

### Running ESLint

```bash
# Check for violations
npm run lint

# Auto-fix where possible
npm run lint:fix
```

### Bypassing Rules (Emergency Only)

If you absolutely must bypass the rule (should be extremely rare):

```typescript
// eslint-disable-next-line no-restricted-imports
import { PaginatedResponse } from '@/src/shared/utils/pagination-utils';
```

**⚠️ Warning:** Bypassing these rules requires code review justification.

---

## 📞 Questions?

If you have questions about these standards or need help migrating existing code:

1. Check existing standardized hooks:
   - `useFetchProjects`
   - `useFetchCapexProposals`
   - `useFetchAOPUploadHistory`
   - `useFetchDepartments`

2. Review the parser implementation:
   - `/apps/admin/src/shared/utils/api-response-parser.ts`

3. Contact the team for guidance

---

**Last Updated:** 2025-11-01
**Status:** MANDATORY for all new development
