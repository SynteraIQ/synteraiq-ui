'use client';

import React from 'react';
import { Alert, AlertDescription, Badge } from '@synteraiq/design-system';
import { Brain, Sparkles, Shield } from 'lucide-react';
import { cn } from '@synteraiq/design-system';

export interface BannerProps {
  title?: string;
  tagline?: string;
  showLogo?: boolean;
  variant?: 'default' | 'gradient' | 'minimal';
  className?: string;
}

export function Banner({
  title = 'SynteraIQ Platform',
  tagline = 'Every IQ is Role-based • Context-aware • Governed — secure and enterprise-ready',
  showLogo = true,
  variant = 'gradient',
  className
}: BannerProps) {
  if (variant === 'minimal') {
    return (
      <Alert className={cn(
        "border-primary/20 bg-primary/5",
        className
      )}>
        <Sparkles className="h-4 w-4 text-primary" />
        <AlertDescription className="text-xs font-medium text-foreground">
          {tagline}
        </AlertDescription>
      </Alert>
    );
  }

  if (variant === 'default') {
    return (
      <div className={cn(
        "rounded-lg border bg-card p-6 text-center space-y-3",
        className
      )}>
        {showLogo && (
          <div className="flex items-center justify-center gap-2 mb-2">
            <Brain className="h-6 w-6 text-primary" aria-hidden="true" />
            <h1 className="text-2xl font-bold">
              <span className="text-foreground">synter</span>
              <span className="text-primary">ai</span>
              <span className="text-foreground">q</span>
            </h1>
          </div>
        )}
        {title && !showLogo && (
          <h1 className="text-2xl font-bold text-foreground">{title}</h1>
        )}
        <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
          {tagline}
        </p>
        <div className="flex items-center justify-center gap-2 flex-wrap">
          <Badge variant="outline" className="text-xs">
            <Shield className="h-3 w-3 mr-1" />
            Enterprise Ready
          </Badge>
          <Badge variant="outline" className="text-xs">
            <Sparkles className="h-3 w-3 mr-1" />
            AI Powered
          </Badge>
        </div>
      </div>
    );
  }

  // Gradient variant (default)
  return (
    <div className={cn(
      "relative overflow-hidden rounded-lg p-6 text-center",
      "bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10",
      "border border-primary/20",
      className
    )}>
      {/* Background decoration */}
      <div className="absolute inset-0 bg-grid-white/5 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]" />

      <div className="relative space-y-3">
        {showLogo && (
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="relative">
              <Brain className="h-8 w-8 text-primary animate-pulse" />
              <Sparkles className="h-4 w-4 text-primary absolute -top-1 -right-1" />
            </div>
            <h1 className="text-3xl font-bold">
              <span className="text-foreground">synter</span>
              <span className="text-primary">ai</span>
              <span className="text-foreground">q</span>
            </h1>
          </div>
        )}

        {title && !showLogo && (
          <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">
            {title}
          </h1>
        )}

        <p className="text-sm text-muted-foreground max-w-3xl mx-auto font-medium">
          {tagline}
        </p>

        {/* Feature badges */}
        <div className="flex items-center justify-center gap-3 flex-wrap pt-2">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Shield className="h-3 w-3 text-green-600" />
            <span>Role-based</span>
          </div>
          <span className="text-muted-foreground/50">•</span>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Brain className="h-3 w-3 text-blue-600" />
            <span>Context-aware</span>
          </div>
          <span className="text-muted-foreground/50">•</span>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Shield className="h-3 w-3 text-purple-600" />
            <span>Governed</span>
          </div>
        </div>
      </div>
    </div>
  );
}