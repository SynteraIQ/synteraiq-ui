/**
 * Enhanced AutoFill Hook
 * 
 * Extends the existing useHandleSmartAutoFill with advanced agent capabilities
 * while maintaining backward compatibility with the current form update patterns.
 */

import { useState, useCallback } from 'react';
import { Attachment } from '@synteraiq/design-system';
import { toast } from 'sonner';
import { env } from '@/config/env';
import { 
  advancedAgentService, 
  enhancedCapExAutofill, 
  EnhancedAutofillResult,
  StreamingResponse 
} from '@/lib/advanced-agent-service';

interface UseAdvancedAutoFillOptions {
  enableStreaming?: boolean;
  enableAgentSystem?: boolean;
  fallbackToLegacy?: boolean;
}

export const useAdvancedAutoFill = (
  attachments: Attachment[], 
  autofillContext: string, 
  updateFormData: (data: any) => void,
  options: UseAdvancedAutoFillOptions = {}
) => {
  const {
    enableStreaming = env.ENABLE_STREAMING_AUTOFILL || false,
    enableAgentSystem = env.ENABLE_ADVANCED_AGENTS || false,
    fallbackToLegacy = true
  } = options;

  const [isLoadingAutoFill, setIsLoadingAutoFill] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingProgress, setStreamingProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');
  const [confidence, setConfidence] = useState(0);
  const [agentMetrics, setAgentMetrics] = useState<any>(null);

  // Legacy autofill (maintains exact compatibility)
  const handleSmartAutoFill = useCallback(async () => {
    setIsLoadingAutoFill(true);
    try {
      const files = attachments.map(att => att.file);
      const data = await enhancedCapExAutofill(files, autofillContext, enableAgentSystem);
      
      if (data) {
        updateFormData({
          proposal_number: data?.suggestion?.suggestion?.["Proposal Number"],
          project_name: data?.suggestion?.suggestion?.["Project Name"] || autofillContext.substring(0, 60) + "...",
          description: data?.suggestion?.suggestion?.Description,
          business_case: data?.suggestion?.suggestion?.Justification,
          cost_details: data?.suggestion?.suggestion?.["Cost Details"],
          estimated_cost: (() => {
            // Try to extract estimated cost from cost details JSON
            const costDetails = data?.suggestion?.suggestion?.["Cost Details"];
            if (costDetails) {
              try {
                const parsed = JSON.parse(costDetails);
                return parsed.estimated_cost || "";
              } catch {
                return costDetails; // Return as-is if not JSON
              }
            }
            return "";
          })(),
          expected_roi: data?.suggestion?.suggestion?.Roi,
          department: data?.suggestion?.suggestion?.Department,
          priority: data?.suggestion?.suggestion?.Priority,
          timeline_months: data?.suggestion?.suggestion?.Timeline,
          project_type: data?.suggestion?.suggestion?.["Project Type"],
          category: data?.suggestion?.suggestion?.Category || ""
        });

        // Show enhanced feedback if agent data available
        if (data.agent_data) {
          setConfidence(data.agent_data.overall_confidence);
          setAgentMetrics(data.agent_data);
          toast.success(`Form auto-filled with ${(data.agent_data.overall_confidence * 100).toFixed(1)}% confidence`);
        } else {
          toast.success('Form auto-filled successfully');
        }
      } else {
        toast.error('Could not smart auto-fill');
      }
    } catch (error) {
      console.error('AutoFill error:', error);
      toast.error('AutoFill failed');
    } finally {
      setIsLoadingAutoFill(false);
    }
  }, [attachments, autofillContext, updateFormData, enableAgentSystem]);

  // Advanced streaming autofill
  const handleStreamingAutoFill = useCallback(async () => {
    if (!enableStreaming || !enableAgentSystem) {
      return handleSmartAutoFill();
    }

    setIsStreaming(true);
    setStreamingProgress(0);
    setCurrentStep('Initializing...');
    
    try {
      const files = attachments.map(att => att.file);
      const context = files.length > 0 
        ? `${autofillContext} (with ${files.length} uploaded files)`
        : autofillContext;

      const cleanup = advancedAgentService.streamCapExAutofill(
        context,
        // onProgress
        (data: StreamingResponse) => {
          if (data.type === 'progress') {
            setStreamingProgress(data.progress || 0);
            setCurrentStep(data.description || data.step || '');
            
            // Update form data incrementally if available
            if (data.accumulated_data) {
              updateFormData({
                proposal_number: data.accumulated_data.proposal_number,
                project_name: data.accumulated_data.project_name,
                description: data.accumulated_data.description,
                business_case: data.accumulated_data.business_case,
                cost_details: data.accumulated_data.estimated_cost,
                expected_roi: data.accumulated_data.expected_roi,
                department: data.accumulated_data.department,
                priority: data.accumulated_data.priority,
              });
            }
          }
        },
        // onComplete
        (data: StreamingResponse) => {
          setIsStreaming(false);
          setStreamingProgress(1);
          setCurrentStep('Complete');
          
          if (data.result?.capex_form) {
            const form = data.result.capex_form;
            updateFormData({
              proposal_number: form.proposal_number,
              project_name: form.project_name,
              description: form.description,
              business_case: form.business_case,
              cost_details: form.estimated_cost,
              expected_roi: form.expected_roi,
              department: form.department,
              priority: form.priority,
            });

            setConfidence(data.result.overall_confidence || 0);
            toast.success(`Streaming complete! Confidence: ${((data.result.overall_confidence || 0) * 100).toFixed(1)}%`);
          }
        },
        // onError
        (error: string) => {
          setIsStreaming(false);
          console.error('Streaming error:', error);
          
          if (fallbackToLegacy) {
            toast.warning('Streaming failed, falling back to standard autofill...');
            handleSmartAutoFill();
          } else {
            toast.error('Streaming autofill failed');
          }
        }
      );

      return cleanup;
    } catch (error) {
      setIsStreaming(false);
      console.error('Streaming setup error:', error);
      
      if (fallbackToLegacy) {
        toast.warning('Streaming unavailable, using standard autofill...');
        handleSmartAutoFill();
      } else {
        toast.error('AutoFill failed');
      }
    }
  }, [attachments, autofillContext, updateFormData, enableStreaming, enableAgentSystem, fallbackToLegacy, handleSmartAutoFill]);

  // Enhanced autofill with mode selection
  const handleEnhancedAutoFill = useCallback(async () => {
    if (enableStreaming && enableAgentSystem) {
      return handleStreamingAutoFill();
    } else if (enableAgentSystem) {
      return handleSmartAutoFill();
    } else {
      return handleSmartAutoFill();
    }
  }, [enableStreaming, enableAgentSystem, handleStreamingAutoFill, handleSmartAutoFill]);

  return {
    // Legacy compatibility
    handleSmartAutoFill,
    isLoadingAutoFill,
    
    // Enhanced features
    handleStreamingAutoFill,
    handleEnhancedAutoFill,
    isStreaming,
    streamingProgress,
    currentStep,
    confidence,
    agentMetrics,
    
    // Feature flags
    canStream: enableStreaming && enableAgentSystem,
    canUseAgents: enableAgentSystem,
  };
};

// Export legacy hook for backward compatibility
export const useHandleSmartAutoFill = (
  attachments: Attachment[], 
  autofillContext: string, 
  updateFormData: (data: any) => void
) => {
  const { handleSmartAutoFill, isLoadingAutoFill } = useAdvancedAutoFill(
    attachments, 
    autofillContext, 
    updateFormData,
    { enableAgentSystem: false, enableStreaming: false }
  );
  
  return { handleSmartAutoFill, isLoadingAutoFill };
};