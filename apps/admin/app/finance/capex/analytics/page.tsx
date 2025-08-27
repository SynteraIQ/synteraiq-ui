'use client';

import React, { useState } from 'react';
import { ProtectedRoute } from '@/src/features/rbac/ui/ProtectedRoute/ProtectedRoute';
import { AnalyticsConversation } from './components/AnalyticsConversation';
import { AnalyticsInsightsPanel } from './components/AnalyticsInsightsPanel';
import { 
  Button, 
  ChatProvider
} from '@synteraiq/design-system';
import { 
  BarChart3,
  X,
  ChevronLeft,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

function AnalyticsIQPageContent() {
  const [conversationState, setConversationState] = useState<any>({ action: 'start_analytics' });
  const [sessionId, setSessionId] = useState<string>(`analytics:${crypto.randomUUID()}`);
  const [showInsights, setShowInsights] = useState(true);
  const [activeTab, setActiveTab] = useState<'metrics' | 'trends'>('metrics');
  const [selectedMetric, setSelectedMetric] = useState<any>(null);
  
  // Mock analytics data
  const analyticsData = {
    summary: {
      totalSpent: '₹127.5Cr',
      totalBudget: '₹150Cr',
      utilization: 85,
      avgROI: 142,
      projects: 156,
      departments: 8,
      variance: -12.5, // negative means under budget
      forecast: '₹145.2Cr'
    },
    trends: {
      spending: [
        { month: 'Jul', planned: 20, actual: 18.5 },
        { month: 'Aug', planned: 22, actual: 21.2 },
        { month: 'Sep', planned: 25, actual: 23.8 },
        { month: 'Oct', planned: 21, actual: 22.1 },
        { month: 'Nov', planned: 24, actual: 25.2 },
        { month: 'Dec', planned: 23, actual: 21.8 }
      ],
      roi: [
        { quarter: 'Q1', roi: 125 },
        { quarter: 'Q2', roi: 138 },
        { quarter: 'Q3', roi: 142 },
        { quarter: 'Q4', roi: 148 }
      ]
    },
    departments: [
      { name: 'IT', spent: 28.5, budget: 35, roi: 165, projects: 23, utilization: 81 },
      { name: 'Security', spent: 22.3, budget: 25, roi: 145, projects: 18, utilization: 89 },
      { name: 'Facilities', spent: 31.2, budget: 40, roi: 125, projects: 32, utilization: 78 },
      { name: 'Manufacturing', spent: 18.7, budget: 20, roi: 138, projects: 15, utilization: 94 },
      { name: 'Marketing', spent: 12.8, budget: 15, roi: 155, projects: 28, utilization: 85 },
      { name: 'HR', spent: 8.2, budget: 10, roi: 112, projects: 12, utilization: 82 },
      { name: 'Finance', spent: 3.8, budget: 5, roi: 98, projects: 8, utilization: 76 }
    ],
    categories: [
      { name: 'Technology', spent: 45.2, percentage: 35.4, trend: 12 },
      { name: 'Infrastructure', spent: 38.7, percentage: 30.3, trend: -5 },
      { name: 'Equipment', spent: 23.1, percentage: 18.1, trend: 8 },
      { name: 'Software', spent: 12.8, percentage: 10.0, trend: 22 },
      { name: 'Other', spent: 7.7, percentage: 6.0, trend: -2 }
    ],
    forecasts: {
      q4: {
        predicted: 32.5,
        confidence: 87,
        factors: ['Seasonal trends', 'Budget cycles', 'Historical patterns']
      },
      yearly: {
        predicted: 145.2,
        confidence: 92,
        variance: -4.8
      }
    }
  };


  return (
    <div className="flex h-[calc(100vh-var(--header-h,64px))] bg-background">
      {/* Main Analytics Dashboard */}
      <div className="flex-1 flex flex-col">
        {/* Analytics Dashboard */}
        {!conversationState && (
          <div className="flex-1 overflow-hidden">
            <div className="h-full px-6 py-4 space-y-6">
              {/* Header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-lg">
                  <BarChart3 className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">Analytics IQ</h2>
                  <p className="text-xs text-muted-foreground">
                    Deep insights and predictive analytics • {analyticsData.summary.projects} active projects
                  </p>
                </div>
              </div>

              {/* Key Metrics Summary */}
              <div className="grid grid-cols-5 gap-2 mb-4">
                <div className="p-2 bg-green-50 dark:bg-green-950/30 rounded-lg border text-center">
                  <div className="text-lg font-semibold text-green-600">{analyticsData.summary.totalSpent}</div>
                  <div className="text-xs text-muted-foreground">Spent</div>
                </div>
                <div className="p-2 bg-blue-50 dark:bg-blue-950/30 rounded-lg border text-center">
                  <div className="text-lg font-semibold text-blue-600">{analyticsData.summary.utilization}%</div>
                  <div className="text-xs text-muted-foreground">Utilized</div>
                </div>
                <div className="p-2 bg-purple-50 dark:bg-purple-950/30 rounded-lg border text-center">
                  <div className="text-lg font-semibold text-purple-600">{analyticsData.summary.avgROI}%</div>
                  <div className="text-xs text-muted-foreground">Avg ROI</div>
                </div>
                <div className="p-2 bg-orange-50 dark:bg-orange-950/30 rounded-lg border text-center">
                  <div className="text-lg font-semibold text-orange-600">{analyticsData.summary.departments}</div>
                  <div className="text-xs text-muted-foreground">Departments</div>
                </div>
                <div className="p-2 bg-yellow-50 dark:bg-yellow-950/30 rounded-lg border text-center">
                  <div className="text-lg font-semibold text-yellow-600">{analyticsData.summary.forecast}</div>
                  <div className="text-xs text-muted-foreground">Q4 Forecast</div>
                </div>
              </div>

              {/* Simple Analytics Table */}
              <div className="flex-1 flex flex-col min-h-0">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-sm font-semibold">Department Performance</h3>
                  <div className="flex gap-2">
                    <select 
                      className="text-xs border rounded px-2 py-1 bg-background"
                      defaultValue="6months"
                    >
                      <option value="3months">Last 3 Months</option>
                      <option value="6months">Last 6 Months</option>
                      <option value="1year">Last Year</option>
                    </select>
                  </div>
                </div>
                
                <div className="flex-1 border rounded-lg overflow-hidden">
                  <div className="bg-muted/50 px-4 py-2 border-b">
                    <div className="grid grid-cols-8 gap-2 text-xs font-medium text-muted-foreground">
                      <span>Department</span>
                      <span>Spent</span>
                      <span>Budget</span>
                      <span>Utilization</span>
                      <span>Projects</span>
                      <span>ROI</span>
                      <span>Trend</span>
                      <span>Status</span>
                    </div>
                  </div>
                  <div className="divide-y max-h-96 overflow-y-auto">
                    {analyticsData.departments.map((dept: any) => (
                      <div 
                        key={dept.name}
                        className="px-4 py-2 hover:bg-muted/30 cursor-pointer transition-colors"
                        onClick={() => {
                          setSelectedMetric(dept);
                          setShowInsights(true);
                          setConversationState({ 
                            message: `Analyze ${dept.name} department performance`,
                            action: 'analyze_department',
                            metric_data: dept
                          });
                        }}
                      >
                        <div className="grid grid-cols-8 gap-2 text-xs items-center">
                          <span className="font-medium">{dept.name}</span>
                          <span className="font-semibold">₹{dept.spent}Cr</span>
                          <span className="text-muted-foreground">₹{dept.budget}Cr</span>
                          <span className={`font-medium ${
                            dept.utilization > 90 ? 'text-red-600' :
                            dept.utilization > 80 ? 'text-orange-600' :
                            'text-green-600'
                          }`}>
                            {dept.utilization}%
                          </span>
                          <span>{dept.projects}</span>
                          <span className={`font-semibold ${
                            dept.roi > 130 ? 'text-green-600' :
                            dept.roi > 110 ? 'text-orange-600' :
                            'text-red-600'
                          }`}>
                            {dept.roi}%
                          </span>
                          <span className="flex items-center justify-center">
                            {dept.roi > 130 ? (
                              <TrendingUp className="h-3 w-3 text-green-600" />
                            ) : dept.roi < 110 ? (
                              <TrendingDown className="h-3 w-3 text-red-600" />
                            ) : (
                              <div className="h-2 w-2 rounded-full bg-blue-600" />
                            )}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-center capitalize inline-block ${
                            dept.utilization > 90 ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                            dept.utilization > 80 ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                            'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          }`}>
                            {dept.utilization > 90 ? 'high' : dept.utilization > 80 ? 'good' : 'healthy'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="mt-3 text-center">
                  <Button
                    size="sm"
                    onClick={() => setConversationState({ action: 'start_analytics' })}
                    className="bg-primary hover:bg-primary/90"
                  >
                    Start Analytics Chat
                  </Button>
                </div>
              </div>
              
              {/* Quick Chat Bar */}
              <div className="border-t pt-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Ask about trends, forecasts, or get insights..."
                    className="flex-1 text-sm border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-primary/20"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                        setConversationState({ message: e.currentTarget.value.trim() });
                        e.currentTarget.value = '';
                      }
                    }}
                  />
                  <button 
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm hover:bg-primary/90 transition-colors"
                    onClick={(e) => {
                      const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                      if (input?.value.trim()) {
                        setConversationState({ message: input.value.trim() });
                        input.value = '';
                      }
                    }}
                  >
                    Ask
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  <div className="text-xs text-muted-foreground mb-1">Try:</div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "Show spending trend for last 6 months",
                      "Which department has highest ROI?",
                      "Predict Q4 budget needs",
                      "Compare YoY performance"
                    ].map((suggestion, idx) => (
                      <button
                        key={idx}
                        onClick={() => setConversationState({ message: suggestion })}
                        className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Active Conversation */}
        {conversationState && (
          <div className="flex-1 overflow-hidden relative">
            <ChatProvider>
              <AnalyticsConversation
                analyticsData={analyticsData}
                onState={(state, id) => {
                  setConversationState(state);
                  if (id) setSessionId(id);
                }}
                onMetricSelect={(metric) => {
                  setSelectedMetric(metric);
                  setShowInsights(true);
                }}
                onBackToDashboard={() => {
                  setConversationState(null);
                  setSelectedMetric(null);
                }}
                seedMessage={conversationState.message || `/start_${conversationState.action || 'analytics'}`}
                initialSessionId={sessionId}
                selectedMetric={conversationState?.metric_data}
              />
            </ChatProvider>
          </div>
        )}
      </div>

      {/* Right Sidebar - Analytics Insights */}
      {showInsights && (
        <div className="w-[50%] min-w-[420px] max-w-[600px] border-l bg-muted/10 flex flex-col">
          {/* Compact Header */}
          <div className="border-b border-border/30">
            <div className="p-3">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <h2 className="text-base font-medium text-foreground truncate">
                    {selectedMetric ? selectedMetric.name : 'Analytics Overview'}
                  </h2>
                  <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                    {selectedMetric ? (
                      <>
                        <span>₹{selectedMetric.spent}Cr spent</span>
                        <span>•</span>
                        <span>{selectedMetric.roi}% ROI</span>
                      </>
                    ) : (
                      <>
                        <span>₹{analyticsData.summary.totalSpent} total</span>
                        <span>•</span>
                        <span>{analyticsData.summary.avgROI}% avg ROI</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="border-b border-border/30 bg-background">
            <div className="flex items-center justify-between px-3 py-1.5">
              <div className="flex items-center">
                <button
                  onClick={() => setActiveTab('metrics')}
                  className={`px-3 py-2 text-sm font-medium transition-all duration-200 border-b-2 ${
                    activeTab === 'metrics' 
                      ? 'text-primary border-primary' 
                      : 'text-muted-foreground border-transparent hover:text-foreground hover:border-border'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <BarChart3 className="h-3.5 w-3.5" />
                    Metrics
                  </span>
                </button>
                
                <button
                  onClick={() => setActiveTab('trends')}
                  className={`px-3 py-2 text-sm font-medium transition-all duration-200 border-b-2 ${
                    activeTab === 'trends' 
                      ? 'text-primary border-primary' 
                      : 'text-muted-foreground border-transparent hover:text-foreground hover:border-border'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <TrendingUp className="h-3.5 w-3.5" />
                    Insights
                  </span>
                </button>
              </div>
              
              <button
                onClick={() => setShowInsights(false)}
                className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted/50 transition-colors flex items-center justify-center"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto">
            {activeTab === 'metrics' ? (
              <div className="p-4 space-y-4">
                {/* Department metrics content */}
                <AnalyticsInsightsPanel 
                  analyticsData={analyticsData}
                  selectedMetric={selectedMetric}
                  sessionId={sessionId}
                />
              </div>
            ) : (
              <div className="p-4 space-y-4">
                {/* Trends and insights content */}
                <AnalyticsInsightsPanel 
                  analyticsData={analyticsData}
                  selectedMetric={selectedMetric}
                  sessionId={sessionId}
                />
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Floating button to reopen insights */}
      {!showInsights && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowInsights(true)}
          className="fixed right-4 top-20 z-50"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          {selectedMetric ? 'Insights' : 'Analytics'}
        </Button>
      )}
    </div>
  );
}

export default function AnalyticsIQPage() {
  return (
    <ProtectedRoute 
      requiredModule="aop_management" 
      requiredAction="read"
      context={{}}
    >
      <AnalyticsIQPageContent />
    </ProtectedRoute>
  );
}