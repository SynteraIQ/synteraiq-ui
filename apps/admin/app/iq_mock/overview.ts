import {
  Wallet,
  FileText,
  Percent,
  Clock,
  BarChart3,
  FileSignature,
  CheckCheck,
  Shield,
  Handshake,
  Calculator,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  DollarSign,
  Users,
  Target,
  Activity,
  Briefcase
} from "lucide-react";
import { AgentCardProps } from "./AgentCard";
import { OverviewStatsCardProps } from "./OverviewStatsCard";


// Types for API responses
export interface StatsResponse {
  data: OverviewStatsCardProps[];
  lastUpdated: string;
  status: 'success' | 'error';
  message?: string;
}

export interface AgentsResponse {
  data: AgentCardProps[];
  lastUpdated: string;
  status: 'success' | 'error';
  message?: string;
}

// Mock delay to simulate network latency
const mockDelay = (ms: number = 1000) => 
  new Promise(resolve => setTimeout(resolve, ms));

// Error simulation for testing (set to true to test error states)
const SIMULATE_ERROR = false;
const ERROR_RATE = 0.1; // 10% error rate when SIMULATE_ERROR is true

// Helper to randomly trigger errors in development
const shouldSimulateError = () => 
  SIMULATE_ERROR && Math.random() < ERROR_RATE;

/**
 * Fetches overview statistics data
 * In production, this would call an actual API endpoint
 */
