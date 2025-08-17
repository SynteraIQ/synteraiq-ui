'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@synteraiq/design-system/shadcn/card';
import { 
  FileSignature, 
  Eye, 
  Calculator, 
  TrendingUp,
  FileText,
  DollarSign,
  ArrowRight,
  Sparkles,
  Upload,
  Check
} from 'lucide-react';

export default function ProposalAgentPage() {
  const router = useRouter();

  const subAgents = [
    {
      id: 'create',
      title: 'Create Proposal',
      description: 'Create a new CapEx proposal with AI-powered document extraction and smart assistance',
      icon: FileSignature,
      gradient: 'from-blue-500 to-blue-600',
      hoverGradient: 'hover:from-blue-600 hover:to-blue-700',
      borderColor: 'border-blue-500/20',
      iconBg: 'bg-blue-500/10',
      iconColor: 'text-blue-600',
      stats: [
        { label: 'Avg. Time', value: '15 mins' },
        { label: 'AI Assisted', value: 'Yes' }
      ],
      route: '/finance/capex/proposal/create',
      featured: true,
      badge: 'AI POWERED'
    },
    {
      id: 'view',
      title: 'View Proposals',
      description: 'Browse, search, and manage existing CapEx proposals with advanced filtering',
      icon: Eye,
      gradient: 'from-green-500 to-green-600',
      hoverGradient: 'hover:from-green-600 hover:to-green-700',
      borderColor: 'border-green-500/20',
      iconBg: 'bg-green-500/10',
      iconColor: 'text-green-600',
      stats: [
        { label: 'Active', value: '24' },
        { label: 'Pending', value: '8' }
      ],
      route: '/finance/capex/proposals' // This would be a list view
    },
    {
      id: 'roi',
      title: 'ROI Estimator',
      description: 'Calculate return on investment with AI-powered predictions and scenario analysis',
      icon: Calculator,
      gradient: 'from-purple-500 to-purple-600',
      hoverGradient: 'hover:from-purple-600 hover:to-purple-700',
      borderColor: 'border-purple-500/20',
      iconBg: 'bg-purple-500/10',
      iconColor: 'text-purple-600',
      stats: [
        { label: 'Accuracy', value: '94%' },
        { label: 'Scenarios', value: '∞' }
      ],
      route: '/finance/capex/roi-estimator'
    },
    {
      id: 'analytics',
      title: 'Proposal Analytics',
      description: 'View insights, trends, and performance metrics for all CapEx proposals',
      icon: TrendingUp,
      gradient: 'from-orange-500 to-orange-600',
      hoverGradient: 'hover:from-orange-600 hover:to-orange-700',
      borderColor: 'border-orange-500/20',
      iconBg: 'bg-orange-500/10',
      iconColor: 'text-orange-600',
      stats: [
        { label: 'Reports', value: '12' },
        { label: 'Real-time', value: 'Yes' }
      ],
      route: '/finance/capex/analytics'
    },
    {
      id: 'templates',
      title: 'Proposal Templates',
      description: 'Access pre-built templates for common CapEx proposal types',
      icon: FileText,
      gradient: 'from-cyan-500 to-cyan-600',
      hoverGradient: 'hover:from-cyan-600 hover:to-cyan-700',
      borderColor: 'border-cyan-500/20',
      iconBg: 'bg-cyan-500/10',
      iconColor: 'text-cyan-600',
      stats: [
        { label: 'Templates', value: '18' },
        { label: 'Categories', value: '6' }
      ],
      route: '/finance/capex/templates'
    },
    {
      id: 'budget',
      title: 'Budget Optimizer',
      description: 'Optimize budget allocation across multiple proposals with AI recommendations',
      icon: DollarSign,
      gradient: 'from-red-500 to-red-600',
      hoverGradient: 'hover:from-red-600 hover:to-red-700',
      borderColor: 'border-red-500/20',
      iconBg: 'bg-red-500/10',
      iconColor: 'text-red-600',
      stats: [
        { label: 'Savings', value: '18%' },
        { label: 'AI Powered', value: 'Yes' }
      ],
      route: '/finance/capex/budget-optimizer'
    }
  ];

  const handleAgentClick = (route: string) => {
    // Add a small delay for animation
    setTimeout(() => {
      router.push(route);
    }, 200);
  };

  return (
    <div className="min-h-[calc(100vh-var(--header-h,64px))] bg-gradient-to-br from-background via-muted/30 to-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
              <FileSignature className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              CapEx Proposal Agent
            </h1>
          </div>
          <p className="text-muted-foreground">
            Choose an action to manage your capital expenditure proposals efficiently
          </p>
        </div>

        {/* Sub-agents Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {subAgents.map((agent, index) => {
            const Icon = agent.icon;
            const isFeatured = agent.featured;
            
            return (
              <div
                key={agent.id}
                style={{ animationDelay: `${index * 100}ms` }}
                className={`animate-in fade-in-0 slide-in-from-bottom-4 duration-500 ${
                  isFeatured ? 'md:col-span-2 lg:col-span-3' : ''
                }`}
              >
                <Card
                  className={`
                    relative overflow-hidden cursor-pointer
                    border-2 ${isFeatured ? 'border-primary/40' : agent.borderColor} 
                    ${isFeatured ? 'bg-gradient-to-br from-card via-primary/5 to-blue-500/5' : 'bg-card hover:bg-card/95'}
                    transition-all duration-300 
                    hover:scale-105 hover:shadow-xl
                    group
                    ${isFeatured ? 'shadow-lg ring-2 ring-primary/20' : ''}
                  `}
                  onClick={() => handleAgentClick(agent.route)}
                >
                  {/* Featured Badge */}
                  {agent.badge && (
                    <div className="absolute top-3 right-3 z-10">
                      <span className="px-3 py-1 bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 text-white text-xs font-bold rounded-full shadow-lg animate-pulse">
                        {agent.badge}
                      </span>
                    </div>
                  )}
                  
                  {/* Gradient Background Effect */}
                  <div 
                    className={`
                      absolute inset-0 opacity-0 group-hover:opacity-10 
                      bg-gradient-to-br ${agent.gradient}
                      transition-opacity duration-300
                    `}
                  />
                  
                  {/* Content */}
                  <div className={`relative ${isFeatured ? 'p-8' : 'p-5'}`}>
                    {isFeatured ? (
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          {/* Header */}
                          <div className="flex items-start gap-4 mb-4">
                            <div className={`p-3 ${agent.iconBg} rounded-xl shadow-lg`}>
                              <Icon className={`h-6 w-6 ${agent.iconColor}`} />
                            </div>
                            <div className="flex-1">
                              <h3 className="text-xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent mb-1">
                                {agent.title}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {agent.description}
                              </p>
                            </div>
                          </div>
                          
                          {/* Features List */}
                          <div className="space-y-2 mb-4">
                            <div className="flex items-center gap-2">
                              <Check className="h-4 w-4 text-green-600" />
                              <span className="text-sm">Extracts project details automatically</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Check className="h-4 w-4 text-green-600" />
                              <span className="text-sm">Identifies budget category & amounts</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Check className="h-4 w-4 text-green-600" />
                              <span className="text-sm">Generates justification & ROI analysis</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-center">
                          <div className="text-center">
                            <div className="mb-4">
                              <Upload className="h-16 w-16 mx-auto text-primary/60 group-hover:text-primary transition-colors" />
                            </div>
                            <p className="text-sm font-medium text-foreground mb-2">
                              Simply drag & drop your documents
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Supports PDF, Word, Excel, and more
                            </p>
                            <div className="flex justify-center gap-3 mt-4">
                              {agent.stats.map((stat) => (
                                <div key={stat.label} className="text-center">
                                  <div className="text-lg font-bold text-primary">{stat.value}</div>
                                  <div className="text-xs text-muted-foreground">{stat.label}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        {/* Header */}
                        <div className="flex items-start justify-between mb-3">
                          <div className={`p-2.5 ${agent.iconBg} rounded-lg`}>
                            <Icon className={`h-5 w-5 ${agent.iconColor}`} />
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-x-1" />
                        </div>

                        {/* Title and Description */}
                        <h3 className="font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                          {agent.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                          {agent.description}
                        </p>

                        {/* Stats */}
                        <div className="flex items-center gap-4 pt-3 border-t border-border/50">
                          {agent.stats.map((stat) => (
                            <div key={stat.label} className="flex items-center gap-1.5">
                              <span className="text-xs text-muted-foreground">{stat.label}:</span>
                              <span className="text-xs font-medium text-foreground">{stat.value}</span>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {/* Hover Effect Indicator */}
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  </div>

                  {/* Sparkle Animation for AI-powered features */}
                  {(agent.id === 'ai-extract' || agent.id === 'roi' || agent.id === 'budget') && !isFeatured && (
                    <Sparkles className="absolute top-2 right-2 h-3 w-3 text-yellow-500 opacity-60 animate-pulse" />
                  )}
                </Card>
              </div>
            );
          })}
        </div>

        {/* Quick Stats Footer */}
        <div className="mt-12 p-6 bg-muted/30 rounded-lg border border-border/50 animate-in fade-in slide-in-from-bottom-4 duration-700" style={{ animationDelay: '600ms' }}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground">₹12.5L</div>
              <div className="text-xs text-muted-foreground">Total Budget</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground">24</div>
              <div className="text-xs text-muted-foreground">Active Proposals</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">78%</div>
              <div className="text-xs text-muted-foreground">Approval Rate</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">4.2d</div>
              <div className="text-xs text-muted-foreground">Avg. Processing</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}