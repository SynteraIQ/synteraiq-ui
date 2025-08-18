'use client';

import React from 'react';
import { Card } from '@synteraiq/design-system';
import { 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  AlertCircle,
  CheckCircle,
  Users,
  BarChart3,
  Target,
  Zap
} from 'lucide-react';

interface ApprovalsInsightsPanelProps {
  snapshot?: any;
  sessionId?: string;
  metrics?: {
    total: number;
    pending: number;
    onHold: number;
    approved: number;
    rejected: number;
    avgTAT: number;
    criticalItems: number;
    bottleneck: string;
  };
}

export function ApprovalsInsightsPanel({ metrics }: ApprovalsInsightsPanelProps) {
  const approvalRate = metrics ? ((metrics.approved / metrics.total) * 100).toFixed(1) : 0;
  const rejectionRate = metrics ? ((metrics.rejected / metrics.total) * 100).toFixed(1) : 0;
  
  return (
    <div className="space-y-4">
      {/* Performance Overview */}
      <div>
        <h4 className="text-xs font-semibold text-foreground mb-3 flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-primary" />
          Performance Overview
        </h4>
        <div className="grid grid-cols-2 gap-3">
          <Card className="p-3 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-900">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-green-700 dark:text-green-400">Approval Rate</p>
                <p className="text-lg font-bold text-green-700 dark:text-green-400">
                  {approvalRate}%
                </p>
              </div>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </div>
          </Card>
          <Card className="p-3 bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-900">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-orange-700 dark:text-orange-400">Avg TAT</p>
                <p className="text-lg font-bold text-orange-700 dark:text-orange-400">
                  {metrics?.avgTAT} days
                </p>
              </div>
              <Clock className="h-4 w-4 text-orange-600" />
            </div>
          </Card>
        </div>
      </div>

      {/* Bottleneck Analysis */}
      {metrics?.bottleneck && (
        <div>
          <h4 className="text-xs font-semibold text-foreground mb-3 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-primary" />
            Bottleneck Detected
          </h4>
          <Card className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-900">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-yellow-700 dark:text-yellow-400">
                  {metrics.bottleneck}
                </span>
                <span className="text-xs text-yellow-600 dark:text-yellow-500">
                  6 pending
                </span>
              </div>
              <div className="text-xs text-yellow-600 dark:text-yellow-500">
                Average wait time: 4.5 days
              </div>
              <div className="pt-2 border-t border-yellow-200 dark:border-yellow-800">
                <p className="text-xs text-yellow-700 dark:text-yellow-400 font-medium">
                  Recommendation:
                </p>
                <p className="text-xs text-yellow-600 dark:text-yellow-500 mt-1">
                  Consider delegating approval authority or setting up auto-approval rules
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Critical Items Alert */}
      {metrics?.criticalItems && metrics.criticalItems > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-foreground mb-3 flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary" />
            Requires Attention
          </h4>
          <Card className="p-3 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-900">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-red-700 dark:text-red-400">
                  {metrics.criticalItems} Critical Items
                </p>
                <p className="text-xs text-red-600 dark:text-red-500 mt-1">
                  Pending immediate action
                </p>
              </div>
              <AlertCircle className="h-5 w-5 text-red-600 animate-pulse" />
            </div>
          </Card>
        </div>
      )}

      {/* AI Recommendations */}
      <div>
        <h4 className="text-xs font-semibold text-foreground mb-3 flex items-center gap-2">
          <Target className="h-4 w-4 text-primary" />
          AI Recommendations
        </h4>
        <div className="space-y-2">
          <Card className="p-3 hover:bg-muted/30 transition-colors cursor-pointer">
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5" />
              <div className="flex-1">
                <p className="text-xs font-medium text-foreground">
                  Enable auto-approval for amounts under ₹10L
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Could reduce 40% of manual approvals
                </p>
              </div>
            </div>
          </Card>
          
          <Card className="p-3 hover:bg-muted/30 transition-colors cursor-pointer">
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5" />
              <div className="flex-1">
                <p className="text-xs font-medium text-foreground">
                  Set up delegation rules for Finance Review
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Reduce bottleneck by 60%
                </p>
              </div>
            </div>
          </Card>
          
          <Card className="p-3 hover:bg-muted/30 transition-colors cursor-pointer">
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5" />
              <div className="flex-1">
                <p className="text-xs font-medium text-foreground">
                  Bulk approve 3 similar IT requests
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Total value: ₹18L
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Trend Analysis */}
      <div>
        <h4 className="text-xs font-semibold text-foreground mb-3 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          Weekly Trend
        </h4>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Approvals</span>
            <span className="text-green-600 font-medium flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              +23%
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Avg TAT</span>
            <span className="text-green-600 font-medium flex items-center gap-1">
              <TrendingDown className="h-3 w-3" />
              -15%
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Rejection Rate</span>
            <span className="text-red-600 font-medium flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              +5%
            </span>
          </div>
        </div>
      </div>

      {/* Top Approvers */}
      <div>
        <h4 className="text-xs font-semibold text-foreground mb-3 flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" />
          Top Approvers
        </h4>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center">
                <span className="text-xs font-semibold text-primary">RS</span>
              </div>
              <div>
                <p className="text-xs font-medium text-foreground">Rajesh Kumar</p>
                <p className="text-xs text-muted-foreground">12 approvals</p>
              </div>
            </div>
            <CheckCircle className="h-3 w-3 text-green-600" />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center">
                <span className="text-xs font-semibold text-primary">PS</span>
              </div>
              <div>
                <p className="text-xs font-medium text-foreground">Priya Sharma</p>
                <p className="text-xs text-muted-foreground">8 approvals</p>
              </div>
            </div>
            <CheckCircle className="h-3 w-3 text-green-600" />
          </div>
        </div>
      </div>
    </div>
  );
}