import { useState, useCallback } from 'react';
import { useFetchBudgetOverview } from '../api/use-fetch-budget-overview';
import {
  useFetchBudgetInsightsSummary,
  useFetchDepartmentInsights,
  useFetchBudgetTrends,
  useFetchBudgetAlerts
} from '../api/use-fetch-budget-insights';
import { useFetchDepartmentBudgets } from '../api/use-fetch-budget-departments';
import type { AlertSeverity, BudgetStatusLevel, TrendDirection } from '../model/budget-types';

export type ChatMessageType = 'user' | 'assistant' | 'system' | 'error';
export type ChatResponseType = 'text' | 'chart' | 'table' | 'alert' | 'overview';

export interface ChatMessage {
  id: string;
  type: ChatMessageType;
  content: string;
  timestamp: Date;
  responseType?: ChatResponseType;
  data?: any;
  actions?: ChatAction[];
}

export interface ChatAction {
  label: string;
  action: string;
  payload?: any;
}

// Query patterns for natural language processing
const QUERY_PATTERNS = {
  overview: [
    /budget status/i,
    /show.*budget/i,
    /how much.*budget/i,
    /budget overview/i,
    /what.*my budget/i,
    /current budget/i,
  ],
  departments: [
    /department.*spend/i,
    /which department/i,
    /department budget/i,
    /show.*departments/i,
    /department allocation/i,
  ],
  trends: [
    /spending trend/i,
    /budget trend/i,
    /how.*spending/i,
    /spending.*month/i,
    /trend/i,
    /historical/i,
  ],
  alerts: [
    /budget alert/i,
    /any alert/i,
    /warning/i,
    /budget warning/i,
    /critical/i,
    /issues/i,
  ],
  insights: [
    /budget insight/i,
    /recommendation/i,
    /suggest/i,
    /advice/i,
    /analyze/i,
    /insights/i,
  ],
};

