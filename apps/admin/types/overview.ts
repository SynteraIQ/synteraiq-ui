import { LucideIcon } from 'lucide-react';

export interface StatCard {
  title: string;
  value: string;
  change: {
    value: string;
    trend: 'up' | 'down';
    positive: boolean;
  };
  icon: LucideIcon;
  iconColor: string;
}

export interface AgentCard {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  gradient: string;
  borderColor: string;
  stats: {
    label: string;
    value: string;
  }[];
}