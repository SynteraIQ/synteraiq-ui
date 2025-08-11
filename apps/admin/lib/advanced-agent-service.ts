/**
 * Advanced Agent Service Adapter
 * 
 * Bridges the existing synteraiq-ui API patterns with the new advanced agent system.
 * Maintains compatibility with existing auth flow and error handling patterns.
 */

import EventSource from 'eventsource';
import { getToken } from './api';
import { env } from '@/config/env';

// Re-export types for convenience
export interface AgentStatus {
  agent_name: string;
  status: 'active' | 'inactive' | 'error';
  capabilities: string[];
  last_used?: string;
}

export interface SystemMetrics {
  uptime: number;
  total_requests: number;
  success_rate: number;
  avg_response_time: number;
  active_agents: number;
  memory_usage: number;
  cpu_usage: number;
}

export interface AgentMetrics {
  agent_name: string;
  total_executions: number;
  success_rate: number;
  avg_processing_time: number;
  avg_confidence: number;
  last_execution?: string;
}

export interface CapExForm {
  project_name?: string;
  estimated_cost?: string | {
    total_estimate?: string;
    currency?: string;
    costs?: any[];
  };
  description?: string | {
    description?: string;
  };
  business_case?: string;
  department?: string;
  timeline_months?: string;
  expected_roi?: string;
  priority?: string;
  project_type?: string;
  proposal_number?: string | {
    proposal_number?: string;
  };
  justification?: {
    justification?: string;
  };
  roi_analysis?: any;
  form_data?: {
    filled_form?: {
      project_type?: string;
      department?: string;
      priority?: string;
      timeline?: string;
      project_name?: string;
      category?: string;
    };
  };
}

export interface StreamingResponse {
  type: 'start' | 'progress' | 'complete' | 'error';
  step?: string;
  description?: string;
  progress?: number;
  data?: any;
  accumulated_data?: CapExForm;
  result?: any;
  error?: string;
  timestamp?: string;
}

export interface CustomWorkflowResult {
  success: boolean;
  workflow_results: Record<string, any>;
  combined_form: CapExForm;
  overall_confidence: number;
  execution_order: string[];
  parallel_execution: boolean;
  errors: Array<{ agent: string; error: string }>;
  timestamp: string;
}

/**
 * Advanced CapEx Agent Service adapted for synteraiq-ui
 */
export class AdvancedCapExAgentService {
  private baseUrl: string;
  private eventSources: Map<string, EventSource> = new Map();

  constructor() {
    // Use existing env configuration
    this.baseUrl = env.API_URL || 'http://localhost:5001';
  }

  // === Basic Agent Operations ===

  /**
   * Get status of all available agents
   */
  async getAgentStatus(): Promise<AgentStatus[]> {
    const token = await getToken();
    const response = await fetch(`${this.baseUrl}/api/v2/capex/agents/status`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response.json();
  }

  /**
   * Get detailed agent performance metrics
   */
  async getAgentMetrics(): Promise<{
    success: boolean;
    metrics: AgentMetrics[];
    system_metrics: SystemMetrics;
    timestamp: string;
  }> {
    const token = await getToken();
    const response = await fetch(`${this.baseUrl}/api/v3/capex/agents/metrics`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response.json();
  }

  /**
   * Process CapEx autofill using native agent system
   * Compatible with existing autofill patterns
   */
  async processCapExAutofill(userContext: string): Promise<{
    success: boolean;
    capex_form: CapExForm;
    processing_time: number;
    overall_confidence: number;
    completed_steps: string[];
    errors: any[];
    timestamp: string;
  }> {
    const token = await getToken();
    const response = await fetch(`${this.baseUrl}/api/v2/capex/auto-fill`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ user_context: userContext })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response.json();
  }

  /**
   * Process CapEx autofill with file uploads using new backend endpoint
   * Compatible with existing file upload patterns
   */
  async processCapExAutofillWithFiles(
    userContext: string, 
    files: File[],
    projectType: string = 'general',
    targetFields?: string[]
  ): Promise<{
    success: boolean;
    capex_form: CapExForm;
    proposal_data: any;
    processing_time: number;
    overall_confidence: number;
    completed_steps: string[];
    confidence_scores: Record<string, number>;
    validation: any;
    errors: any[];
    timestamp: string;
  }> {
    const token = await getToken();
    
    const formData = new FormData();
    
    // Add files
    files.forEach((file) => {
      formData.append('files', file);
    });
    
    // Add other fields
    formData.append('context', userContext);
    formData.append('project_type', projectType);
    
    // Add target fields if specified
    if (targetFields && targetFields.length > 0) {
      formData.append('target_fields', targetFields.join(','));
    } else {
      // Default fields to extract
      formData.append('target_fields', 'name,description,justification,budget_requested,vendor_details,payback_roi,cost_breakdown,priority,department');
    }
    
    const response = await fetch(`${this.baseUrl}/finance/capex/proposals/autofill`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
        // Don't set Content-Type for FormData - browser will set it with boundary
      },
      body: formData
    });
    
    if (!response.ok) {
      const error = await response.text();
      throw new Error(`HTTP ${response.status}: ${error}`);
    }
    
