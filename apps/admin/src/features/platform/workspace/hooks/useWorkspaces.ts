import { useQuery } from '@tanstack/react-query';

type WorkspaceRow = { id: string; name: string; slug: string };

/**
 * Handover build: no workspace management UI — forms still expect a list shape.
 */
export function useWorkspaces() {
  return useQuery({
    queryKey: ['workspaces', 'handover-disabled'],
    queryFn: async (): Promise<{ items: WorkspaceRow[] }> => ({ items: [] }),
    staleTime: Infinity,
  });
}
