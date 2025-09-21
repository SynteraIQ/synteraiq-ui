'use client';

import React, { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { Banner } from './Banner';
import { GoogleHero } from './GoogleHero';
import { Layer } from './Layer';
import { getFeatureFlags, type LandingPageMode } from '@/src/config/feature-flags';
import { getProductionLandingContent } from '@/src/content/landing-production';
import { getDemoLandingContent } from '@/src/content/landing-demo';
import { cn } from '@synteraiq/design-system';

export interface LandingPageProps {
  className?: string;
}

export function LandingPage({ className }: LandingPageProps) {
  const searchParams = useSearchParams();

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
  return (
    <div className={cn("min-h-screen bg-background", className)}>
      {/* Main Container */}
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
              items={layer.items}
              priority={layer.priority}
              gridCols={layer.items.length <= 3 ? 3 : 4}
            />
          ))}
        </div>
      </div>
    </div>
  );
}