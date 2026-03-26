import { useParams } from 'next/navigation';
import { usePlaybookRoute } from '@/src/features/platform/playbooks/providers/PlaybookRouteContext';

/**
 * Route playbook slug for cache keys and API paths.
 * usePlaybookRoute() can be null before the playbook query resolves; URL always has playbookSlug.
 */
export function useEffectivePlaybookSlug(): string {
  const { playbookSlug } = usePlaybookRoute();
  const params = useParams();
  return (playbookSlug ?? (params?.playbookSlug as string) ?? 'capex') as string;
}
