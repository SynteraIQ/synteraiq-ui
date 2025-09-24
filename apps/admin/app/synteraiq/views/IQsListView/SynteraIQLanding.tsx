'use client';

import {
  getFilteredProductIQs,
  getUserPrimaryLanding
} from '@/src/config/product-permissions';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { useAuth } from '@/src/providers/AuthContext';
import { IQPanelView, TileGrid } from '@synteraiq/design-system';
import { Brain } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';


// Main Landing Component
export function SynteraIQLanding({ userName = 'User' }: { userName?: string }) {
  const router = useRouter();
  const { user } = useAuth();
  const { userPermissions } = usePermissions();
  const [accountSlug, setAccountSlug] = useState<string>('');
  const [hasRedirected, setHasRedirected] = useState(false);

  // Get account slug from localStorage
  useEffect(() => {
    if (user) {
      setAccountSlug(user.account_slug || '');
    }
  }, [user]);

  // Check for automatic redirect based on permissions
  useEffect(() => {
    if (!hasRedirected && accountSlug && userPermissions.length > 0) {
      // Only redirect if user has specific ProductIQ permissions but not platform admin
      const hasAdminAccess = userPermissions.includes('system.admin') ||
        userPermissions.includes('account.admin');

      if (!hasAdminAccess) {
        const primaryLanding = getUserPrimaryLanding(userPermissions);
        if (primaryLanding) {
          setHasRedirected(true);
          router.push(`${accountSlug}${primaryLanding}`);
        }
      }
    }
  }, [accountSlug, userPermissions, hasRedirected, router]);

  // Get filtered ProductIQs based on permissions
  const { products, platform } = useMemo(
    () => getFilteredProductIQs(userPermissions),
    [userPermissions]
  );

  // Handle tile navigation
  const handleTileClick = (href: string) => {
    router.push(href);
  };


  return (
    <IQPanelView
      inputPlaceholder={accountSlug?.toLowerCase() === 'gmrgroup'
        ? "Ask GMR anything or type a command."
        : `Ask ${accountSlug?.toUpperCase() || 'the platform'} anything or type a command.`}
    >

      <div className="container mx-auto px-4 py-1 space-y-2 max-w-7xl">

        {/* Hero Section - Compact */}
        <div className="text-center py-1">
          <div className="inline-flex items-center gap-1.5 mb-0.5">
            {accountSlug?.toLowerCase() === 'gmrgroup' ? (
              <>
                <img
                  src="/GMRLogo.png"
                  alt="GMR Logo"
                  className="h-6 w-auto"
                />
                <h2 className="text-base font-semibold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                  Enterprise AI Platform
                </h2>
              </>
            ) : (
              <>
                <div className="p-1 bg-gradient-to-br from-primary/20 to-primary/10 rounded-md">
                  <Brain className="h-3.5 w-3.5 text-primary" />
                </div>
                <h2 className="text-base font-semibold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                  {accountSlug?.toUpperCase() || 'PLATFORM'} – Enterprise AI Platform
                </h2>
              </>
            )}
          </div>
          <p className="text-[10px] text-muted-foreground">Every IQ is Role-based • Context-aware • Governed — secure and enterprise-ready</p>
          <p className="text-[9px] text-muted-foreground/70 mt-0.5">Powered by SynteraIQ</p>
        </div>

        {/* Layer 1 - Products (IQs) */}
        <TileGrid
          title="Products"
          items={products.filter(p => ['CapExIQ — AI CapEx Approvals', 'FieldIQ — AI Field Engineer', 'KnowledgeIQ - AI Governed Knowledge'].includes(p.title) || p.title.includes('CapExIQ') || p.title.includes('FieldIQ')).map((product) => {
            // Special handling for FieldIQ based on account slug
            const fieldIQHref = product.id === 'field' && accountSlug === 'gmrgroup'
              ? '/knowledge/ask-segs?context=field'
              : product.href;

            return {
              href: `${accountSlug}${product.id === 'field' ? fieldIQHref : product.href}`,
              title: product.title,
              desc: product.desc,
              bullets: product.bullets,
              icon: product.icon,
              badge: product.badge,
              disabled: product.disabled,
              size: 'default' as const
            };
          })}
          spacing="compact"
          onTileClick={handleTileClick}
        />

        {/* Empty space between layers */}
        <div className="h-6"></div>

        {/* Layer 2 - Core Platform */}
        <TileGrid
          title="Core Platform"
          items={platform.filter(p => p.layer === 'essentials').map((item) => ({
            href: `${accountSlug}${item.href}`,
            title: item.title,
            desc: item.desc,
            bullets: item.bullets,
            icon: item.icon,
            badge: item.badge,
            disabled: item.disabled,
            size: 'default' as const
          }))}
          onTileClick={handleTileClick}
        />

        {/* Empty space between layers */}
        <div className="h-6"></div>

        {/* Layer 3 - Automation */}
        <TileGrid
          title="Automation"
          items={platform.filter(p => p.layer === 'productivity').map((item) => ({
            href: `${accountSlug}${item.href}`,
            title: item.title,
            desc: item.desc,
            bullets: item.bullets,
            icon: item.icon,
            badge: item.badge,
            disabled: item.disabled,
            size: 'default' as const
          }))}
          onTileClick={handleTileClick}
        />

        {/* Empty space between layers */}
        <div className="h-6"></div>

        {/* Layer 4 - Integrations & Insights */}
        <TileGrid
          title="Integrations & Insights"
          items={platform.filter(p => p.layer === 'integrations').map((item) => ({
            href: `${accountSlug}${item.href}`,
            title: item.title,
            desc: item.desc,
            bullets: item.bullets,
            icon: item.icon,
            badge: item.badge,
            disabled: item.disabled,
            size: 'default' as const
          }))}
          onTileClick={handleTileClick}
        />

        {/* Show message if no access to any modules */}
        {products.length === 0 && platform.length === 0 && (
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">
              You don't have access to any modules yet. Please contact your administrator.
            </p>
          </div>
        )}


      </div>

    </IQPanelView>
  );
}