export async function fetchOverviewStats(): Promise<StatsResponse> {
  try {
    // Simulate network delay
    await mockDelay(800);
    
    // Simulate random errors in development
    if (shouldSimulateError()) {
      throw new Error('Failed to fetch statistics');
    }

    const statsData: OverviewStatsCardProps[] = [
      {
        title: "Total Budget",
        value: "$12.5M",
        change: {
          value: "15% from last year",
          trend: "up",
          positive: true
        },
        icon: Wallet,
        iconGradient: "bg-gradient-to-br from-blue-500 to-blue-600"
      },
      {
        title: "Active Proposals",
        value: "24",
        change: {
          value: "3 new this week",
          trend: "up",
          positive: true
        },
        icon: FileText,
        iconGradient: "bg-gradient-to-br from-green-500 to-green-600"
      },
      {
        title: "Approval Rate",
        value: "78%",
        change: {
          value: "5% improvement",
          trend: "up",
          positive: true
        },
        icon: Percent,
        iconGradient: "bg-gradient-to-br from-purple-500 to-purple-600"
      },
      {
        title: "Avg. Processing",
        value: "4.2 days",
        change: {
          value: "20% faster",
          trend: "up",
          positive: true
        },
        icon: Clock,
        iconGradient: "bg-gradient-to-br from-orange-500 to-orange-600"
      }
    ];

    return {
      data: statsData,
      lastUpdated: new Date().toISOString(),
      status: 'success'
    };
  } catch (error) {
    console.error('Error fetching overview stats:', error);
    return {
      data: [],
      lastUpdated: new Date().toISOString(),
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

/**
 * Fetches AI agents data
 * In production, this would call an actual API endpoint
 */
export async function fetchAgents(): Promise<AgentsResponse> {
  try {
    // Simulate network delay
    await mockDelay(1200);
    
    // Simulate random errors in development
    if (shouldSimulateError()) {
      throw new Error('Failed to fetch agents');
    }

    const agentsData: AgentCardProps[] = [
      {
        id: "analytics",
        name: "Analytics Agent",
        description: "Deep dive into financial data with predictive modeling and real-time insights",
        icon: BarChart3,
        gradient: "bg-gradient-to-br from-orange-500 to-orange-600",
        borderColor: "border-orange-500",
        stats: [
          { label: "Reports", value: "142" },
          { label: "Accuracy", value: "98%" }
        ]
      },
      {
        id: "proposal",
        name: "CapEx Proposal Advisor",
        description: "Create capital expenditure proposals with AI document extraction and smart autofill",
        icon: FileSignature,
        gradient: "bg-gradient-to-br from-blue-500 to-blue-600",
        borderColor: "border-blue-500",
        stats: [
          { label: "Created", value: "89" },
          { label: "Avg. Time", value: "3.5h" }
        ]
      },
      {
        id: "approval",
        name: "Approval Agent",
        description: "Streamline approval workflows and accelerate decision-making",
        icon: CheckCheck,
        gradient: "bg-gradient-to-br from-green-500 to-green-600",
        borderColor: "border-green-500",
        stats: [
          { label: "Processed", value: "156" },
          { label: "Avg. Time", value: "2.1d" }
        ]
      },
      {
        id: "compliance",
        name: "Compliance Agent",
        description: "Ensure regulatory compliance and policy adherence automatically",
        icon: Shield,
        gradient: "bg-gradient-to-br from-purple-500 to-purple-600",
        borderColor: "border-purple-500",
        stats: [
          { label: "Compliant", value: "100%" },
          { label: "Checks", value: "47" }
        ]
      },
      {
        id: "vendor",
        name: "Vendor Agent",
        description: "Manage vendor relationships and optimize procurement processes",
        icon: Handshake,
        gradient: "bg-gradient-to-br from-cyan-500 to-cyan-600",
        borderColor: "border-cyan-500",
        stats: [
          { label: "Vendors", value: "234" },
          { label: "Savings", value: "15%" }
        ]
      },
      {
        id: "budget",
        name: "Budget Agent",
        description: "Track budgets, forecast spending, and identify optimization opportunities",
        icon: Calculator,
        gradient: "bg-gradient-to-br from-red-500 to-red-600",
        borderColor: "border-red-500",
        stats: [
          { label: "Utilized", value: "94%" },
          { label: "Saved", value: "$1.2M" }
        ]
      }
    ];

    return {
      data: agentsData,
      lastUpdated: new Date().toISOString(),
      status: 'success'
    };
  } catch (error) {
    console.error('Error fetching agents:', error);
    return {
      data: [],
      lastUpdated: new Date().toISOString(),
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

/**
 * Alternative stats configurations for different views/roles
 */
export const alternativeStatsConfigs = {
  executive: [
    {
      title: "Portfolio Value",
      value: "$45.8M",
      change: {
        value: "23% YoY growth",
        trend: "up" as const,
        positive: true
      },
      icon: DollarSign,
      iconGradient: "bg-gradient-to-br from-emerald-500 to-emerald-600"
    },
    {
      title: "Active Projects",
      value: "127",
      change: {
        value: "12 completed",
        trend: "up" as const,
        positive: true
      },
      icon: Briefcase,
      iconGradient: "bg-gradient-to-br from-indigo-500 to-indigo-600"
    },
    {
      title: "Team Efficiency",
      value: "94%",
      change: {
        value: "8% improvement",
        trend: "up" as const,
        positive: true
      },
      icon: Users,
      iconGradient: "bg-gradient-to-br from-pink-500 to-pink-600"
    },
    {
      title: "ROI Target",
      value: "18.5%",
      change: {
        value: "On track",
        trend: "up" as const,
        positive: true
      },
      icon: Target,
      iconGradient: "bg-gradient-to-br from-amber-500 to-amber-600"
    }
  ],
  operational: [
    {
      title: "Pending Reviews",
      value: "8",
      change: {
        value: "3 urgent",
        trend: "down" as const,
        positive: false
      },
      icon: AlertCircle,
      iconGradient: "bg-gradient-to-br from-red-500 to-red-600"
    },
    {
      title: "Processing Time",
      value: "2.8 days",
      change: {
        value: "32% faster",
        trend: "up" as const,
        positive: true
      },
      icon: Activity,
      iconGradient: "bg-gradient-to-br from-teal-500 to-teal-600"
    },
    {
      title: "Compliance Score",
      value: "98.5%",
      change: {
        value: "Above target",
        trend: "up" as const,
        positive: true
      },
      icon: Shield,
      iconGradient: "bg-gradient-to-br from-violet-500 to-violet-600"
    },
    {
      title: "Automation Rate",
      value: "67%",
      change: {
        value: "15% increase",
        trend: "up" as const,
        positive: true
      },
      icon: TrendingUp,
      iconGradient: "bg-gradient-to-br from-sky-500 to-sky-600"
    }
  ]
};

/**
 * Get stats based on user role
 */
export async function fetchStatsByRole(role: 'default' | 'executive' | 'operational' = 'default'): Promise<StatsResponse> {
  try {
    await mockDelay(800);
    
    if (shouldSimulateError()) {
      throw new Error('Failed to fetch role-based statistics');
    }

    let statsData: OverviewStatsCardProps[];
    
    switch (role) {
      case 'executive':
        statsData = alternativeStatsConfigs.executive;
        break;
      case 'operational':
        statsData = alternativeStatsConfigs.operational;
        break;
      default:
        const defaultResponse = await fetchOverviewStats();
        return defaultResponse;
    }

    return {
      data: statsData,
      lastUpdated: new Date().toISOString(),
      status: 'success'
    };
  } catch (error) {
    console.error('Error fetching role-based stats:', error);
    return {
      data: [],
      lastUpdated: new Date().toISOString(),
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

/**
 * Refresh all overview data
 */
export async function refreshOverviewData() {
  try {
    const [stats, agents] = await Promise.all([
      fetchOverviewStats(),
      fetchAgents()
    ]);

    return {
      stats,
      agents,
      status: 'success' as const,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Error refreshing overview data:', error);
    return {
      stats: { data: [], lastUpdated: new Date().toISOString(), status: 'error' as const },
      agents: { data: [], lastUpdated: new Date().toISOString(), status: 'error' as const },
      status: 'error' as const,
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

/**
 * WebSocket simulation for real-time updates
 */
export function simulateRealTimeUpdates(
  onUpdate: (data: { stats?: OverviewStatsCardProps[], agents?: AgentCardProps[] }) => void,
  interval: number = 30000 // Update every 30 seconds
) {
  const intervalId = setInterval(async () => {
    const shouldUpdateStats = Math.random() > 0.5;
    const shouldUpdateAgents = Math.random() > 0.7;

    const updates: { stats?: OverviewStatsCardProps[], agents?: AgentCardProps[] } = {};

    if (shouldUpdateStats) {
      const statsResponse = await fetchOverviewStats();
      if (statsResponse.status === 'success') {
        // Simulate some value changes
        updates.stats = statsResponse.data.map(stat => ({
          ...stat,
          value: stat.title === "Active Proposals" 
            ? String(Math.floor(Math.random() * 10) + 20)
            : stat.value
        }));
      }
    }

    if (shouldUpdateAgents) {
      const agentsResponse = await fetchAgents();
      if (agentsResponse.status === 'success') {
        updates.agents = agentsResponse.data;
      }
    }

    if (Object.keys(updates).length > 0) {
      onUpdate(updates);
    }
  }, interval);

  // Return cleanup function
  return () => clearInterval(intervalId);
}

// Export default mock data for immediate use
export const defaultOverviewData = {
  stats: [
    {
      title: "Total Budget",
      value: "$12.5M",
      change: {
        value: "15% from last year",
        trend: "up" as const,
        positive: true
      },
      icon: Wallet,
      iconGradient: "bg-gradient-to-br from-blue-500 to-blue-600"
    },
    {
      title: "Active Proposals",
      value: "24",
      change: {
        value: "3 new this week",
        trend: "up" as const,
        positive: true
      },
      icon: FileText,
      iconGradient: "bg-gradient-to-br from-green-500 to-green-600"
    },
    {
      title: "Approval Rate",
      value: "78%",
      change: {
        value: "5% improvement",
        trend: "up" as const,
        positive: true
      },
      icon: Percent,
      iconGradient: "bg-gradient-to-br from-purple-500 to-purple-600"
    },
    {
      title: "Avg. Processing",
      value: "4.2 days",
      change: {
        value: "20% faster",
        trend: "up" as const,
        positive: true
      },
      icon: Clock,
      iconGradient: "bg-gradient-to-br from-orange-500 to-orange-600"
    }
  ],
  agents: [
    {
      id: "analytics",
      name: "Analytics Agent",
      description: "Deep dive into financial data with predictive modeling and real-time insights",
      icon: BarChart3,
      gradient: "bg-gradient-to-br from-orange-500 to-orange-600",
      borderColor: "border-orange-500",
      stats: [
        { label: "Reports", value: "142" },
        { label: "Accuracy", value: "98%" }
      ]
    },
    {
      id: "proposal",
      name: "CapEx Proposal Advisor",
      description: "Create capital expenditure proposals with AI document extraction and smart autofill",
      icon: FileSignature,
      gradient: "bg-gradient-to-br from-blue-500 to-blue-600",
      borderColor: "border-blue-500",
      stats: [
        { label: "Created", value: "89" },
        { label: "Avg. Time", value: "3.5h" }
      ]
    },
    {
      id: "approval",
      name: "Approval Agent",
      description: "Streamline approval workflows and accelerate decision-making",
      icon: CheckCheck,
      gradient: "bg-gradient-to-br from-green-500 to-green-600",
      borderColor: "border-green-500",
      stats: [
        { label: "Processed", value: "156" },
        { label: "Avg. Time", value: "2.1d" }
      ]
    },
    {
      id: "compliance",
      name: "Compliance Agent",
      description: "Ensure regulatory compliance and policy adherence automatically",
      icon: Shield,
      gradient: "bg-gradient-to-br from-purple-500 to-purple-600",
      borderColor: "border-purple-500",
      stats: [
        { label: "Compliant", value: "100%" },
        { label: "Checks", value: "47" }
      ]
    },
    {
      id: "vendor",
      name: "Vendor Agent",
      description: "Manage vendor relationships and optimize procurement processes",
      icon: Handshake,
      gradient: "bg-gradient-to-br from-cyan-500 to-cyan-600",
      borderColor: "border-cyan-500",
      stats: [
        { label: "Vendors", value: "234" },
        { label: "Savings", value: "15%" }
      ]
    },
    {
      id: "budget",
      name: "Budget Agent",
      description: "Track budgets, forecast spending, and identify optimization opportunities",
      icon: Calculator,
      gradient: "bg-gradient-to-br from-red-500 to-red-600",
      borderColor: "border-red-500",
      stats: [
        { label: "Utilized", value: "94%" },
        { label: "Saved", value: "$1.2M" }
      ]
    }
  ]
};