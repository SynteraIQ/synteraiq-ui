'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { IQPanelView } from '@synteraiq/design-system';
import { EmptyWorkspaceState } from '@/src/features/workspace/ui/EmptyWorkspaceState';
import { useHasWorkspaces } from '@/src/features/workspace/hooks/useWorkspaces';
import { useAuth } from '@/src/providers/AuthContext';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { getUserPrimaryLanding } from '@/src/config/product-permissions';
import { Banner, Layer, GoogleHero } from '@/src/features/landing/ui';
import { getFeatureFlags, type LandingPageMode } from '@/src/config/feature-flags';
import { getProductionLandingContent } from '@/src/content/landing-production';
import { getDemoLandingContent } from '@/src/content/landing-demo';
import type { LandingItem } from '@/src/content/landing-types';

export function SynteraIQLandingNew({ userName = 'User' }: { userName?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { hasWorkspaces, isLoading } = useHasWorkspaces();
  const { user } = useAuth();
  const { userPermissions } = usePermissions();
  const [accountSlug, setAccountSlug] = useState<string>('');
  const [hasRedirected, setHasRedirected] = useState(false);

  // Determine landing page mode
  const landingMode = useMemo<LandingPageMode>(() => {
    // Check URL parameter first (for demo purposes)
    const urlMode = searchParams.get('mode') as LandingPageMode;
    if (urlMode === 'demo' || urlMode === 'production') {
      return urlMode;
    }

    // Fall back to feature flags
    const flags = getFeatureFlags();
    return flags.landingPageMode;
  }, [searchParams]);

  // Get content based on mode
  const landingContent = useMemo(() => {
    if (landingMode === 'demo') {
      return getDemoLandingContent();
    }
    return getProductionLandingContent();
  }, [landingMode]);

  // Get account slug from localStorage
  useEffect(() => {
    if (user) {
      setAccountSlug(user.account_slug || '');
    }
  }, [user]);

  // Check for automatic redirect based on permissions
  useEffect(() => {
    if (!hasRedirected && accountSlug && userPermissions.length > 0 && !isLoading) {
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
  }, [hasRedirected, accountSlug, userPermissions, isLoading, router]);

  // Add account slug to items with hrefs
  const processLayerItems = (items: LandingItem[]): LandingItem[] => {
    return items.map(item => ({
      ...item,
      href: item.href && accountSlug ? `/${accountSlug}${item.href}` : item.href
    }));
  };

  // Show mode indicator in development
  const showModeIndicator = process.env.NODE_ENV === 'development';

  return (
    <IQPanelView
      inputPlaceholder="Ask about capabilities, how to use features, or get help..."
      quickActions={[]}
    >
      {!isLoading && !hasWorkspaces ? (
        <EmptyWorkspaceState
          userName={userName}
          onCreateWorkspace={() => {
            const path = accountSlug ? `/${accountSlug}/account/workspace?action=create` : '/account/workspace?action=create';
            router.push(path);
          }}
        />
      ) : (
        <main className="min-h-screen bg-background">
          {/* Mode Indicator (dev only) */}
          {showModeIndicator && (
            <div className="fixed top-4 right-4 z-50">
              <div className="flex gap-2 bg-background/90 backdrop-blur-sm border rounded-lg p-2 shadow-sm">
                <button
                  onClick={() => router.push(`/${accountSlug}?mode=production`)}
                  className={`px-3 py-1 text-xs rounded transition-colors ${
                    landingMode === 'production'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted hover:bg-muted/80'
                  }`}
                >
                  Production
                </button>
                <button
                  onClick={() => router.push(`/${accountSlug}?mode=demo`)}
                  className={`px-3 py-1 text-xs rounded transition-colors ${
                    landingMode === 'demo'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted hover:bg-muted/80'
                  }`}
                >
                  Demo
                </button>
              </div>
            </div>
          )}

          <div className="max-w-7xl mx-auto px-4 py-6 space-y-8">
            {/* Hero Section - Dynamic based on mode */}
            {landingMode === 'demo' && 'showGoogleHero' in landingContent && landingContent.showGoogleHero ? (
              <GoogleHero tagline={landingContent.bannerTagline} />
            ) : (
              <Banner tagline={landingContent.bannerTagline} variant="gradient" showLogo={true} />
            )}

            {/* Layers Section */}
            <div className="space-y-10" id="products">
              {landingContent.layers.map((layer) => (
                <Layer
                  key={layer.id}
                  title={layer.title}
                  description={layer.description}
                  items={processLayerItems(layer.items)}
                  priority={layer.priority}
                />
              ))}
            </div>

            {/* Show message if no access */}
            {userPermissions.length === 0 && !isLoading && (
              <div className="text-center py-8">
                <p className="text-sm text-muted-foreground">
                  You don't have access to any modules yet. Please contact your administrator.
                </p>
              </div>
            )}
          </div>
        </main>
      )}
    </IQPanelView>
  );
}