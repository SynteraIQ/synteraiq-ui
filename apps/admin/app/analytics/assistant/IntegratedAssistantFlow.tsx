'use client';

import React from 'react';
import IntegratedAssistant from '../../../shared/components/IntegratedAssistant';
import { TrendingUp, BarChart3, PieChart } from 'lucide-react';

// Analytics-specific flow options (limited to 3)
const analyticsFlowOptions = [
  {
    id: 'project-metrics',
    title: 'Project Metrics',
    description: 'View project performance data',
    icon: <BarChart3 />,
    gradient: 'bg-gradient-to-br from-purple-400 to-purple-600',
    href: '#project-metrics'
  },
  {
    id: 'budget-analysis',
    title: 'Budget Analysis',
    description: 'Analyze budget utilization',
    icon: <PieChart />,
    gradient: 'bg-gradient-to-br from-blue-400 to-blue-600',
    href: '#budget-analysis'
  },
  {
    id: 'trend-insights',
    title: 'Trend Insights',
    description: 'Explore trends and patterns',
    icon: <TrendingUp />,
    gradient: 'bg-gradient-to-br from-green-400 to-green-600',
    href: '#trends'
  }
];

const analyticsMockResponses = {
  // Exact matches for action buttons
  'Project Metrics': 'Your project metrics show strong performance:\n• 5 active projects across 3 departments\n• 100% on-time delivery rate\n• Average project completion: 72%\n• Cloud Infrastructure (71.1% budget used)\n• Manufacturing Equipment (80% budget used)',
  'Budget Analysis': 'Budget Analysis Summary:\n• Total Budget: ₹1,200,000\n• Spent: ₹850,000 (70.8%)\n• Remaining: ₹350,000\n• IT Dept: ₹650,000 (highest)\n• Operations: ₹350,000\n• Marketing: ₹200,000',
  'Trend Insights': 'Key trends identified:\n• Monthly spending increased 55% (Apr-Jun)\n• Project approvals maintaining 1.5 day average\n• Budget utilization trending toward 85% by Q4\n• All departments within allocated budgets',
  
  // Suggested action responses
  'Show department breakdown': 'Department Budget Breakdown:\n\n📊 IT Department\n• Budget: ₹800,000\n• Spent: ₹650,000 (81.25%)\n• Projects: 2 active, 1 completed\n\n🏭 Operations\n• Budget: ₹500,000\n• Spent: ₹350,000 (70%)\n• Projects: 1 active, 1 planned\n\n📱 Marketing\n• Budget: ₹300,000\n• Spent: ₹200,000 (66.67%)\n• Projects: 1 active',
  'Compare to last month': 'Month-over-Month Comparison:\n\n📈 Current Month (June)\n• Spending: ₹280,000\n• Projects Started: 1\n• Approvals: 2\n\n📊 Previous Month (May)\n• Spending: ₹220,000\n• Projects Started: 2\n• Approvals: 3\n\n🔍 Change: +27.3% spending increase',
  'View forecast': 'Budget Forecast (Next 3 Months):\n\n📅 July: ₹320,000 projected\n📅 August: ₹340,000 projected\n📅 September: ₹310,000 projected\n\n⚠️ At current rate, 85% utilization by Q4\n💡 Recommendation: Review Q4 project pipeline',
  'Show delayed projects': 'No delayed projects found! 🎉\n\nAll projects are on schedule:\n• Cloud Infrastructure: 75% complete (on track)\n• Manufacturing Equipment: 68% complete (on track)\n• Marketing Platform: 100% complete ✓',
  'View by department': 'Projects by Department:\n\n🖥️ IT (2 projects)\n• Cloud Infrastructure Upgrade\n• Security Enhancement\n\n🏭 Operations (1 project)\n• Manufacturing Equipment\n\n📱 Marketing (1 project)\n• Digital Marketing Platform ✓',
  'Export report': 'Report export initiated! 📊\n\nYour analytics report will include:\n• Executive summary\n• Project status details\n• Budget utilization charts\n• Trend analysis\n• Recommendations\n\n📧 Report will be sent to your email shortly.',
  
  // Default action responses
  'Tell me more': 'Here are additional insights:\n\n🎯 Key Achievements\n• 0 budget overruns this quarter\n• 15% faster approval times vs Q1\n• All projects meeting milestones\n\n📊 Areas to Watch\n• IT dept at 81% budget utilization\n• 2 large projects starting Q4\n• Resource allocation for year-end',
  'Show details': 'Detailed Analytics Overview:\n\n📈 Performance Metrics\n• ROI: Average 23% across projects\n• Time to approval: 1.5 days (↓ from 2.8)\n• Budget accuracy: 94%\n\n💼 Stakeholder Satisfaction\n• Finance: 95% approval rate\n• Departments: 4.8/5 satisfaction\n• Vendors: On-time payment 100%',
  'What else can you do?': 'I can help you with:\n\n📊 Analytics & Reporting\n• Custom date range analysis\n• Department comparisons\n• ROI calculations\n• Trend predictions\n\n📈 Performance Tracking\n• Project milestone monitoring\n• Budget burn rate analysis\n• Approval workflow metrics\n\n🔍 Deep Dives\n• Vendor spend analysis\n• Category-wise breakdowns\n• Historical comparisons',
  
  // Keyword matches for typed messages
  'project': 'Your project metrics show strong performance:\n• 5 active projects across 3 departments\n• 100% on-time delivery rate\n• Average project completion: 72%\n• Cloud Infrastructure (71.1% budget used)\n• Manufacturing Equipment (80% budget used)',
  'budget': 'Budget Analysis Summary:\n• Total Budget: ₹1,200,000\n• Spent: ₹850,000 (70.8%)\n• Remaining: ₹350,000\n• IT Dept: ₹650,000 (highest)\n• Operations: ₹350,000\n• Marketing: ₹200,000',
  'trend': 'Key trends identified:\n• Monthly spending increased 55% (Apr-Jun)\n• Project approvals maintaining 1.5 day average\n• Budget utilization trending toward 85% by Q4\n• All departments within allocated budgets',
  'help': 'I can help you with:\n• Budget analysis and utilization\n• Project status and metrics\n• Spending trends and patterns\n• Approval workflows and timing\n• Department-wise breakdowns\n\nWhat would you like to explore?'
};

export default function IntegratedAssistantFlow() {
  return (
    <IntegratedAssistant
      apiUrl="/api/chat/analytics"
      placeholder="Ask about metrics, trends, or insights..."
      gradient="from-purple-500 to-purple-600"
      flowOptions={analyticsFlowOptions}
      showInitialActions={true}
      useMockData={true}
      mockResponses={analyticsMockResponses}
      pageContext="analytics"
    />
  );
}