'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { IQPanelView } from '@synteraiq/design-system';
import { Brain } from 'lucide-react';
import { EmptyWorkspaceState } from '@/src/features/workspace/ui/EmptyWorkspaceState';
import { useHasWorkspaces } from '@/src/features/workspace/hooks/useWorkspaces';
import { useAuth } from '@/src/providers/AuthContext';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import {
  getFilteredProductIQs,
  getUserPrimaryLanding
} from '@/src/config/product-permissions';
import { Banner, Layer } from '@/src/features/landing/ui';
import { bannerTagline, layers } from '@/src/content/landing';

// IQ Module tile component
function IQModuleTile({
  href,
  title,
  desc,
  bullets,
  icon: Icon,
  badge,
  disabled = false,
  size = 'default'
}: {
  href: string;
  title: string;
  desc: string;
  bullets: string[];
  icon: React.ComponentType<any>;
  badge?: string;
  disabled?: boolean;
  size?: 'default' | 'large';
}) {
  const isLarge = size === 'large';
  const content = (
    <div className={`border rounded-lg h-full transition-all ${
      isLarge ? 'px-4 py-3' : 'px-3 py-2'
    } ${disabled
      ? 'opacity-40 bg-muted/10 border-muted'
      : badge === 'Active'
        ? 'hover:shadow-sm hover:border-primary/40 hover:bg-primary/[0.02] border-border'
        : 'hover:shadow-sm hover:border-border hover:bg-muted/20 border-border'
      }`}>
      <div className={`flex items-center ${isLarge ? 'gap-3' : 'gap-2'}`}>
        <Icon className={`${isLarge ? 'w-5 h-5' : 'w-4 h-4'} ${badge === 'Active' ? 'text-primary' : 'text-muted-foreground'}`} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className={`${isLarge ? 'text-sm' : 'text-xs'} font-medium text-foreground truncate`}>{title}</h3>
            {badge === 'Active' && (
              <div className={`${isLarge ? 'w-2 h-2' : 'w-1.5 h-1.5'} rounded-full bg-green-500 flex-shrink-0`} />
            )}
          </div>
          <p className={`${isLarge ? 'text-[11px]' : 'text-[10px]'} text-muted-foreground truncate`}>{desc}</p>
        </div>
      </div>
    </div>
  );

  if (disabled) {
    return <div className="cursor-not-allowed">{content}</div>;
  }

  return (
    <Link href={href} className="block">
      {content}
    </Link>
  );
}

// Main Landing Component
export function SynteraIQLanding({ userName = 'User' }: { userName?: string }) {
  const router = useRouter();
  const { hasWorkspaces, isLoading } = useHasWorkspaces();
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
    if (!hasRedirected && accountSlug && userPermissions.length > 0 && !isLoading) {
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
  }, [accountSlug, userPermissions, hasRedirected, router, isLoading]);

  // Get filtered ProductIQs based on permissions
  const { products, platform } = useMemo(
    () => getFilteredProductIQs(userPermissions),
    [userPermissions]
  );


  return (
    <IQPanelView
      inputPlaceholder="Ask SynteraIQ anything or type a command."
    >
      {/* Show empty state if no workspaces */}
      {!isLoading && !hasWorkspaces ? (
        <EmptyWorkspaceState
          userName={userName}
          onCreateWorkspace={() => {
            const path = accountSlug ? `/${accountSlug}/account/workspace?action=create` : '/account/workspace?action=create';
            router.push(path);
          }}
        />
      ) : (
        <div className="container mx-auto px-4 py-1 space-y-2 max-w-7xl">

          {/* Hero Section - Compact */}
          <div className="text-center py-1">
            <div className="inline-flex items-center gap-1.5 mb-0.5">
              <div className="p-1 bg-gradient-to-br from-primary/20 to-primary/10 rounded-md">
                <Brain className="h-3.5 w-3.5 text-primary" />
              </div>
              <h2 className="text-base font-semibold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                SynteraIQ – Enterprise IQ Platform
              </h2>
            </div>
            <p className="text-[10px] text-muted-foreground">Every IQ is Role-based • Context-aware • Governed — secure and enterprise-ready</p>
          </div>

          {/* Layer 1 - Products (IQs) */}
          <div>
            <h4 className="text-[11px] font-medium text-muted-foreground mb-1.5">PRODUCTS</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {products.filter(p => ['CapExIQ — AI CapEx Approvals', 'FieldIQ — AI Field Engineer', 'KnowledgeIQ - AI Governed Knowledge'].includes(p.title) || p.title.includes('CapExIQ') || p.title.includes('FieldIQ')).map((product) => {
                // Special handling for FieldIQ based on account slug
                const fieldIQHref = product.id === 'field' && accountSlug === 'gmrgroup'
                  ? '/knowledge/ask-segs?context=field'
                  : product.href;

                return (
                  <IQModuleTile
                    key={product.id}
                    href={`${accountSlug}${product.id === 'field' ? fieldIQHref : product.href}`}
                    title={product.title}
                    desc={product.desc}
                    bullets={product.bullets}
                    icon={product.icon}
                    badge={product.badge}
                    disabled={product.disabled}
                    size="default"
                  />
                );
              })}
            </div>
          </div>

          {/* Empty space between layers */}
          <div className="h-6"></div>

          {/* Layer 2 - Core Platform */}
          <div className="mt-4">
            <h4 className="text-[11px] font-medium text-muted-foreground mb-1.5">CORE PLATFORM</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {platform.filter(p => p.layer === 'essentials').map((item) => (
                <IQModuleTile
                  key={item.id}
                  href={`${accountSlug}${item.href}`}
                  title={item.title}
                  desc={item.desc}
                  bullets={item.bullets}
                  icon={item.icon}
                  badge={item.badge}
                  disabled={item.disabled}
                  size="default"
                />
              ))}
            </div>
          </div>

          {/* Empty space between layers */}
          <div className="h-6"></div>

          {/* Layer 3 - Automation */}
          <div className="mt-4">
            <h4 className="text-[11px] font-medium text-muted-foreground mb-1.5">AUTOMATION</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {platform.filter(p => p.layer === 'productivity').map((item) => (
                <IQModuleTile
                  key={item.id}
                  href={`${accountSlug}${item.href}`}
                  title={item.title}
                  desc={item.desc}
                  bullets={item.bullets}
                  icon={item.icon}
                  badge={item.badge}
                  disabled={item.disabled}
                  size="default"
                />
              ))}
            </div>
          </div>

          {/* Empty space between layers */}
          <div className="h-6"></div>

          {/* Layer 4 - Integrations & Insights */}
          <div className="mt-4">
            <h4 className="text-[11px] font-medium text-muted-foreground mb-1.5">INTEGRATIONS & INSIGHTS</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {platform.filter(p => p.layer === 'integrations').map((item) => (
                <IQModuleTile
                  key={item.id}
                  href={`${accountSlug}${item.href}`}
                  title={item.title}
                  desc={item.desc}
                  bullets={item.bullets}
                  icon={item.icon}
                  badge={item.badge}
                  disabled={item.disabled}
                  size="default"
                />
              ))}
            </div>
          </div>

          {/* Show message if no access to any modules */}
          {products.length === 0 && platform.length === 0 && (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">
                You don't have access to any modules yet. Please contact your administrator.
              </p>
            </div>
          )}


        </div>
      )}
    </IQPanelView>
  );
}