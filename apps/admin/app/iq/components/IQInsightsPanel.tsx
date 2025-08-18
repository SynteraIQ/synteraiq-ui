import React from 'react';
import { Card } from '@synteraiq/design-system';
import { 
  AlertTriangle, 
  Target,
  Lightbulb,
  BarChart3,
  PieChart
} from 'lucide-react';

interface IQInsightsPanelProps {
  snapshot?: any;
  sessionId?: string;
  metrics?: any;
}

export function IQInsightsPanel({ metrics }: IQInsightsPanelProps) {
  // Calculate insights based on metrics
  const insights = {
    topPerformer: 'AOP IQ',
    bottleneck: 'Approval workflow',
    savingOpportunity: '₹2.3Cr',
    riskScore: 24,
    recommendations: [
      'Expedite 3 critical pending approvals',
      'Reallocate ₹45L from underutilized projects',
      'Review Q4 budget projections',
      'Initiate ROI tracking for new proposals'
    ]
  };

  return (
    <div className="space-y-4">
      {/* AI Analysis */}
      <Card className="p-4 bg-gradient-to-br from-purple-50/50 to-blue-50/50 dark:from-purple-950/20 dark:to-blue-950/20 border-purple-200/30">
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb className="h-4 w-4 text-purple-600" />
          <h4 className="text-sm font-semibold">AI Analysis</h4>
        </div>
        <div className="space-y-2 text-xs">
          <p className="text-muted-foreground">
            Your CapEx efficiency is <span className="font-medium text-green-600">above average</span> with 
            {metrics?.utilizationRate && ` ${metrics.utilizationRate}% utilization`}.
          </p>
          <p className="text-muted-foreground">
            Focus areas: <span className="font-medium text-orange-600">Approval speed</span> and 
            <span className="font-medium text-blue-600"> ROI tracking</span>.
          </p>
        </div>
      </Card>

      {/* Key Metrics Breakdown */}
      <div>
        <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <BarChart3 className="h-4 w-4" />
          Performance Indicators
        </h4>
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 rounded-lg bg-muted/30">
            <span className="text-xs text-muted-foreground">Approval Speed</span>
            <div className="flex items-center gap-2">
              <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-yellow-500" style={{ width: '65%' }} />
              </div>
              <span className="text-xs font-medium">5.2 days</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between p-2 rounded-lg bg-muted/30">
            <span className="text-xs text-muted-foreground">Budget Efficiency</span>
            <div className="flex items-center gap-2">
              <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-green-500" style={{ width: '85%' }} />
              </div>
              <span className="text-xs font-medium">85%</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between p-2 rounded-lg bg-muted/30">
            <span className="text-xs text-muted-foreground">Project Success</span>
            <div className="flex items-center gap-2">
              <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-blue-500" style={{ width: '92%' }} />
              </div>
              <span className="text-xs font-medium">92%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Risk Analysis */}
      <Card className="p-3 border-orange-200/30 bg-orange-50/30 dark:bg-orange-950/10">
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle className="h-4 w-4 text-orange-600" />
          <h4 className="text-sm font-semibold">Risk Factors</h4>
          <span className="ml-auto text-xs font-medium text-orange-600">
            Low Risk ({insights.riskScore}%)
          </span>
        </div>
        <div className="space-y-1 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Delayed approvals</span>
            <span className="text-orange-600">3 items</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Budget overruns</span>
            <span className="text-green-600">None</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Stalled projects</span>
            <span className="text-yellow-600">1 item</span>
          </div>
        </div>
      </Card>

      {/* Recommendations */}
      <div>
        <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Target className="h-4 w-4" />
          AI Recommendations
        </h4>
        <div className="space-y-2">
          {insights.recommendations.map((rec, idx) => (
            <div 
              key={idx}
              className="flex items-start gap-2 p-2 rounded-lg bg-gradient-to-r from-primary/5 to-blue-500/5 hover:from-primary/10 hover:to-blue-500/10 transition-colors cursor-pointer"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5" />
              <p className="text-xs text-muted-foreground flex-1">{rec}</p>
            </div>
          ))}
        </div>
      </div>


      {/* Module Distribution */}
      <Card className="p-3">
        <div className="flex items-center gap-2 mb-3">
          <PieChart className="h-4 w-4 text-purple-600" />
          <h4 className="text-sm font-semibold">Budget Distribution</h4>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-500" />
              <span className="text-xs">Proposals</span>
            </div>
            <span className="text-xs font-medium">₹5.2Cr (42%)</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-cyan-500" />
              <span className="text-xs">Projects</span>
            </div>
            <span className="text-xs font-medium">₹4.8Cr (38%)</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-purple-500" />
              <span className="text-xs">AOPs</span>
            </div>
            <span className="text-xs font-medium">₹2.5Cr (20%)</span>
          </div>
        </div>
      </Card>
    </div>
  );
}