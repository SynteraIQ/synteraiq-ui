'use client';

import { Button, Card, Badge, IQPanelView } from '@synteraiq/design-system';
import {
  Shield,
  CreditCard,
  Settings,
  Zap,
  Building2,
  Users
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSlug } from '@/src/providers/SlugContext';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { tokens } from '@/src/ui/styles/tokens';

interface AccountIQLandingProps {
  accountSlug: string;
}

export const AccountIQLanding = ({ accountSlug }: AccountIQLandingProps) => {
  const router = useRouter();
  const slugContext = useSlug();
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

  // Helper to build paths with slug
  const buildPath = (path: string) => {
    if (slugContext) {
      return slugContext.getPath(path);
    }
    return path;
  };

  const accountModules = [
    {
      id: 'business-units',
      title: 'Business Units',
      description: 'Manage business units and configurations.',
      icon: <Building2 className="h-4 w-4" />,
      href: buildPath('/account/workspaces'),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true
    },
    {
      id: 'users',
      title: 'Users',
      description: 'Invite and manage users.',
      icon: <Users className="h-4 w-4" />,
      href: buildPath('/account/users'),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true
    },
    {
      id: 'roles',
      title: 'Roles & Permissions',
      description: 'Manage roles and access controls.',
      icon: <Shield className="h-4 w-4" />,
      href: buildPath('/account/roles'),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true
    }

    // {
    //   id: 'billing',
    //   title: 'Billing',
    //   description: 'Subscriptions, invoices, and usage tracking.',
    //   icon: <CreditCard className="h-4 w-4" />,
    //   href: buildPath('/account/billing'),
    //   status: 'Coming Soon',
    //   statusColor: 'bg-yellow-100 text-yellow-800',
    //   available: false
    // },
    // {
    //   id: 'integrations',
    //   title: 'Integrations',
    //   description: 'API keys, webhooks, and external connections.',
    //   icon: <Zap className="h-4 w-4" />,
    //   href: buildPath('/account/integrations'),
    //   status: 'Coming Soon',
    //   statusColor: 'bg-yellow-100 text-yellow-800',
    //   available: false
    // },
    // {
    //   id: 'settings',
    //   title: 'Settings',
    //   description: 'Account preferences, compliance, and data retention.',
    //   icon: <Settings className="h-4 w-4" />,
    //   href: buildPath('/account/settings'),
    //   status: 'Coming Soon',
    //   statusColor: 'bg-yellow-100 text-yellow-800',
    //   available: false
    // }
  ];

  const handleModuleClick = (module: typeof accountModules[0]) => {
    if (module.available) {
      router.push(module.href);
    }
  };


  return (
    <IQPanelView inputPlaceholder="Ask about account management, users, permissions, or settings...">
      {/* Header with Navigation - No workspace context needed for account pages */}
      <HeaderWithContext
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
        showWorkspaceContext={false}
        compact
      />

      {/* No filler content to avoid vertical overflow in docked layout */}
    </IQPanelView>
  );
};