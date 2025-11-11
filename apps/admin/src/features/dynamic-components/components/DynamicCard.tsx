'use client';

import React, { CSSProperties, useMemo } from 'react';
import * as LucideIcons from 'lucide-react';
import type { LucideIcon as LucideIconComponent } from 'lucide-react';
import { cn, PlaybookIcon } from '@synteraiq/design-system';

type CardVariant = 'metric' | 'insight';

type IconType = 'lucide' | 'playbook';

export interface DynamicCardIconProps {
    /** Icon type - defaults to lucide icons */
    type?: IconType;
    /** Icon name - lucide icon key or playbook icon name */
    name: string;
    /** Icon foreground color */
    color?: string;
    /** Icon background color */
    backgroundColor?: string;
}

export interface DynamicCardMetric {
    label: string;
    value: string | number;
    /** Optional color for the value text */
    valueColor?: string;
}

export interface DynamicCardProgress {
    /** Progress as a percentage (0-100) */
    percentage: number;
    /** Color for the progress indicator */
    color?: string;
    /** Optional label/value displayed alongside progress */
    label?: string;
    /** Optional track background override */
    trackColor?: string;
}

export interface DynamicCardProps {
    /** Card layout variant */
    variant?: CardVariant;
    /** Card title */
    title: string;
    /** Optional description/subtitle */
    description?: string;
    /** Icon configuration */
    icon?: DynamicCardIconProps;
    /** Metrics displayed for metric cards */
    metrics?: DynamicCardMetric[];
    /** Primary value displayed (e.g. percentage) */
    value?: string | number;
    /** Color for the primary value */
    valueColor?: string;
    /** Progress configuration for insight cards */
    progress?: DynamicCardProgress;
    /** Border color override */
    borderColor?: string;
    /** Custom className for container */
    className?: string;
    /** Hover styling toggle */
    hoverable?: boolean;
    /** Adds pointer cursor styling */
    interactive?: boolean;
}

const DEFAULT_ACCENT_COLOR = '#2563eb';

function renderIcon(icon?: DynamicCardIconProps) {
    if (!icon) {
        return null;
    }

    const { type = 'lucide', name, color = DEFAULT_ACCENT_COLOR, backgroundColor } = icon;

    const wrapperStyle: CSSProperties = {
        backgroundColor: backgroundColor ?? `${color}26`,
    };

    if (type === 'playbook') {
        return (
            <div className="p-1.5 rounded-md" style={wrapperStyle}>
                <span style={{ color }}>
                    <PlaybookIcon name={name as any} className="h-3.5 w-3.5" />
                </span>
            </div>
        );
    }

    const LucideIcon = (LucideIcons as unknown as Record<string, LucideIconComponent>)[name];

    if (!LucideIcon) {
        console.warn(`DynamicCard: Lucide icon "${name}" not found.`);
        return null;
    }

    return (
        <div className="p-1.5 rounded-md" style={wrapperStyle}>
            <LucideIcon className="h-3.5 w-3.5" color={color} />
        </div>
    );
}

function MetricContent({ metrics }: { metrics?: DynamicCardMetric[] }) {
    if (!metrics || metrics.length === 0) {
        return null;
    }

    return (
        <div className="space-y-1.5">
            {metrics.map((metric, index) => (
                <div key={`${metric.label}-${index}`} className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{metric.label}</span>
                    <span className="font-semibold" style={{ color: metric.valueColor }}>
                        {metric.value}
                    </span>
                </div>
            ))}
        </div>
    );
}

function InsightContent({
    description,
    progress,
    value,
    valueColor,
}: {
    description?: string;
    progress?: DynamicCardProgress;
    value?: string | number;
    valueColor?: string;
}) {
    if (!description && !progress && value == null) {
        return null;
    }

    const progressPercentage = progress ? Math.max(0, Math.min(100, progress.percentage)) : 0;
    const progressColor = progress?.color ?? valueColor ?? DEFAULT_ACCENT_COLOR;
    const progressLabel = progress?.label ?? (value != null ? String(value) : undefined);

    return (
        <div className="flex-1 min-w-0">
            {description && <p className="text-xs text-muted-foreground mb-2">{description}</p>}

            {progress ? (
                <div className="flex items-center gap-2">
                    <div
                        className="flex-1 h-1.5 rounded-full overflow-hidden"
                        style={{ backgroundColor: progress.trackColor ?? 'var(--iq-muted, rgba(148, 163, 184, 0.3))' }}
                    >
                        <div
                            className="h-full rounded-full"
                            style={{ width: `${progressPercentage}%`, backgroundColor: progressColor }}
                        />
                    </div>
                    {progressLabel && (
                        <span className="text-xs font-semibold" style={{ color: progressColor }}>
                            {progressLabel}
                        </span>
                    )}
                </div>
            ) : value != null ? (
                <p className="text-xs font-semibold" style={{ color: valueColor }}>
                    {value}
                </p>
            ) : null}
        </div>
    );
}

export function DynamicCard({
    variant = 'metric',
    title,
    description,
    icon,
    metrics,
    value,
    valueColor,
    progress,
    borderColor,
    className,
    hoverable = true,
    interactive = false,
}: DynamicCardProps) {
    const iconElement = useMemo(() => renderIcon(icon), [icon]);

    const containerStyle: CSSProperties | undefined = borderColor ? { borderColor } : undefined;
    const baseClasses = variant === 'metric'
        ? 'p-3 rounded-lg border bg-card'
        : 'p-3 rounded-lg border bg-card/50';

    const hoverClasses = hoverable
        ? variant === 'metric'
            ? 'hover:bg-card transition-colors'
            : 'hover:bg-card transition-colors'
        : '';

    const interactionClasses = interactive ? 'cursor-pointer' : '';

    return (
        <div
            className={cn(baseClasses, hoverClasses, interactionClasses, className)}
            style={containerStyle}
        >
            <div className={variant === 'metric' ? 'flex flex-col gap-3' : 'flex items-start gap-2.5'}>
                <div className={variant === 'metric' ? 'flex items-center gap-2.5' : 'flex items-start gap-2.5'}>
                    {iconElement}
                    <div className={cn('flex-1', variant === 'insight' ? 'min-w-0' : '')}>
                        <h3 className={cn(variant === 'insight' ? 'text-xs font-semibold text-foreground mb-1' : 'text-sm font-semibold text-foreground')}>
                            {title}
                        </h3>
                        {variant === 'metric' && description && (
                            <p className="text-xs text-muted-foreground">{description}</p>
                        )}
                    </div>
                    {variant === 'metric' && value != null && (
                        <span className="text-sm font-semibold" style={{ color: valueColor }}>
                            {value}
                        </span>
                    )}
                </div>

                {variant === 'metric' ? (
                    <MetricContent metrics={metrics} />
                ) : (
                    <InsightContent
                        description={description}
                        progress={progress}
                        value={value}
                        valueColor={valueColor}
                    />
                )}
            </div>
        </div>
    );
}

export default DynamicCard;