    const result = await response.json();
    
    // Transform the response to match expected format
    return {
      success: result.success,
      capex_form: result.proposal_data || {},
      proposal_data: result.proposal_data || {},
      processing_time: 0, // Not provided by new endpoint
      overall_confidence: result.metadata?.overall_confidence || 0,
      completed_steps: result.metadata?.processing_steps?.map((s: any) => s.step) || [],
      confidence_scores: result.confidence_scores || {},
      validation: result.validation || {},
      errors: result.success ? [] : [{ error: result.message }],
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Process CapEx autofill with file uploads (legacy endpoint)
   * Kept for backward compatibility
   */
  async processCapExAutofillWithFilesLegacy(
    userContext: string, 
    files: File[]
  ): Promise<{
    success: boolean;
    capex_form: CapExForm;
    processing_time: number;
    overall_confidence: number;
    completed_steps: string[];
    errors: any[];
    timestamp: string;
  }> {
    const token = await getToken();
    const formData = new FormData();
    
    // Debug logging
    console.log('processCapExAutofillWithFiles - userContext:', userContext);
    console.log('processCapExAutofillWithFiles - files:', files.length, 'files');
    console.log('processCapExAutofillWithFiles - file names:', files.map(f => f.name));
    
    // Ensure user context meets minimum length requirement (backend requires min 10 chars)
    const safeUserContext = userContext && userContext.length >= 10 ? userContext : 'Please analyze the uploaded files for CapEx proposal details.';
    formData.append('user_context', safeUserContext);
    files.forEach(file => formData.append('files', file));

    const response = await fetch(`${this.baseUrl}/api/agents/capex/autofill`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });
    
    if (!response.ok) {
      // Try to get error details from response
      let errorDetail = response.statusText;
      try {
        const errorData = await response.json();
        errorDetail = errorData.detail || errorData.message || JSON.stringify(errorData);
      } catch (e) {
        // If we can't parse the error response, use statusText
      }
      console.error('Autofill with files error:', errorDetail);
      throw new Error(`HTTP ${response.status}: ${errorDetail}`);
    }
    
    return response.json();
  }

  // === Advanced Features ===

  /**
   * Stream CapEx autofill processing with real-time updates
   */
  streamCapExAutofill(
    userContext: string,
    onProgress: (data: StreamingResponse) => void,
    onComplete: (data: StreamingResponse) => void,
    onError: (error: string) => void
  ): () => void {
    // Create POST request to initiate streaming
    const streamId = `stream-${Date.now()}`;
    
    const initiateStream = async () => {
      try {
        const token = await getToken();
        const response = await fetch(`${this.baseUrl}/api/v3/capex/stream-autofill`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ user_context: userContext })
        });

        if (!response.ok) {
          throw new Error(`Failed to start streaming: ${response.statusText}`);
        }

        // Read the streaming response
        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error('No response body available');
        }

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          
          if (done) break;
          
          buffer += decoder.decode(value, { stream: true });
          
          // Process complete SSE messages
          const lines = buffer.split('\n');
          buffer = lines.pop() || ''; // Keep incomplete line in buffer
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data: StreamingResponse = JSON.parse(line.slice(6));
                
                switch (data.type) {
                  case 'start':
                    onProgress(data);
                    break;
                  case 'progress':
                    onProgress(data);
                    break;
                  case 'complete':
                    onComplete(data);
                    return;
                  case 'error':
                    onError(data.error || 'Unknown streaming error');
                    return;
                }
              } catch (parseError) {
                console.warn('Failed to parse streaming data:', parseError);
              }
            }
          }
        }
      } catch (error) {
        onError(`Streaming error: ${error}`);
      }
    };

    initiateStream();

    // Return cleanup function
    return () => {
      // Cleanup logic if needed
    };
  }

  /**
   * Create and execute custom workflow with specific agents
   */
  async createCustomWorkflow(
    agents: string[],
    userContext: string,
    parallelExecution: boolean = false
  ): Promise<CustomWorkflowResult> {
    const token = await getToken();
    const formData = new FormData();
    agents.forEach(agent => formData.append('agents', agent));
    formData.append('user_context', userContext);
    formData.append('parallel_execution', parallelExecution.toString());

    const response = await fetch(`${this.baseUrl}/api/v3/capex/workflow/custom`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response.json();
  }

  /**
   * Test individual agent with specific input
   */
  async testAgent(
    agentName: string,
    testInput: Record<string, any>,
    iterations: number = 1
  ): Promise<{
    success: boolean;
    agent_name: string;
    test_summary: {
      total_tests: number;
      successful_tests: number;
      success_rate: number;
      avg_processing_time: number;
      avg_confidence: number;
    };
    detailed_results: any[];
    timestamp: string;
  }> {
    const token = await getToken();
    const response = await fetch(`${this.baseUrl}/api/v3/capex/agents/${agentName}/test`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ ...testInput, iterations })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response.json();
  }

  /**
   * Get health status of the agent system
   */
  async getSystemHealth(): Promise<{
    status: string;
    service: string;
    agents_registered: number;
    capabilities_available: number;
    response_time_ms: number;
    timestamp: string;
    version: string;
  }> {
    const token = await getToken();
    const response = await fetch(`${this.baseUrl}/api/v2/capex/health`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response.json();
  }

  /**
   * Close all active event streams
   */
  closeAllStreams(): void {
    this.eventSources.forEach(eventSource => eventSource.close());
    this.eventSources.clear();
  }
}

