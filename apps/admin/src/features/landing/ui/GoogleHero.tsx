'use client';

import React from 'react';
import { Brain, Shield, Sparkles, ChevronDown } from 'lucide-react';
import { cn } from '@synteraiq/design-system';

// Chip subcomponent with different tones
interface ChipProps {
  icon?: React.ReactNode;
  label: string;
  tone?: 'success' | 'info' | 'purple';
}

function Chip({ icon, label, tone = 'info' }: ChipProps) {
  const toneStyles = {
    success: 'bg-emerald-50 text-emerald-700 ring-emerald-200/50 dark:bg-emerald-950/30 dark:text-emerald-300 dark:ring-emerald-800/50',
    info: 'bg-sky-50 text-sky-700 ring-sky-200/50 dark:bg-sky-950/30 dark:text-sky-300 dark:ring-sky-800/50',
    purple: 'bg-violet-50 text-violet-700 ring-violet-200/50 dark:bg-violet-950/30 dark:text-violet-300 dark:ring-violet-800/50'
  };

  return (
    <span className={cn(
      "inline-flex items-center gap-1.5 px-3 py-1.5",
      "rounded-full text-xs font-medium",
      "ring-1 ring-inset",
      "transition-all duration-200 hover:scale-105",
      toneStyles[tone]
    )}>
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span>{label}</span>
    </span>
  );
}

// Dot separator component
function Dot() {
  return (
    <span className="inline-block w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600" aria-hidden="true" />
  );
}

// Main GoogleHero component
export interface GoogleHeroProps {
  tagline?: string;
  showCTA?: boolean;
  className?: string;
}

export function GoogleHero({
  tagline = "Every IQ is Role-based • Context-aware • Governed — secure and enterprise-ready",
  showCTA = true,
  className
}: GoogleHeroProps) {
  return (
    <div className={cn(
      "relative overflow-hidden",
      "py-14 sm:py-16 lg:py-20",
      className
    )}>
      {/* Main Card Container */}
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className={cn(
          "relative overflow-hidden",
          "rounded-2xl sm:rounded-3xl",
          "bg-gradient-to-br from-blue-50 via-white to-purple-50",
          "dark:from-blue-950/20 dark:via-gray-900 dark:to-purple-950/20",
          "shadow-xl ring-1 ring-gray-900/5 dark:ring-white/10",
          "px-8 py-12 sm:px-12 sm:py-16 lg:px-16 lg:py-20"
        )}>
          {/* Background decoration */}
          <div className="absolute inset-0">
            <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-gradient-to-br from-blue-400/10 to-purple-400/10 blur-3xl" />
            <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-gradient-to-tr from-emerald-400/10 to-sky-400/10 blur-3xl" />
          </div>

          {/* Content */}
          <div className="relative text-center space-y-8">
            {/* Logo and Brand */}
            <div className="flex flex-col items-center space-y-4">
              <div className="relative">
                {/* Logo tile */}
                <div className="relative inline-flex p-4 rounded-2xl bg-white/50 dark:bg-gray-800/50 shadow-lg ring-1 ring-gray-900/5 dark:ring-white/10">
                  <Brain className="h-12 w-12 sm:h-14 sm:w-14 text-blue-600 dark:text-blue-400" />
                  <Sparkles className="absolute -top-2 -right-2 h-5 w-5 text-yellow-500 animate-pulse" />
                </div>
              </div>

              {/* Brand name */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
                <span className="text-gray-900 dark:text-gray-100">synter</span>
                <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">ai</span>
                <span className="text-gray-900 dark:text-gray-100">q</span>
              </h1>
            </div>

            {/* Tagline */}
            <p className="text-[18px] sm:text-[20px] lg:text-[22px] text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
              {tagline}
            </p>

            {/* Chips Row */}
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              <Chip
                icon={<Shield className="h-3.5 w-3.5" />}
                label="Role-based"
                tone="success"
              />
              <Dot />
              <Chip
                icon={<Brain className="h-3.5 w-3.5" />}
                label="Context-aware"
                tone="info"
              />
              <Dot />
              <Chip
                icon={<Shield className="h-3.5 w-3.5" />}
                label="Governed"
                tone="purple"
              />
            </div>

            {/* CTA Button */}
            {showCTA && (
              <div className="pt-4">
                <a
                  href="#products"
                  className={cn(
                    "inline-flex items-center gap-2",
                    "px-6 py-3",
                    "rounded-full",
                    "bg-white dark:bg-gray-800",
                    "text-sm font-semibold text-gray-900 dark:text-gray-100",
                    "shadow-md ring-1 ring-gray-900/10 dark:ring-white/10",
                    "transition-all duration-200",
                    "hover:shadow-lg hover:scale-105 hover:bg-gray-50 dark:hover:bg-gray-750",
                    "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  )}
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <span>Explore our IQs</span>
                  <ChevronDown className="h-4 w-4 animate-bounce" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}