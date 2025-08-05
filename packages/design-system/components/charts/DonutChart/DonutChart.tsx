import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, Sector } from 'recharts';

export interface DonutChartDataItem {
  name: string;
  value: number;
  color?: string;
}

export interface DonutChartProps {
  data: DonutChartDataItem[];
  width?: number | string;
  height?: number;
  innerRadius?: number | string;
  outerRadius?: number | string;
  showLegend?: boolean;
  centerText?: {
    value: string | number;
    label: string;
  };
  colors?: string[];
  className?: string;
  animationDuration?: number;
}

// Custom active shape renderer for hover effect
const renderActiveShape = (props: any) => {
  const {
    cx, cy, innerRadius, outerRadius, startAngle, endAngle,
    fill
  } = props;

  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 6}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        style={{ filter: 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1))' }}
      />
      <Sector
        cx={cx}
        cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={outerRadius + 8}
        outerRadius={outerRadius + 10}
        fill={fill}
        opacity={0.3}
      />
    </g>
  );
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    const total = data.payload.total || 0;
    const percentage = total > 0 ? ((data.value / total) * 100).toFixed(1) : '0';
    
    return (
      <div className="bg-white px-4 py-3 shadow-lg rounded-lg border border-gray-100">
        <p className="text-sm font-semibold text-gray-900">{data.name}</p>
        <p className="text-sm text-gray-600 mt-1">
          Count: <span className="font-medium text-gray-900">{data.value}</span>
        </p>
        <p className="text-sm text-gray-600">
          Percentage: <span className="font-medium text-gray-900">{percentage}%</span>
        </p>
      </div>
    );
  }
  return null;
};

export const DonutChart: React.FC<DonutChartProps> = ({
  data,
  width = '100%',
  height = 300,
  innerRadius = '60%',
  outerRadius = '80%',
  showLegend = true,
  centerText,
  colors = ['#3B82F6', '#10B981', '#F59E0B', '#6B7280', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6'],
  className = '',
  animationDuration = 800
}) => {
  const [activeIndex, setActiveIndex] = useState<number | undefined>(undefined);
  
  // Calculate total for percentages
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const enrichedData = data.map(item => ({ ...item, total }));

  const onPieEnter = (_: any, index: number) => {
    setActiveIndex(index);
  };

  const onPieLeave = () => {
    setActiveIndex(undefined);
  };

  return (
    <div className={className}>
      <ResponsiveContainer width={width} height={height}>
        <PieChart>
          <defs>
            {colors.map((color, index) => (
              <linearGradient key={`gradient-${index}`} id={`gradient-${index}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={1} />
                <stop offset="100%" stopColor={color} stopOpacity={0.8} />
              </linearGradient>
            ))}
          </defs>
          {/* @ts-ignore - recharts types not fully compatible with React 19 */}
          <Pie
            data={enrichedData}
            cx="50%"
            cy="50%"
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            paddingAngle={3}
            dataKey="value"
            label={false}
            animationBegin={0}
            animationDuration={animationDuration}
            onMouseEnter={onPieEnter}
            onMouseLeave={onPieLeave}
            activeIndex={activeIndex}
            activeShape={renderActiveShape}
          >
            {enrichedData.map((_entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={`url(#gradient-${index})`}
                stroke="none"
              />
            ))}
          </Pie>
          
          {/* Center Text - positioned outside the Pie component */}
          {centerText && (
            <text 
              x="50%" 
              y="50%" 
              textAnchor="middle" 
              dominantBaseline="middle"
              className="select-none"
            >
              <tspan 
                x="50%" 
                dy="-0.2em" 
                fontSize="28" 
                fontWeight="bold" 
                fill="#111827"
                className="font-bold"
              >
                {centerText.value}
              </tspan>
              <tspan 
                x="50%" 
                dy="1.5em" 
                fontSize="12" 
                fontWeight="500" 
                fill="#6B7280"
                className="font-medium"
              >
                {centerText.label}
              </tspan>
            </text>
          )}
          
          <Tooltip content={<CustomTooltip />} />
          {showLegend && (
            /* @ts-ignore - recharts types not fully compatible with React 19 */
            <Legend 
              verticalAlign="middle" 
              align="right"
              layout="vertical"
              iconType="circle"
              iconSize={12}
              formatter={(value: any, entry: any) => {
                const percentage = total > 0 ? ((entry.payload.value / total) * 100).toFixed(1) : '0';
                return (
                  <span className="text-sm leading-relaxed">
                    <span className="font-semibold text-gray-900">{value}</span>
                    <span className="text-xs text-gray-500 block mt-0.5">
                      {entry.payload.value} ({percentage}%)
                    </span>
                  </span>
                );
              }}
              wrapperStyle={{
                paddingLeft: '24px',
              }}
              itemStyle={{
                marginBottom: '12px',
              }}
            />
          )}
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};