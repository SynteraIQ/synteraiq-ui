"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  OverviewStatsCard,
  OverviewStatsCardSkeleton,
  AgentCard,
  AgentCardSkeleton,
  type OverviewStatsCardProps,
  type AgentCardProps 
} from "@synteraiq/design-system/components";
import { Button } from "@synteraiq/design-system/shadcn/button";
import { Card } from "@synteraiq/design-system/shadcn/card";
import { AlertCircle, RefreshCw, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { 
  fetchOverviewStats, 
  fetchAgents,
  simulateRealTimeUpdates,
  defaultOverviewData 
} from "@/lib/mock-data/overview";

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
        router.push("/agents/proposal");
      } else {
        // For other agents, you can add their routes
        router.push(`/agents/${agentId}`);
      }
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        {/* Header Section
        <div className="mb-8 sm:mb-10 lg:mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="text-center sm:text-left">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2 sm:mb-3">
                CapEx Assistant Agents
              </h1>
              <p className="text-base sm:text-lg text-gray-600">
                Manage your capital expenditure workflow with AI-powered agents
              </p>
            </div>
            <Button
              onClick={handleRefresh}
              disabled={isRefreshing}
              variant="outline"
              className="self-center sm:self-auto"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
        */}

        {/* Error Banner */}
        {error && (error.stats || error.agents) && (
          <Card className="mb-6 border-orange-200 bg-orange-50">
            <div className="p-4 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-orange-900">
                  Some data couldn't be loaded
                </p>
                <p className="text-sm text-orange-700 mt-1">
                  Showing cached data. Please try refreshing.
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Stats Cards Grid - Mobile: 1, Tablet: 2, Desktop: 4 */}
        {/* <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6 mb-12">
          {isLoading
            ? // Show skeletons while loading
              Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  style={{ animationDelay: `${index * 100}ms` }}
                  className="animate-in fade-in-0 duration-500"
                >
                  <OverviewStatsCardSkeleton />
                </div>
              ))
            : // Show actual cards with staggered animation
              statsData.map((stat, index) => (
                <div
                  key={`stat-${index}`}
                  style={{ animationDelay: `${index * 100}ms` }}
                  className="animate-in fade-in-0 slide-in-from-bottom-4 duration-500"
                >
                  <OverviewStatsCard {...stat} />
                </div>
              ))}
        </div> */}

        {/* AI Agents Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 animate-in fade-in-0 slide-in-from-left-4 duration-500">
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
          onClick={() => router.push('/agents/chat')}
          size="lg"
          className="h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 bg-gradient-to-br from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 relative animate-pulse hover:animate-none"
        >
          <MessageSquare className="h-6 w-6" />
          {/* Small indicator dot */}
          <span className="absolute top-0 right-0 h-3 w-3 bg-green-500 rounded-full border-2 border-white"></span>
        </Button>
        {/* Tooltip */}
        <div className="absolute bottom-full right-0 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
          Chat with AI Assistant
        </div>
      </div>
    </div>
  );
}