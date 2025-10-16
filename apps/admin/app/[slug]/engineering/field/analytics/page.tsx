'use client';

import React, { useState } from 'react';
import { Button, ChatProvider, Card, StatsCard, getPlaybookColors } from '@synteraiq/design-system';
import { BarChart3, MapPin, TrendingUp, TrendingDown, X, ChevronLeft, MessageSquare, Timer, ShieldCheck, CheckCircle2 } from 'lucide-react';

function FieldAnalyticsPageContent() {
  const [conversationState, setConversationState] = useState<any>(null);
  const [showInsights, setShowInsights] = useState(true);
  const [activeTab, setActiveTab] = useState<'metrics' | 'trends'>('metrics');
  const [selectedMetric, setSelectedMetric] = useState<any>(null);
  const [sessionId, setSessionId] = useState<string>(`field-analytics:${crypto.randomUUID()}`);

  // Minimal mock analytics for FieldIQ
  const analyticsData = {
    summary: {
      tickets: 248,
      resolved: 221,
      avgResolutionHrs: 5.6,
      successRate: 92,
      highSeverityOpen: 7,
    },
    sites: [
      { name: 'Plant A', active: 23, resolved: 20, sla: 96, mttr: 4.8 },
      { name: 'Plant B', active: 18, resolved: 16, sla: 91, mttr: 6.1 },
      { name: 'Site C', active: 12, resolved: 11, sla: 94, mttr: 5.2 },
    ],
    trends: {
      weekly: [
        { week: 'W27', opened: 66, closed: 61 },
        { week: 'W28', opened: 58, closed: 55 },
        { week: 'W29', opened: 72, closed: 69 },
      ],
    },
  };

  const colors = getPlaybookColors('field');

  return (
    <div className="flex h-[calc(100vh-var(--header-h,64px))] bg-background">
      <div className="flex-1 flex flex-col">
        {!conversationState && (
          <div className="flex-1 overflow-hidden">
            <div className="h-full px-6 py-4 space-y-6">
              {/* Header */}
              <div className="flex items-center gap-3 mb-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg" style={{ backgroundColor: `${colors.hex}20` }}>
                  <MapPin className="h-4 w-4" style={{ color: colors.hex }} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold" style={{ color: colors.hex }}>AI Field Engineer Insights</h2>
                  <p className="text-xs text-muted-foreground">
                    Live field operations metrics • {analyticsData.summary.tickets} tickets tracked
                  </p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2">
                <Card
                  className="p-3 flex items-start gap-3 cursor-pointer hover:shadow"
                  onClick={() => setConversationState({ action: 'start_analytics' })}
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-muted/60">
                    <MessageSquare className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-sm font-medium">Start Analytics Chat</div>
                    <div className="text-xs text-muted-foreground">Ask about MTTR, SLA, or site trends</div>
                  </div>
                </Card>
              </div>

              {/* Summary cards */}
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                <StatsCard title="Resolved" value={analyticsData.summary.resolved} icon={<CheckCircle2 />} variant="green" size="sm" />
                <StatsCard title="MTTR" value={`${analyticsData.summary.avgResolutionHrs}h`} icon={<Timer />} variant="blue" size="sm" />
                <StatsCard title="Success" value={`${analyticsData.summary.successRate}%`} icon={<ShieldCheck />} variant="purple" size="sm" />
                <StatsCard title="Tickets" value={analyticsData.summary.tickets} icon={<MessageSquare />} variant="orange" size="sm" />
                <StatsCard title="High Sev Open" value={analyticsData.summary.highSeverityOpen} icon={<TrendingDown />} variant="red" size="sm" />
              </div>

              {/* Sites table */}
              <div className="flex-1 flex flex-col min-h-0">
                <div className="flex justify-between items-center mt-4 mb-2">
                  <h3 className="text-sm font-semibold">Site Performance</h3>
                </div>

                <div className="flex-1 border rounded-lg overflow-hidden">
                  <div className="bg-muted/50 px-4 py-2 border-b">
                    <div className="grid grid-cols-6 gap-2 text-xs font-medium text-muted-foreground">
                      <span>Site</span>
                      <span>Active</span>
                      <span>Resolved</span>
                      <span>SLA</span>
                      <span>MTTR</span>
                      <span>Trend</span>
                    </div>
                  </div>
                  <div className="divide-y max-h-96 overflow-y-auto">
                    {analyticsData.sites.map((site: any) => (
                      <div
                        key={site.name}
                        className="px-4 py-2 hover:bg-muted/30 cursor-pointer transition-colors"
                        onClick={() => {
                          setSelectedMetric(site);
                          setShowInsights(true);
                          setConversationState({
                            message: `Analyze ${site.name} site performance`,
                            action: 'analyze_site',
                            metric_data: site,
                          });
                        }}
                      >
                        <div className="grid grid-cols-6 gap-2 text-xs items-center">
                          <span className="font-medium">{site.name}</span>
                          <span>{site.active}</span>
                          <span className="font-semibold">{site.resolved}</span>
                          <span className={`font-medium ${site.sla >= 95 ? 'text-green-600' : 'text-orange-600'}`}>{site.sla}%</span>
                          <span>{site.mttr}h</span>
                          <span className="flex items-center justify-center">
                            {site.sla >= 95 ? (
                              <TrendingUp className="h-3 w-3 text-green-600" />
                            ) : (
                              <TrendingDown className="h-3 w-3 text-orange-600" />
                            )}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3 text-center">
                  <Button size="sm" onClick={() => setConversationState({ action: 'start_analytics' })}>
                    Start Analytics Chat
                  </Button>
                </div>
              </div>

              {/* Quick chat bar */}
              <div className="border-t pt-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Ask about MTTR, SLA, site trends..."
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
              </div>
            </div>
          </div>
        )}

        {conversationState && (
          <div className="flex-1 overflow-hidden relative">
            <ChatProvider>
              {/* Placeholder: reuse chat shell for analytics conversations */}
              <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
                Analytics chat coming soon...
              </div>
            </ChatProvider>
          </div>
        )}
      </div>

      {showInsights && (
        <div className="w-[50%] min-w-[420px] max-w-[600px] border-l bg-muted/10 flex flex-col">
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
                        <span>SLA: {selectedMetric.sla}%</span>
                        <span>•</span>
                        <span>MTTR: {selectedMetric.mttr}h</span>
                      </>
                    ) : (
                      <>
                        <span>Resolved: {analyticsData.summary.resolved}</span>
                        <span>•</span>
                        <span>Success: {analyticsData.summary.successRate}%</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tab nav */}
          <div className="border-b border-border/30 bg-background">
            <div className="flex items-center justify-between px-3 py-1.5">
              <div className="flex items-center">
                <button
                  onClick={() => setActiveTab('metrics')}
                  className={`px-3 py-2 text-sm font-medium transition-all duration-200 border-b-2 ${activeTab === 'metrics'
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
                  className={`px-3 py-2 text-sm font-medium transition-all duration-200 border-b-2 ${activeTab === 'trends'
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

          {/* Tab content (placeholder for now) */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-4 text-xs text-muted-foreground">
              {activeTab === 'metrics' ? 'Metrics panel coming soon...' : 'Insights panel coming soon...'}
            </div>
          </div>
        </div>
      )}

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

export default FieldAnalyticsPageContent;


