/**
 * Agent Status Widget
 * 
 * Compact agent monitoring widget that can be integrated into existing layouts.
 * Shows system health and agent status without overwhelming the existing UI.
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Activity, AlertCircle, CheckCircle, TrendingUp, Users } from 'lucide-react';
import { advancedAgentService, AgentStatus, SystemMetrics } from '@/lib/advanced-agent-service';
import { env } from '@/config/env';

interface AgentStatusWidgetProps {
  showDetails?: boolean;
  className?: string;
}

export const AgentStatusWidget: React.FC<AgentStatusWidgetProps> = ({
  showDetails = false,
  className = ''
}) => {
  const [agents, setAgents] = useState<AgentStatus[]>([]);
  const [systemMetrics, setSystemMetrics] = useState<SystemMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!env.ENABLE_AGENT_MONITORING) {
      return;
    }

    const loadAgentData = async () => {
      try {
        const [agentStatuses, metricsResponse] = await Promise.all([
          advancedAgentService.getAgentStatus(),
          advancedAgentService.getAgentMetrics()
        ]);
        
        setAgents(agentStatuses);
        setSystemMetrics(metricsResponse.system_metrics);
        setError(null);
      } catch (err) {
        console.warn('Agent monitoring unavailable:', err);
        setError('Agents unavailable');
      } finally {
        setIsLoading(false);
      }
    };

    loadAgentData();
    const interval = setInterval(loadAgentData, 30000); // Refresh every 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  if (!env.ENABLE_AGENT_MONITORING) {
    return null;
  }

  if (isLoading) {
    return (
      <div className={`bg-white rounded-lg border border-gray-200 p-4 ${className}`}>
        <div className="flex items-center gap-3">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-orange-600"></div>
          <span className="text-sm text-gray-600">Loading agents...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-lg border border-gray-200 p-4 ${className}`}>
        <div className="flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-gray-400" />
          <span className="text-sm text-gray-500">{error}</span>
        </div>
      </div>
    );
  }

  const activeAgents = agents.filter(agent => agent.status === 'active').length;
  const totalAgents = agents.length;

  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-4 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-orange-600" />
          <span className="font-medium text-gray-900 text-sm">AI Agents</span>
        </div>
        <div className={`px-2 py-1 rounded-full text-xs font-medium ${
          activeAgents === totalAgents 
            ? 'bg-green-100 text-green-700' 
            : 'bg-yellow-100 text-yellow-700'
        }`}>
          {activeAgents}/{totalAgents} Active
        </div>
      </div>

      {/* System Metrics */}
      {systemMetrics && (
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div className="text-center">
            <div className="text-lg font-semibold text-gray-900">
              {systemMetrics.success_rate.toFixed(1)}%
            </div>
            <div className="text-xs text-gray-500">Success Rate</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-gray-900">
              {systemMetrics.avg_response_time.toFixed(0)}ms
            </div>
            <div className="text-xs text-gray-500">Avg Response</div>
          </div>
        </div>
      )}

      {/* Agent List */}
      {showDetails && (
        <div className="space-y-2">
          {agents.slice(0, 5).map((agent) => (
            <div key={agent.agent_name} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${
                  agent.status === 'active' ? 'bg-green-500' : 'bg-gray-300'
                }`} />
                <span className="text-gray-700">{agent.agent_name}</span>
              </div>
              <span className={`font-medium ${
                agent.status === 'active' ? 'text-green-600' : 'text-gray-400'
              }`}>
                {agent.status}
              </span>
            </div>
          ))}
          
          {agents.length > 5 && (
            <div className="text-xs text-gray-500 text-center pt-2">
              +{agents.length - 5} more agents
            </div>
          )}
        </div>
      )}

      {/* Quick Stats */}
      {!showDetails && systemMetrics && (
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <TrendingUp className="h-3 w-3" />
            <span>{systemMetrics.success_rate.toFixed(1)}% success</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            <span>{activeAgents} active</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentStatusWidget;