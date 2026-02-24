import { useCallback } from "react";
import { fetchClient } from "@/src/features/platform/common/utils/api-client";
import type { SelectOption } from "@synteraiq/design-system";

interface ProjectRecord {
  id: string;
  name: string;
  project_no?: string;
  total_budget_display?: string;
  total_available_display?: string;
  department_id?: string;
  department_name?: string;
}

interface ProjectResponse {
  success?: boolean;
  data?: ProjectRecord[] | {
    items?: ProjectRecord[];
  };
}

const DEFAULT_PAGE_SIZE = 20;

export interface UseSearchProjectsOptions {
  playbookSlug: string;
  workspaceSlug?: string;
  departmentId?: string;
  fiscalYear?: number;
  pageSize?: number;
  /** When true, only return projects with planned=0 for the fiscal year (unbudgeted proposal dropdown) */
  unbudgetedOnly?: boolean;
}

/**
 * Hook that returns a memoized async search function for AOP projects.
 * Supports server-side search, pagination, and optional department filtering.
 */
export const useSearchProjects = ({
  playbookSlug,
  workspaceSlug,
  departmentId,
  fiscalYear,
  pageSize = DEFAULT_PAGE_SIZE,
  unbudgetedOnly = false,
}: UseSearchProjectsOptions) => {
  const searchProjects = useCallback(
    async (searchTerm: string): Promise<SelectOption[]> => {
      if (!playbookSlug) {
        return [];
      }

      const params = new URLSearchParams({
        page: "1",
        page_size: String(pageSize),
        sort_by: "created_at",
        sort_order: "asc",
      });

      if (workspaceSlug) {
        params.set("workspace_slug", workspaceSlug);
      }
      if (departmentId) {
        params.set("department_id", departmentId);
      }
      if (fiscalYear) {
        params.set("fiscal_year", String(fiscalYear));
      }
      if (unbudgetedOnly) {
        params.set("unbudgeted_only", "true");
        params.set("default_to_current_fy", "true");
      }
      if (searchTerm.trim()) {
        params.set("search_term", searchTerm.trim());
      }

      const endpoint = `/playbooks/${playbookSlug}/aop/projects/search?${params.toString()}`;
      const response = await fetchClient(endpoint);

      if (!response.ok) {
        throw new Error("Failed to search AOP projects");
      }

      const payload = (await response.json()) as ProjectResponse;
      
      // Handle both response formats:
      // 1. { success: true, data: [...] } - direct array
      // 2. { data: { items: [...] } } - nested items
      let items: ProjectRecord[] = [];
      if (Array.isArray(payload?.data)) {
        items = payload.data;
      } else if (payload?.data && typeof payload.data === 'object' && 'items' in payload.data) {
        items = payload.data.items ?? [];
      }

      return items.map((project) => {
        // Format: Project No · First 15 chars of name... (Budget Available or "0" for unbudgeted)
        const projectNo = project.project_no ?? "N/A";
        const projectNamePreview = project.name ?
          (project.name.length > 15 ? `${project.name.substring(0, 15)}...` : project.name) :
          "N/A";
        const budgetAvailable = project.total_available_display ?? (unbudgetedOnly ? "₹0" : "");

        return {
          value: project.id,
          label: budgetAvailable
            ? `${projectNo} · ${projectNamePreview} (${budgetAvailable} available)`
            : `${projectNo} · ${projectNamePreview}`,
        };
      });
    },
    [departmentId, fiscalYear, pageSize, playbookSlug, unbudgetedOnly, workspaceSlug]
  );

  return { searchProjects };
};

