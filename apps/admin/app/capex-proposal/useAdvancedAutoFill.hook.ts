import {
  enhancedCapExAutofill
} from '@/lib/advanced-agent-service';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import { CreateCapexFormData } from './FormCreateProposal';
import { Attachment } from '@synteraiq/design-system';

export const useAdvancedAutoFill = (
  formData: CreateCapexFormData,
  filesProp: Attachment[],
  updateFormData: (data: Partial<any>) => void,
) => {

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
      const files = filesProp.map(att => att.file);
      const autofill_context = formData.autofill_context
      if (!files || !autofill_context) {
        toast('Files and Autofill context are necessary')
        return
      }

      const data = await enhancedCapExAutofill(files, autofill_context, true);

      if (data) {
        updateFormData({
          proposal_number: data?.suggestion?.suggestion?.["Proposal Number"],
          project_name: data?.suggestion?.suggestion?.["Project Name"] || autofill_context.substring(0, 60) + "...",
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
  }, [formData.attachments, formData.autofill_context, updateFormData]);


  return {
    // Legacy compatibility
    handleSmartAutoFill,
    isLoadingAutoFill,

    isStreaming,
    streamingProgress,
    currentStep,
    confidence,
    agentMetrics,

  };
};

