import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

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
}

const CustomLabel: React.FC<{ centerText?: { value: string | number; label: string } }> = ({ centerText }) => {
  if (!centerText) return null;
  
  return (
    <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle">
      <tspan x="50%" dy="-0.1em" className="text-2xl font-bold fill-gray-900">
        {centerText.value}
      </tspan>
      <tspan x="50%" dy="1.5em" className="text-xs fill-gray-600">
        {centerText.label}
      </tspan>
    </text>
  );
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
  className = ''
}) => {
  const renderCustomizedLabel = () => <CustomLabel centerText={centerText} />;

  return (
    <div className={className}>
      <ResponsiveContainer width={width} height={height}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            paddingAngle={2}
            dataKey="value"
            label={false}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color || colors[index % colors.length]} />
            ))}
            {centerText && renderCustomizedLabel()}
          </Pie>
          <Tooltip 
            formatter={(value: number) => [value, 'Count']}
            contentStyle={{ 
              backgroundColor: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '6px',
              padding: '8px'
            }}
          />
          {showLegend && (
            <Legend 
              verticalAlign="middle" 
              align="right"
              layout="vertical"
              iconType="circle"
              formatter={(value, entry) => {
                const percentage = ((entry.payload.value / data.reduce((sum, item) => sum + item.value, 0)) * 100).toFixed(1);
                return (
                  <span className="text-sm">
                    <span className="font-semibold text-gray-900">{value}</span>
                    <span className="text-xs text-gray-600 block">{entry.payload.value} ({percentage}%)</span>
                  </span>
                );
              }}
              wrapperStyle={{
                paddingLeft: '20px',
              }}
            />
          )}
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};