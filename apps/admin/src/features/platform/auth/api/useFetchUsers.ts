/**
 * Re-export useFetchUsers for consistency with other membership hooks
 * 
 * The actual implementation is in src/features/users/api/use-fetch-users.ts
 * We re-export it here so all membership-related hooks are in the same location.
 */

export { useFetchUsers } from '@/src/features/platform/users/api/use-fetch-users';