export const useBudgetChat = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // Query hooks - we'll enable them conditionally
  const [overviewParams, setOverviewParams] = useState<any>(null);
  const [insightsParams, setInsightsParams] = useState<{ fiscal_year?: string; workspace_id?: string } | null>(null);
  const [deptParams, setDeptParams] = useState<any>(null);
  const [trendsParams, setTrendsParams] = useState<any>(null);
  const [alertsParams, setAlertsParams] = useState<string | null>(null);

  const overviewQuery = useFetchBudgetOverview(overviewParams);
  const insightsQuery = useFetchBudgetInsightsSummary(
    insightsParams?.fiscal_year,
    insightsParams?.workspace_id
  );
  const departmentsQuery = useFetchDepartmentInsights(deptParams);
  const trendsQuery = useFetchBudgetTrends(trendsParams);
  const alertsQuery = useFetchBudgetAlerts(alertsParams || undefined);
  const deptBudgetsQuery = useFetchDepartmentBudgets();

  // Determine query type from user input
  const determineQueryType = (query: string): string | null => {
    const normalizedQuery = query.toLowerCase();

    for (const [type, patterns] of Object.entries(QUERY_PATTERNS)) {
      if (patterns.some(pattern => pattern.test(normalizedQuery))) {
        return type;
      }
    }

    return null;
  };

  // Format currency for display
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Get icon for severity/status
  const getSeverityIcon = (severity: AlertSeverity): string => {
    switch (severity) {
      case 'high': return '🔴';
      case 'medium': return '🟡';
      case 'low': return '🟢';
      default: return '⚪';
    }
  };

  const getStatusIcon = (status: BudgetStatusLevel): string => {
    switch (status) {
      case 'critical': return '🔴';
      case 'warning': return '⚠️';
      case 'normal': return '✅';
      default: return '📊';
    }
  };

  const getTrendIcon = (trend: TrendDirection): string => {
    switch (trend) {
      case 'increasing': return '📈';
      case 'decreasing': return '📉';
      case 'stable': return '➡️';
      default: return '📊';
    }
  };

  // Format responses based on type
  const formatBudgetResponse = (queryType: string, data: any): ChatMessage => {
    const id = `msg-${Date.now()}`;
    const timestamp = new Date();

    switch (queryType) {
      case 'overview':
        if (!data) {
          return {
            id,
            type: 'assistant',
            content: 'Unable to fetch budget overview at this time.',
            timestamp,
            responseType: 'text',
          };
        }
        return {
          id,
          type: 'assistant',
          content: `📊 **Budget Overview**\n\n💰 **Total Budget:** ${data.total_budget_display || formatCurrency(data.total_budget)}\n✅ **Available:** ${data.available_display || formatCurrency(data.available)}\n📊 **Allocated:** ${data.allocated_display || formatCurrency(data.allocated)}\n💳 **Spent:** ${data.spent_display || formatCurrency(data.spent)}\n\n📈 **Utilization:** ${data.utilization_rate}%\n📉 **Spending Rate:** ${data.spending_rate}%\n\n${getStatusIcon(data.status?.level)} **Status:** ${data.status?.message}`,
          timestamp,
          responseType: 'overview',
          data,
          actions: [
            { label: 'View Details', action: 'viewBudgetDetails' },
            { label: 'Department Breakdown', action: 'viewDepartments' },
            { label: 'View Trends', action: 'viewTrends' },
          ],
        };

      case 'alerts':
        if (!data?.alerts?.length) {
          return {
            id,
            type: 'assistant',
            content: '✅ No budget alerts at this time. Everything looks good!',
            timestamp,
            responseType: 'text',
          };
        }
        const alertsContent = data.alerts.map((alert: any) =>
          `${getSeverityIcon(alert.severity)} **${alert.severity.toUpperCase()}:** ${alert.message}`
        ).join('\n');

        return {
          id,
          type: 'assistant',
          content: `⚠️ **Budget Alerts**\n\n${alertsContent}\n\n_Total alerts: ${data.total_alerts}_`,
          timestamp,
          responseType: 'alert',
          data,
          actions: [
            { label: 'View Budget Overview', action: 'viewOverview' },
            { label: 'Configure Alerts', action: 'configureAlerts' },
          ],
        };

      case 'trends':
        if (!data) {
          return {
            id,
            type: 'assistant',
            content: 'Unable to fetch budget trends at this time.',
            timestamp,
            responseType: 'text',
          };
        }
        return {
          id,
          type: 'assistant',
          content: `📈 **Budget Trends - ${data.period}**\n\n💰 **Total Spending:** ${formatCurrency(data.summary?.total_spending || 0)}\n📊 **Monthly Average:** ${formatCurrency(data.summary?.average_monthly || 0)}\n${getTrendIcon(data.summary?.trend_direction)} **Trend:** ${data.summary?.trend_direction}\n\n_Click below to view the trend chart_`,
          timestamp,
          responseType: 'chart',
          data,
          actions: [
            { label: 'View Chart', action: 'viewTrendChart' },
            { label: 'Export Data', action: 'exportTrends' },
          ],
        };

      case 'departments':
        if (!data?.departments?.length) {
          return {
            id,
            type: 'assistant',
            content: 'No department data available.',
            timestamp,
            responseType: 'text',
          };
        }
        const topDepts = data.departments.slice(0, 3);
        const deptContent = topDepts.map((dept: any) =>
          `• **${dept.name}**: ${dept.utilization}% utilized (${getStatusIcon(dept.status)})`
        ).join('\n');

        return {
          id,
          type: 'assistant',
          content: `🏢 **Department Budget Insights**\n\n${deptContent}\n\n📊 **Summary:**\n• Total Departments: ${data.summary?.total_departments}\n• High Utilization: ${data.summary?.high_utilization}\n• Low Utilization: ${data.summary?.low_utilization}`,
          timestamp,
          responseType: 'table',
          data,
          actions: [
            { label: 'View All Departments', action: 'viewAllDepartments' },
            { label: 'Compare Departments', action: 'compareDepartments' },
          ],
        };

      case 'insights':
        if (!data) {
          return {
            id,
            type: 'assistant',
            content: 'Unable to fetch budget insights at this time.',
            timestamp,
            responseType: 'text',
          };
        }
        const recommendations = data.recommendations?.length
          ? '\n\n💡 **Recommendations:**\n' + data.recommendations.map((rec: string) => `• ${rec}`).join('\n')
          : '';

        return {
          id,
          type: 'assistant',
          content: `🔍 **Budget Insights for ${data.fiscal_year}**\n\n📊 **Performance Metrics:**\n• Utilization Rate: ${data.metrics?.utilization_rate}%\n• Spend Rate: ${data.metrics?.spend_rate}%\n• Commitment Coverage: ${data.metrics?.commitment_coverage}%${recommendations}`,
          timestamp,
          responseType: 'overview',
          data,
          actions: [
            { label: 'View Details', action: 'viewInsightDetails' },
            { label: 'Generate Report', action: 'generateReport' },
          ],
        };

      default:
        return {
          id,
          type: 'assistant',
          content: "I'm not sure how to interpret that request. Try asking about budget overview, departments, trends, or alerts.",
          timestamp,
          responseType: 'text',
        };
    }
  };

  // Process user query
  const processQuery = useCallback(async (query: string) => {
    // Add user message
    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      type: 'user',
      content: query,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);
    setIsProcessing(true);

    // Determine query type
    const queryType = determineQueryType(query);

    if (!queryType) {
      const errorMessage: ChatMessage = {
        id: `msg-${Date.now()}-error`,
        type: 'assistant',
        content: "I couldn't understand your query. Try asking about:\n• Budget overview or status\n• Department spending\n• Spending trends\n• Budget alerts\n• Budget insights and recommendations",
        timestamp: new Date(),
        responseType: 'text',
      };
      setMessages(prev => [...prev, errorMessage]);
      setIsProcessing(false);
      return;
    }

    try {
      let responseData = null;

      // Fetch data based on query type
      switch (queryType) {
        case 'overview':
          setOverviewParams({}); // Trigger the query
          await overviewQuery.refetch();
          responseData = overviewQuery.data;
          break;

        case 'alerts':
          setAlertsParams(''); // Trigger the query
          await alertsQuery.refetch();
          responseData = alertsQuery.data;
          break;

        case 'trends':
          setTrendsParams({ months: 6 }); // Default to 6 months
          await trendsQuery.refetch();
          responseData = trendsQuery.data;
          break;

        case 'departments':
          setDeptParams({ limit: 10 });
          await departmentsQuery.refetch();
          responseData = departmentsQuery.data;
          break;

        case 'insights':
          setInsightsParams({});
          await insightsQuery.refetch();
          responseData = insightsQuery.data;
          break;
      }

      // Format and add response
      const response = formatBudgetResponse(queryType, responseData);
      setMessages(prev => [...prev, response]);
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: `msg-${Date.now()}-error`,
        type: 'error',
        content: 'Sorry, I encountered an error while fetching the budget data. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsProcessing(false);
    }
  }, [overviewQuery, alertsQuery, trendsQuery, departmentsQuery, insightsQuery]);

  // Handle quick actions
  const handleAction = useCallback(async (action: string, payload?: any) => {
    switch (action) {
      case 'viewOverview':
        await processQuery('Show budget overview');
        break;
      case 'viewDepartments':
        await processQuery('Show department budgets');
        break;
      case 'viewTrends':
        await processQuery('Show spending trends');
        break;
      case 'viewAlerts':
        await processQuery('Show budget alerts');
        break;
      case 'viewInsights':
        await processQuery('Give me budget insights');
        break;
      default:
        console.log('Action not implemented:', action, payload);
    }
  }, [processQuery]);

  // Clear chat history
  const clearChat = useCallback(() => {
    setMessages([]);
  }, []);

  // Add system message
  const addSystemMessage = useCallback((content: string) => {
    const systemMessage: ChatMessage = {
      id: `msg-${Date.now()}-system`,
      type: 'system',
      content,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, systemMessage]);
  }, []);

  return {
    messages,
    isProcessing,
    processQuery,
    handleAction,
    clearChat,
    addSystemMessage,
  };
};