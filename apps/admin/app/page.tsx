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
  Calculator
} from "lucide-react";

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
    name: "Proposal Agent",
    description: "Create and manage proposals with AI-powered auto-fill and suggestions",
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

export default function OverviewPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [statsLoaded, setStatsLoaded] = useState(false);
  const [agentsLoaded, setAgentsLoaded] = useState(false);

  useEffect(() => {
    // Simulate data loading with staggered animations
    const statsTimer = setTimeout(() => {
      setStatsLoaded(true);
    }, 800);

    const agentsTimer = setTimeout(() => {
      setAgentsLoaded(true);
    }, 1200);

    const loadingTimer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);

    return () => {
      clearTimeout(statsTimer);
      clearTimeout(agentsTimer);
      clearTimeout(loadingTimer);
    };
  }, []);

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
        {/* Header Section */}
        <div className="text-center mb-8 sm:mb-10 lg:mb-12">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2 sm:mb-3">
            CapEx Assistant Overview
          </h1>
          <p className="text-base sm:text-lg text-gray-600">
            Manage your capital expenditure workflow with AI-powered agents
          </p>
        </div>

        {/* Stats Cards Grid - Mobile: 1, Tablet: 2, Desktop: 4 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6 mb-12">
          {!statsLoaded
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
                  key={index}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <OverviewStatsCard {...stat} />
                </div>
              ))}
        </div>

        {/* AI Agents Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 animate-in fade-in-0 slide-in-from-left-4 duration-500">
            AI Agents
          </h2>
          {/* Agent Cards Grid - Mobile: 1, Tablet: 2, Desktop: 3 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
            {!agentsLoaded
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
    </div>
  );
}