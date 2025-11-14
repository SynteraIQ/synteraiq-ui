declare module 'chart.js' {
  export type ChartData<TType = string> = any;
  export type ChartOptions<TType = string> = any;
  export const Chart: any;
  export const ChartItem: any;
  export const ArcElement: any;
  export const BarElement: any;
  export const CategoryScale: any;
  export const Filler: any;
  export const Legend: any;
  export const LinearScale: any;
  export const LineElement: any;
  export const PointElement: any;
  export const RadialLinearScale: any;
  export const Tooltip: any;
  export default any;
}

declare module 'react-chartjs-2' {
  import type { ChartData, ChartOptions } from 'chart.js';

  export const Bar: any;
  export const Doughnut: any;
  export const Line: any;
  export const Pie: any;
  export const PolarArea: any;
  export const Radar: any;
  export interface ChartProps<TType = string> {
    data: ChartData<TType>;
    options?: ChartOptions<TType>;
  }
  export default any;
}

