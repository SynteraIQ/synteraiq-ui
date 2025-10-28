/**
 * PlaybookRequiredError Component
 * 
 * Reusable error screen for playbook-specific entities
 * Shows when user tries to access without selecting a playbook
 */

'use client';

import { Shield } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button, IQPanelView, PlaybookSubNavWithDropdown, getPlaybookColors } from '@synteraiq/design-system';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import type { PlaybookSubNavTab } from '@synteraiq/design-system';

interface PlaybookRequiredErrorProps {
  entityName: string;
  tabs: PlaybookSubNavTab[];
  pathname: string;
  searchParams: URLSearchParams | null;
  prefix: string;
  customMessage?: string;
}

export const PlaybookRequiredError: React.FC<PlaybookRequiredErrorProps> = ({
  entityName,
  tabs,
  pathname,
  searchParams,
  prefix,
  customMessage
}) => {
  const { slug } = useRequiredSlug();
  const router = useRouter();
  const colors = getPlaybookColors('capex');

  const defaultMessage = `${entityName} are playbook-specific. Please select a playbook from the main navigation to view and configure ${entityName.toLowerCase()}.`;

  return (
    <IQPanelView>
      <PlaybookSubNavWithDropdown
        playbook={{
          name: 'AI CapEx Assistant',
          slug: 'capex',
          color: colors.hex
        }}
        tabs={tabs}
        baseHref={prefix + '/finance/capex'}
        currentPath={pathname}
        queryParams={searchParams || undefined}
        onNavigate={(path) => router.push(path)}
      />
      <div className="flex flex-col items-center justify-center h-[500px] space-y-4">
        <Shield className="h-16 w-16 text-muted-foreground/30" />
        <div className="text-center space-y-2">
          <h3 className="text-lg font-semibold">Playbook Required</h3>
          <p className="text-sm text-muted-foreground max-w-md">
            {customMessage || defaultMessage}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => router.push(`/${slug}/finance/capex`)}
        >
          Go to CapEx Home
        </Button>
      </div>
    </IQPanelView>
  );
};

