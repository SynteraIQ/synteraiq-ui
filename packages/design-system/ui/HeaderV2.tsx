'use client';

import React from 'react';
import { ArrowLeft, ChevronLeft, Home, MoreVertical, ChevronRight } from 'lucide-react';
import { cn } from '../utils';
import { Breadcrumb, BreadcrumbItem } from './Breadcrumb';

export type NavigationStyle = 'back-button' | 'breadcrumb' | 'minimal' | 'combined';

interface HeaderV2Props {
  // Navigation
  navigationStyle?: NavigationStyle;
  onBack?: () => void;
  onHome?: () => void;
  breadcrumbs?: BreadcrumbItem[];
  onBreadcrumbNavigate?: (path: string) => void;

  // Content
  title?: string;
  subtitle?: string;
  description?: string;
  icon?: React.ReactNode;

  // Layout
  leftElements?: React.ReactNode;
  rightElements?: React.ReactNode;
  className?: string;
  compact?: boolean;
}

export const HeaderV2: React.FC<HeaderV2Props> = ({
  navigationStyle = 'back-button',
  onBack,
  onHome,
  breadcrumbs,
  onBreadcrumbNavigate,
  title,
  subtitle,
  description,
  icon,
  leftElements,
  rightElements,
  className,
  compact = false
}) => {
  const renderNavigation = () => {
    switch (navigationStyle) {
      case 'breadcrumb':
        return breadcrumbs && breadcrumbs.length > 0 ? (
          <Breadcrumb
            items={breadcrumbs}
            onNavigate={onBreadcrumbNavigate}
            className="mb-2"
          />
        ) : null;

      case 'minimal':
        return onBack ? (
          <button
            onClick={onBack}
            className="p-2 rounded-lg hover:bg-muted/50 transition-colors"
            aria-label="Go back"
          >
            <ChevronLeft className="h-4 w-4 text-muted-foreground" />
          </button>
        ) : null;

      case 'combined':
        return (
          <div className="flex items-center gap-2">
            {onBack && (
              <button
                onClick={onBack}
                className="p-1.5 rounded-lg hover:bg-muted/50 transition-colors"
                aria-label="Go back"
              >
                <ChevronLeft className="h-4 w-4 text-muted-foreground" />
              </button>
            )}
            {breadcrumbs && breadcrumbs.length > 0 && (
              <Breadcrumb
                items={breadcrumbs}
                onNavigate={onBreadcrumbNavigate}
                showHome={false}
              />
            )}
          </div>
        );

      case 'back-button':
      default:
        return onBack ? (
          <div className="flex items-center gap-2">
            <button
              onClick={onBack}
              className={cn(
                "group flex items-center gap-2 rounded-lg transition-all duration-200",
                "bg-muted/50 hover:bg-muted border border-border/50 hover:border-border",
                "shadow-sm hover:shadow",
                compact ? "px-2 py-1" : "px-3 py-1.5"
              )}
              aria-label="Go back"
            >
              <ArrowLeft className={cn(
                "text-muted-foreground group-hover:text-foreground transition-colors",
                compact ? "h-3 w-3" : "h-3.5 w-3.5"
              )} />
              <span className={cn(
                "font-medium text-muted-foreground group-hover:text-foreground transition-colors",
                compact ? "text-[11px]" : "text-xs"
              )}>
                Back
              </span>
            </button>

            {onHome && (
              <>
                <div className="h-5 w-px bg-border/50" />
                <button
                  onClick={onHome}
                  className={cn(
                    "p-1.5 rounded-lg hover:bg-muted/50 transition-colors",
                    "text-muted-foreground hover:text-foreground"
                  )}
                  aria-label="Go to home"
                  title="Home"
                >
                  <Home className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} />
                </button>
              </>
            )}
          </div>
        ) : null;
    }
  };

  const showBreadcrumbAbove = navigationStyle === 'breadcrumb' || navigationStyle === 'combined';
  const showInlineNav = !showBreadcrumbAbove;

  return (
    <div className={cn("mb-4", className)}>
      {/* Breadcrumb navigation (if above) */}
      {showBreadcrumbAbove && renderNavigation()}

      {/* Main header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {/* Left elements */}
          {leftElements && (
            <>
              <div className="flex items-center gap-2">
                {leftElements}
              </div>
              {(showInlineNav || icon || title) && (
                <div className="h-6 w-px bg-border/50" />
              )}
            </>
          )}

          {/* Inline navigation */}
          {showInlineNav && renderNavigation()}

          {/* Separator */}
          {showInlineNav && onBack && (icon || title) && (
            <div className="h-6 w-px bg-border/50" />
          )}

          {/* Icon */}
          {icon && (
            <div className={cn(
              "flex items-center justify-center rounded-lg",
              "bg-gradient-to-br from-primary/10 to-primary/20",
              compact ? "w-7 h-7" : "w-8 h-8"
            )}>
              {icon}
            </div>
          )}

          {/* Title and description */}
          {(title || subtitle || description) && (
            <div>
              <div className="flex items-baseline gap-2">
                {title && (
                  <h2 className={cn(
                    "font-semibold",
                    compact ? "text-base" : "text-lg"
                  )}>
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <span className="text-xs text-muted-foreground">
                    {subtitle}
                  </span>
                )}
              </div>
              {description && (
                <p className={cn(
                  "text-muted-foreground",
                  compact ? "text-[11px]" : "text-xs"
                )}>
                  {description}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Right elements */}
        {rightElements && (
          <div className="flex items-center gap-2">
            {rightElements}
          </div>
        )}
      </div>
    </div>
  );
};