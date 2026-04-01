import { useCallback } from "react";
import { fetchClient } from "@/src/features/platform/common/utils/api-client";
import type { SelectOption } from "@synteraiq/design-system";

interface UserRecord {
  id: string;
  full_name?: string;
  first_name?: string;
  last_name?: string;
  email: string;
}

interface UsersResponse {
  success?: boolean;
  data?:
    | UserRecord[]
    | { items?: UserRecord[] };
  items?: UserRecord[];
}

const DEFAULT_PAGE_SIZE = 20;

export interface UseSearchUsersOptions {
  pageSize?: number;
}

/**
 * Hook that returns a memoized async search function for users.
 * Designed to be used with AsyncSelect to provide server-side search.
 */
export const useSearchUsers = (
  { pageSize = DEFAULT_PAGE_SIZE }: UseSearchUsersOptions = {}
) => {
  const searchUsers = useCallback(
    async (searchTerm: string): Promise<SelectOption[]> => {
      const params = new URLSearchParams({
        page: "1",
        page_size: String(pageSize),
        sort_by: "created_at",
        sort_order: "desc",
      });

      if (searchTerm.trim()) {
        params.set("search", searchTerm.trim());
      }

      const response = await fetchClient(`/core/users?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch users");
      }

      const payload = (await response.json()) as UsersResponse;

      let items: UserRecord[] = [];
      if (Array.isArray(payload?.items)) {
        items = payload.items;
      } else if (Array.isArray(payload?.data)) {
        items = payload.data as UserRecord[];
      } else if (
        payload?.data &&
        typeof payload.data === "object" &&
        "items" in payload.data
      ) {
        items = payload.data.items ?? [];
      }

      return items.map((user) => {
        const name =
          user.full_name ||
          [user.first_name, user.last_name].filter(Boolean).join(" ") ||
          user.email;
        return {
          value: user.id,
          label: name,
          description: user.email,
        };
      });
    },
    [pageSize]
  );

  return { searchUsers };
};
