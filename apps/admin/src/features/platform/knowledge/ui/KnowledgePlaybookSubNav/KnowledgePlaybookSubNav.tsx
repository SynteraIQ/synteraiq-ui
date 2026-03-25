'use client';

import { PlaybookSubNav, getPlaybookColors } from '@synteraiq/design-system';
import { useRouter, usePathname, useParams } from 'next/navigation';
import { KNOWLEDGE_SIMPLE_SUBNAV_TABS } from '@/src/features/platform/playbooks/config/playbook-navigation-v2';

/** Shared KnowledgeIQ horizontal tabs (Insights, Library, Search, Upload, Ask). */
export function KnowledgePlaybookSubNav() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const slug = params?.slug as string;
  const workspaceSlug = (params as { workspaceSlug?: string })?.workspaceSlug;
  const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('knowledge');

  return (
    <PlaybookSubNav
      playbook={{
        name: 'AI Governed Knowledge',
        slug: 'knowledge',
        color: colors.hex,
      }}
      tabs={KNOWLEDGE_SIMPLE_SUBNAV_TABS}
      baseHref={prefix + '/knowledge'}
      currentPath={pathname}
      onNavigate={(path) => router.push(path)}
    />
  );
}