// Export singleton instance
export const advancedAgentService = new AdvancedCapExAgentService();

// === Compatibility Layer for Existing Patterns ===

/**
 * Enhanced autofill function that maintains compatibility with existing usage
 * but adds support for the new agent system
 */
export interface EnhancedAutofillResult {
  // Legacy format for backward compatibility
  files_processed: number;
  text_extracted: boolean;
  suggestion: {
    suggestion: {
      Description?: string;
      "Cost Details"?: string;
      Justification?: string;
      "Project Type"?: string;
      Roi?: string;
      Department?: string;
      Priority?: string;
      Timeline?: string;
      "Proposal Number"?: string;
      raw?: string;
      [key: string]: string | undefined;
    }
  };
  
  // New agent-specific data
  agent_data?: {
    overall_confidence: number;
    processing_time: number;
    completed_steps: string[];
    agent_results: Record<string, any>;
  };
}

/**
 * Process CapEx autofill using the new backend endpoint
 * This is the main function to use for autofill
 */
export async function processCapExAutofill(
  files: File[],
  context: string,
  projectType: string = 'general',
  targetFields?: string[]
): Promise<{
  success: boolean;
  proposal_data: any;
  confidence_scores: Record<string, number>;
  validation: any;
  metadata: any;
}> {
  const service = new AdvancedCapExAgentService();
  
  try {
    const result = await service.processCapExAutofillWithFiles(
      context,
      files,
      projectType,
      targetFields
    );
    
    return {
      success: result.success,
      proposal_data: result.proposal_data,
      confidence_scores: result.confidence_scores,
      validation: result.validation,
      metadata: {
        overall_confidence: result.overall_confidence,
        processing_steps: result.completed_steps,
        timestamp: result.timestamp
      }
    };
  } catch (error) {
    console.error('CapEx autofill error:', error);
    return {
      success: false,
      proposal_data: {},
      confidence_scores: {},
      validation: { is_valid: false, errors: [error] },
      metadata: { overall_confidence: 0 }
    };
  }
}

/**
 * Enhanced autofill function compatible with existing useHandleSmartAutoFill hook
 */
export async function enhancedCapExAutofill(
  files: File[],
  context: string,
  useAgentSystem: boolean = true
): Promise<EnhancedAutofillResult> {
  try {
    if (useAgentSystem) {
      // Use new backend autofill endpoint
      const result = files.length > 0 
        ? await advancedAgentService.processCapExAutofillWithFiles(context, files)
        : await advancedAgentService.processCapExAutofill(context);

      if (result.success) {
        console.log('Backend response:', result);
        // Transform to legacy format for compatibility
        return {
          files_processed: files.length,
          text_extracted: true,
          suggestion: {
            suggestion: {
              Description: (typeof result.capex_form.description === 'object' ? result.capex_form.description?.description : result.capex_form.description) || '',
              "Cost Details": (() => {
                const estimatedCost = result.capex_form.estimated_cost;
                if (estimatedCost && typeof estimatedCost === 'object') {
                  return JSON.stringify({
                    estimated_cost: estimatedCost.total_estimate,
                    currency: estimatedCost.currency || 'USD',
                    costs: estimatedCost.costs || [],
                    basis: 'AI estimated based on project context'
                  }, null, 2);
                } else if (estimatedCost) {
                  return estimatedCost;
                }
                return '';
              })(),
              Justification: result.capex_form.justification?.justification || '',
              "Project Type": result.capex_form.form_data?.filled_form?.project_type || 'General',
              Roi: result.capex_form.roi_analysis ? JSON.stringify(result.capex_form.roi_analysis) : '',
              Department: result.capex_form.form_data?.filled_form?.department || '',
              Priority: result.capex_form.form_data?.filled_form?.priority || 'Medium',
              Timeline: result.capex_form.form_data?.filled_form?.timeline || '',
              "Proposal Number": (typeof result.capex_form.proposal_number === 'object' ? result.capex_form.proposal_number?.proposal_number : result.capex_form.proposal_number) || '',
              "Project Name": result.capex_form.form_data?.filled_form?.project_name || '',
              Category: result.capex_form.form_data?.filled_form?.category || ''
            }
          },
          agent_data: {
            overall_confidence: result.overall_confidence,
            processing_time: result.processing_time,
            completed_steps: result.completed_steps,
            agent_results: {}
          }
        };
      }
    }

    // Fallback to legacy system
    const token = await getToken();
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    formData.append('user_context', context);

    const response = await fetch(`${env.API_URL}/api/agents/capex/autofill`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    if (!response.ok) {
      throw new Error('Failed to fetch smart auto-fill');
    }

    return response.json();
  } catch (error) {
    console.error('Enhanced autofill error:', error);
    throw error;
  }
}

export default AdvancedCapExAgentService;