import { useCallback } from "react";
import { fetchClient } from "@/src/features/platform/common/utils/api-client";
import type { SelectOption } from "@synteraiq/design-system";

interface DepartmentRecord {
  id: string;
  name?: string;
  department_name?: string;
  code?: string;
}

interface DepartmentResponse {
  success?: boolean;
  data?: DepartmentRecord[] | {
    items?: DepartmentRecord[];
  };
}

/** Large default: department lists are small; avoids truncating dropdowns (e.g. proposal form). API caps page_size. */
const DEFAULT_PAGE_SIZE = 500;

export interface UseSearchDepartmentsOptions {
  pageSize?: number;
}

/**
 * Hook that returns a memoized async search function for departments.
 * Designed to be used with AsyncSelect to provide server-side search.
 */
export const useSearchDepartments = (
  { pageSize = DEFAULT_PAGE_SIZE }: UseSearchDepartmentsOptions = {}
) => {
  const searchDepartments = useCallback(
    async (searchTerm: string): Promise<SelectOption[]> => {
      const params = new URLSearchParams({
        page: "1",
        page_size: String(pageSize),
      });

      if (searchTerm.trim()) {
        params.set("search", searchTerm.trim());
      }

      const response = await fetchClient(`/core/departments?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch departments");
      }

      const payload = (await response.json()) as DepartmentResponse;
      
      // Handle both response formats:
      // 1. { success: true, data: [...] } - direct array
      // 2. { data: { items: [...] } } - nested items
      let items: DepartmentRecord[] = [];
      if (Array.isArray(payload?.data)) {
        items = payload.data;
      } else if (payload?.data && typeof payload.data === 'object' && 'items' in payload.data) {
        items = payload.data.items ?? [];
      }

      return items.map((department) => {
        const name = department.name ?? department.department_name ?? "Unnamed Department";
        const code = department.code ? `${department.code} · ` : "";

        return {
          value: department.id,
          label: `${code}${name}`,
        };
      });
    },
    [pageSize]
  );

  return { searchDepartments };
};

