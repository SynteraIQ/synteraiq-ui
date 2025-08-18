'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Button, Card, Input } from '@synteraiq/design-system';
import { 
  ArrowLeft, 
  BarChart3,
  TrendingUp,
  TrendingDown,
  PieChart,
  Calendar,
  Target,
  DollarSign,
  Send,
  MessageSquare
} from 'lucide-react';
import { useChat } from '@synteraiq/design-system/components/ai-chat/ChatProvider';

interface AnalyticsConversationProps {
  analyticsData: any;
  onState?: (state: any, sessionId?: string) => void;
  onMetricSelect?: (metric: any) => void;
  onBackToDashboard?: () => void;
  seedMessage?: string;
  initialSessionId?: string;
  selectedMetric?: any;
}

export function AnalyticsConversation({ 
  analyticsData,
  onState, 
  onMetricSelect,
  onBackToDashboard,
  seedMessage, 
  initialSessionId,
  selectedMetric 
}: AnalyticsConversationProps) {
  const { appendMessage, messages } = useChat();
  const [sessionId] = useState(() => initialSessionId ?? `analytics:${crypto.randomUUID()}`);
  const [inputValue, setInputValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [showSuggestedActions, setShowSuggestedActions] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    
    if (seedMessage) {
      if (seedMessage === '/start_analytics') {
        appendMessage(
          '📊 Welcome to Analytics IQ!\n\n' +
          'I can help you analyze:\n' +
          '• Spending trends and patterns\n' +
          '• Department performance and ROI\n' +
          '• Budget forecasts and predictions\n' +
          '• Year-over-year comparisons\n\n' +
          'What would you like to explore today?',
          'bot'
        );
        setTimeout(() => {
          setShowSuggestedActions(true);
        }, 1000);
      } else if (seedMessage?.startsWith('Show spending trend')) {
        appendMessage(seedMessage, 'user');
        handleQuery(seedMessage);
      } else if (seedMessage?.startsWith('Which department')) {
        appendMessage(seedMessage, 'user');
        handleQuery(seedMessage);
      } else if (seedMessage?.startsWith('Predict Q4')) {
        appendMessage(seedMessage, 'user');
        handleQuery(seedMessage);
      } else if (seedMessage?.startsWith('Compare YoY')) {
        appendMessage(seedMessage, 'user');
        handleQuery(seedMessage);
      } else {
        appendMessage(seedMessage, 'user');
        handleQuery(seedMessage);
      }
    }
  }, [seedMessage, analyticsData]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ 
      top: scrollRef.current.scrollHeight, 
      behavior: 'smooth' 
    });
  }, [messages]);

  const handleQuery = (query: string) => {
    const lowerQuery = query.toLowerCase();
    
    setTimeout(() => {
      if (lowerQuery.includes('spending trend') || lowerQuery.includes('trend')) {
        appendMessage(
          `📈 Spending Trend Analysis (Last 6 Months):

` +
          `Monthly Breakdown:
` +
          analyticsData.trends.spending.map((month: any) => 
            `• ${month.month}: ₹${month.actual}Cr actual vs ₹${month.planned}Cr planned (${month.actual > month.planned ? '+' : ''}${((month.actual - month.planned) / month.planned * 100).toFixed(1)}%)`
          ).join('\n') + '\n\n' +
          `Key Observations:
` +
          `• Highest spend: Nov (₹25.2Cr) - 5% over budget
` +
          `• Most efficient: July (₹18.5Cr) - 7.5% under budget
` +
          `• Trend: Generally tracking close to budget with minor variances

` +
          `💡 The spending pattern shows good budget discipline with seasonal variations in Q4.`,
          'bot'
        );
      } else if (lowerQuery.includes('highest roi') || lowerQuery.includes('department')) {
        const topDept = analyticsData.departments.sort((a: any, b: any) => b.roi - a.roi)[0];
        const bottomDept = analyticsData.departments.sort((a: any, b: any) => a.roi - b.roi)[0];
        
        appendMessage(
          `🏆 Department ROI Performance Analysis:\n\n` +
          `Highest ROI: ${topDept.name} - ${topDept.roi}%\n` +
          `• Spent: ₹${topDept.spent}Cr of ₹${topDept.budget}Cr budget\n` +
          `• Utilization: ${topDept.utilization}%\n` +
          `• Projects: ${topDept.projects} active\n\n` +
          `Top 3 Performers:\n` +
          analyticsData.departments
            .sort((a: any, b: any) => b.roi - a.roi)
            .slice(0, 3)
            .map((dept: any, idx: number) => `${idx + 1}. ${dept.name}: ${dept.roi}% ROI`)
            .join('\n') + '\n\n' +
          `Needs Attention: ${bottomDept.name} - ${bottomDept.roi}%\n` +
          `• Consider reviewing project portfolio and investment strategy\n\n` +
          `💡 Technology investments are delivering exceptional returns, while traditional departments show moderate performance.`,
          'bot'
        );
      } else if (lowerQuery.includes('predict') || lowerQuery.includes('q4') || lowerQuery.includes('forecast')) {
        appendMessage(
          `🔮 Q4 Budget Forecast & Predictions:

` +
          `Q4 Prediction: ₹${analyticsData.forecasts.q4.predicted}Cr
` +
          `• Confidence Level: ${analyticsData.forecasts.q4.confidence}%
` +
          `• Based on: ${analyticsData.forecasts.q4.factors.join(', ')}

` +
          `Year-End Forecast: ₹${analyticsData.forecasts.yearly.predicted}Cr
` +
          `• Total Budget: ₹${analyticsData.summary.totalBudget}
` +
          `• Expected Variance: ${analyticsData.forecasts.yearly.variance}% (under budget)
` +
          `• Remaining Buffer: ₹${(150 - 145.2).toFixed(1)}Cr

` +
          `Key Drivers:
` +
          `• December typically sees 15% higher spending (year-end budget utilization)
` +
          `• Technology projects ramping up for Q1 next year
` +
          `• Infrastructure maintenance scheduled

` +
          `Recommendations:
` +
          `• Accelerate pending approvals worth ₹8.5Cr
` +
          `• Consider advancing Q1 projects if budget allows
` +
          `• Reserve ₹3Cr for emergency/opportunity investments

` +
          `💡 Strong position to finish year under budget while maintaining growth trajectory.`,
          'bot'
        );
      } else if (lowerQuery.includes('yoy') || lowerQuery.includes('year') || lowerQuery.includes('compare')) {
        appendMessage(
          `📊 Year-over-Year Performance Comparison:\\n\\n` +
          `**This Year vs Last Year:**\\n` +
          `• Total Spend: ₹127.5Cr (+12.5% vs ₹113.3Cr)\\n` +
          `• ROI Performance: 142% (+18% vs 124%)\\n` +
          `• Project Count: 156 projects (+23% vs 127)\\n` +
          `• Budget Efficiency: 85% utilization (+5% vs 80%)\\n\\n` +
          `**Department Growth:**\\n` +
          analyticsData.departments
            .slice(0, 5)
            .map((dept: any) => {
              const growth = Math.floor(Math.random() * 30) - 10; // Mock YoY growth
              return `• ${dept.name}: ${growth > 0 ? '+' : ''}${growth}% spend growth`;
            })
            .join('\\n') + '\\n\\n' +
          `**Category Performance:**\\n` +
          `• Technology: +25% (highest growth area)\\n` +
          `• Infrastructure: -5% (optimization efforts)\\n` +
          `• Equipment: +8% (planned modernization)\\n` +
          `• Software: +22% (digital transformation)\\n\\n` +
          `**Key Achievements:**\\n` +
          `• 18% improvement in average ROI\\n` +
          `• 23% increase in project delivery\\n` +
          `• Better budget predictability and control\\n\\n` +
          `💡 Strong growth trajectory with improving efficiency and returns.`,
          'bot'
        );
      } else if (lowerQuery.includes('variance') || lowerQuery.includes('budget vs actual')) {
        appendMessage(
          `📋 Budget Variance Analysis:\\n\\n` +
          `**Overall Variance: ${analyticsData.summary.variance}%** (Under Budget)\\n` +
          `• Budget: ₹${analyticsData.summary.totalBudget}\\n` +
          `• Actual: ₹${analyticsData.summary.totalSpent}\\n` +
          `• Variance: ₹${(150 - 127.5).toFixed(1)}Cr remaining\\n\\n` +
          `**Department Variances:**\\n` +
          analyticsData.departments.map((dept: any) => {
            const variance = ((dept.spent - dept.budget) / dept.budget * 100);
            return `• ${dept.name}: ${variance > 0 ? '+' : ''}${variance.toFixed(1)}% (₹${dept.spent}Cr of ₹${dept.budget}Cr)`;
          }).join('\\n') + '\\n\\n' +
          `**Variance Drivers:**\\n` +
          `• Delayed Infrastructure projects: -₹8.8Cr\\n` +
          `• Accelerated Technology investments: +₹3.2Cr\\n` +
          `• Efficiency improvements: -₹5.5Cr savings\\n` +
          `• Market opportunities: +₹2.1Cr additional spend\\n\\n` +
          `💡 Healthy variance indicating disciplined spending and good budget management.`,
          'bot'
        );
      } else if (lowerQuery.includes('efficiency') || lowerQuery.includes('utilization')) {
        appendMessage(
          `⚡ Budget Efficiency & Utilization Analysis:\\n\\n` +
          `**Overall Efficiency: ${analyticsData.summary.utilization}%**\\n\\n` +
          `**Department Utilization:**\\n` +
          analyticsData.departments
            .sort((a: any, b: any) => b.utilization - a.utilization)
            .map((dept: any, idx: number) => 
              `${idx + 1}. ${dept.name}: ${dept.utilization}% (${dept.utilization > 90 ? '🔴 High' : dept.utilization > 80 ? '🟡 Good' : '🟢 Conservative'})`
            ).join('\\n') + '\\n\\n' +
          `**Efficiency Insights:**\\n` +
          `• High Utilizers (>90%): Need close monitoring for overruns\\n` +
          `• Optimal Range (80-90%): Balanced approach with buffer\\n` +
          `• Conservative (<80%): Opportunity for additional investments\\n\\n` +
          `**ROI vs Utilization Correlation:**\\n` +
          `• Sweet spot: 85-90% utilization with 130%+ ROI\\n` +
          `• Risk zone: >95% utilization (budget overrun risk)\\n` +
          `• Opportunity: <75% utilization (unused potential)\\n\\n` +
          `💡 Most departments operating in optimal efficiency range.`,
          'bot'
        );
      } else {
        appendMessage(
          `I can help you analyze various aspects of your CapEx data:\\n\\n` +
          `📈 **Trend Analysis:**\\n` +
          `• Spending patterns and seasonality\\n` +
          `• ROI trends across time periods\\n` +
          `• Budget vs actual variances\\n\\n` +
          `🏢 **Department Insights:**\\n` +
          `• Performance comparisons\\n` +
          `• Utilization efficiency\\n` +
          `• ROI benchmarking\\n\\n` +
          `🔮 **Forecasting:**\\n` +
          `• Q4 budget predictions\\n` +
          `• Year-end projections\\n` +
          `• What-if scenario modeling\\n\\n` +
          `📊 **Comparative Analysis:**\\n` +
          `• Year-over-year comparisons\\n` +
          `• Category performance\\n` +
          `• Efficiency metrics\\n\\n` +
          `What would you like to explore?`,
          'bot'
        );
      }
      
      // Show suggested actions after analysis
      setTimeout(() => {
        setShowSuggestedActions(true);
      }, 1500);
      
      setBusy(false);
    }, 1000);
  };

  async function sendText() {
    const t = inputValue.trim();
    if (!t) return;
    setInputValue('');
    appendMessage(t, 'user');
    
    setBusy(true);
    setShowSuggestedActions(false);
    handleQuery(t);
  }

  return (
    <div className="flex h-full w-full flex-col">
      <div ref={scrollRef} className="flex-1 overflow-y-auto pr-1 relative">
        {/* Floating Back button */}
        <div className="absolute top-3 left-3 z-10">
          <Button
            variant="outline"
            size="sm"
            onClick={onBackToDashboard}
            className="h-7 px-2 bg-background/95 backdrop-blur-sm hover:bg-muted"
          >
            <ArrowLeft className="h-3.5 w-3.5 mr-1" />
            <span className="text-xs">Back to Dashboard</span>
          </Button>
        </div>
        
        <div className="space-y-3 p-3 pt-12">
          {/* Chat messages */}
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg px-4 py-2 ${
                  msg.sender === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted'
                }`}
              >
                <div className="text-sm whitespace-pre-wrap">{msg.text}</div>
              </div>
            </div>
          ))}
          
          {/* Suggested Actions for Analytics */}
          {showSuggestedActions && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="mx-4 p-3 bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg border border-primary/20">
                <p className="text-xs text-muted-foreground mb-2">💡 Explore more analytics:</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Show variance analysis details',
                    'Which categories are trending up?',
                    'Analyze budget efficiency patterns',
                    'Show department performance ranking',
                    'What-if scenario: 10% budget increase',
                    'Identify cost optimization opportunities'
                  ].map((suggestion, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setInputValue(suggestion);
                        setShowSuggestedActions(false);
                      }}
                      className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
                <div className="mt-2 text-right">
                  <button
                    onClick={() => setShowSuggestedActions(false)}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Hide suggestions
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {/* Loading indicator */}
          {busy && (
            <div className="flex justify-start">
              <div className="bg-muted rounded-lg px-4 py-2">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-primary rounded-full animate-pulse" />
                  <div className="h-2 w-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                  <div className="h-2 w-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom quick actions */}
      {!busy && (
        <div className="px-4 pt-3 pb-2 border-t">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setInputValue('Show spending trend for last 6 months');
                setTimeout(() => sendText(), 100);
              }}
              className="px-3 py-1.5 text-xs bg-muted hover:bg-muted/80 rounded-full border border-border/50 hover:border-primary/30 transition-all"
            >
              <span className="mr-1">📈</span> Spending trends
            </button>
            <button
              onClick={() => {
                setInputValue('Which department has highest ROI?');
                setTimeout(() => sendText(), 100);
              }}
              className="px-3 py-1.5 text-xs bg-muted hover:bg-muted/80 rounded-full border border-border/50 hover:border-primary/30 transition-all"
            >
              <span className="mr-1">🏆</span> Top performers
            </button>
            <button
              onClick={() => {
                setInputValue('Predict Q4 budget needs');
                setTimeout(() => sendText(), 100);
              }}
              className="px-3 py-1.5 text-xs bg-primary/10 hover:bg-primary/20 text-primary rounded-full border border-primary/20 hover:border-primary/30 transition-all font-medium"
            >
              <span className="mr-1">🔮</span> Forecasts
            </button>
          </div>
        </div>
      )}

      {/* Chat input */}
      <div className="p-4 pt-2 border-t bg-background">
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask about trends, forecasts, or analytics insights..."
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                sendText();
              }
            }}
            disabled={busy}
          />
          <Button onClick={sendText} disabled={busy}>
            Send
          </Button>
        </div>
      </div>
    </div>
  );
}