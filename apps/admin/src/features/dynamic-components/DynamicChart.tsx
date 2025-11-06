'use client';

import React, { useMemo } from 'react';
import {
    Chart as ChartJS,
    ArcElement,
    BarElement,
    CategoryScale,
    Filler,
    Legend,
    LinearScale,
    LineElement,
    PointElement,
    RadialLinearScale,
    Tooltip,
    ChartData,
    ChartOptions,
    ChartType,
} from 'chart.js';
import { Bar, Doughnut, Line, Pie, PolarArea, Radar } from 'react-chartjs-2';
import { cn } from '@synteraiq/design-system';

ChartJS.register(
    CategoryScale,
    LinearScale,
    RadialLinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Tooltip,
    Legend,
    Filler,
);

const chartComponentMap = {
    line: Line,
    bar: Bar,
    doughnut: Doughnut,
    pie: Pie,
    radar: Radar,
    polarArea: PolarArea,
} as const;

export type SupportedChartType = keyof typeof chartComponentMap;

export interface DynamicChartProps<TChartType extends ChartType = SupportedChartType> {
    /** Chart.js chart type */
    type: SupportedChartType;
    /** Chart.js data object */
    data: ChartData<TChartType>;
    /** Optional Chart.js options */
    options?: ChartOptions<TChartType>;
    /** Height in pixels */
    height?: number;
    /** Width in pixels */
    width?: number;
    /** Additional className for container */
    className?: string;
    /** Optional title rendered above chart */
    title?: string;
    /** Optional description rendered under title */
    description?: string;
}

const DEFAULT_OPTIONS: ChartOptions<SupportedChartType> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            display: true,
            position: 'top',
        },
        tooltip: {
            enabled: true,
        },
    },
};

export function DynamicChart<TChartType extends ChartType = SupportedChartType>({
    type,
    data,
    options,
    height = 280,
    width,
    className,
    title,
    description,
}: DynamicChartProps<TChartType>) {
    const ChartComponent = chartComponentMap[type];

    const mergedOptions = useMemo(() => {
        return {
            ...DEFAULT_OPTIONS,
            ...options,
            plugins: {
                ...DEFAULT_OPTIONS.plugins,
                ...(options?.plugins ?? {}),
            },
        } satisfies ChartOptions<SupportedChartType>;
    }, [options]);

    if (!ChartComponent) {
        return (
            <div className="p-4 border border-amber-200 bg-amber-50 rounded-md text-sm text-amber-800">
                Unsupported chart type: <code className="px-1">{type}</code>
            </div>
        );
    }

    return (
        <div className={cn('space-y-2', className)}>
            {(title || description) && (
                <div className="space-y-1">
                    {title && <h3 className="text-sm font-semibold text-foreground">{title}</h3>}
                    {description && <p className="text-xs text-muted-foreground">{description}</p>}
                </div>
            )}

            <div style={{ height, width: width ?? '100%' }}>
                <ChartComponent
                    data={data as ChartData<SupportedChartType>}
                    options={mergedOptions as ChartOptions<SupportedChartType>}
                />
            </div>
        </div>
    );
}

export default DynamicChart;


