"use client";

import {
  defaultOverviewData,
  fetchAgents,
  fetchOverviewStats,
  simulateRealTimeUpdates
} from "./overview";

import { Button } from "@synteraiq/design-system/shadcn/button";
import { Card } from "@synteraiq/design-system/shadcn/card";
import { AlertCircle, MessageSquare } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AgentCardProps, AgentCard } from "./AgentCard";
import { AgentCardSkeleton } from "./AgentCardSkeleton";
import { OverviewStatsCardProps } from "./OverviewStatsCard";

export default function AgentsPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [statsData, setStatsData] = useState<OverviewStatsCardProps[]>([]);
  const [agentsData, setAgentsData] = useState<AgentCardProps[]>([]);
  const [error, setError] = useState<{ stats?: string; agents?: string } | null>(null);

  // Load data on mount
  useEffect(() => {
    loadData();

    // Set up real-time updates (optional)
    const cleanup = simulateRealTimeUpdates((updates) => {
      if (updates.stats) {
        setStatsData(updates.stats);
        toast.success("Stats updated", { duration: 2000 });
      }
      if (updates.agents) {
        setAgentsData(updates.agents);
      }
    }, 60000); // Update every minute

    return cleanup;
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Fetch both stats and agents in parallel
      const [statsResponse, agentsResponse] = await Promise.all([
        fetchOverviewStats(),
        fetchAgents()
      ]);

      // Handle stats response
      if (statsResponse.status === 'success') {
        setStatsData(statsResponse.data);
      } else {
        setError(prev => ({ ...prev, stats: statsResponse.message }));
        // Use default data as fallback
        setStatsData(defaultOverviewData.stats);
      }

      // Handle agents response
      if (agentsResponse.status === 'success') {
        setAgentsData(agentsResponse.data);
      } else {
        setError(prev => ({ ...prev, agents: agentsResponse.message }));
        // Use default data as fallback
        setAgentsData(defaultOverviewData.agents);
      }
    } catch (err) {
      console.error('Error loading overview data:', err);
      setError({
        stats: 'Failed to load statistics',
        agents: 'Failed to load agents'
      });
      // Use default data as fallback
      setStatsData(defaultOverviewData.stats);
      setAgentsData(defaultOverviewData.agents);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadData();
    setIsRefreshing(false);
    toast.success("Data refreshed successfully");
  };

  const handleAgentClick = (agentId: string) => {
    // Navigate to agent detail page with a small delay for toast
    setTimeout(() => {
      if (agentId === "proposal") {
        router.push("/chat?agent=finance-capex");
      } else {
        // For other agents, you can add their routes
        router.push(`/chat?agent=${agentId}`);
      }
    }, 500);
  };

  return (
    <div className="min-h-screen bg-muted">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">


        {/* Error Banner */}
        {error && (error.stats || error.agents) && (
          <Card className="mb-6 border-destructive/30 bg-destructive/5">
            <div className="p-4 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-destructive mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-destructive-foreground">
                  Some data couldn't be loaded
                </p>
                <p className="text-sm text-destructive-foreground/80 mt-1">
                  Showing cached data. Please try refreshing.
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* AI Agents Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-6 animate-in fade-in-0 slide-in-from-left-4 duration-500">
            Agents
          </h2>
          {/* Agent Cards Grid - Mobile: 1, Tablet: 2, Desktop: 3 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
            {isLoading
              ? // Show skeletons while loading
              Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  style={{ animationDelay: `${index * 100}ms` }}
                  className="animate-in fade-in-0 duration-500"
                >
                  <AgentCardSkeleton />
                </div>
              ))
              : // Show actual cards with staggered animation
              agentsData.map((agent, index) => (
                <div
                  key={agent.id}
                  style={{ animationDelay: `${index * 100}ms` }}
                  className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500"
                >
                  <AgentCard
                    {...agent}
                    onClick={() => handleAgentClick(agent.id)}
                  />
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Floating Chat Button */}
      <div className="fixed bottom-10 right-8 z-50 group">
        <Button
          onClick={() => router.push('/chat')}
          size="lg"
          className="h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 bg-gradient-to-br from-primary to-primary/80 hover:from-primary hover:to-primary/70 relative"
        >
          <MessageSquare className="h-6 w-6" />

        </Button>
        {/* Tooltip */}
        <div className="absolute bottom-full right-0 mb-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-border">
          Chat with AI Assistant
        </div>
      </div>
    </div>
  );
}