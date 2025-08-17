# ⚠️ DEPRECATED - DO NOT USE

This `lib` directory is **DEPRECATED** and should not be used for new code.

## Migration Guide

### Instead of using deprecated imports from lib:
```typescript
// ❌ DON'T USE
import { getToken } from '../../../lib/api';
```

### Use the new patterns:
```typescript
// ✅ USE THIS
import { fetchClient } from '@/utils/api';

// For API calls
const response = await fetchClient('/your-endpoint');
```

## Why is this deprecated?

1. **Outdated patterns**: The lib directory contains old authentication and API patterns
2. **Better alternatives**: The `fetchClient` utility in `@/utils/api` handles auth automatically
3. **Consistency**: All new code should use the standardized `fetchClient` approach

## Files to migrate:

- [ ] lib/api.ts - Use `fetchClient` from `@/utils/api`
- [ ] Any other files still importing from this directory

---

**Note**: This directory will be removed in a future cleanup. Please migrate any dependencies ASAP.