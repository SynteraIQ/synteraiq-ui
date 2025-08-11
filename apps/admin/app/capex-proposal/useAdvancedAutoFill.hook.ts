import {
  processCapExAutofill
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

  // Autofill using new backend endpoint
  const handleSmartAutoFill = useCallback(async () => {
    console.log('Starting autofill with:', {
      filesProp,
      formData
    });
    
    setIsLoadingAutoFill(true);
    try {
      // Ensure filesProp is an array
      const attachmentsList = Array.isArray(filesProp) ? filesProp : [];
      
      // Filter out attachments without files and extract the File objects
      const files = attachmentsList
        .filter(att => att && att.file && att.file instanceof File)
        .map(att => att.file as File);
      
      const autofill_context = formData.autofill_context || '';
      
      console.log('Autofill Debug:', {
        attachmentsCount: attachmentsList.length,
        filesExtracted: files.length,
        attachments: attachmentsList,
        fileNames: files.map(f => f.name),
        context: autofill_context
      });
      
      // Allow autofill with just context if no files are uploaded
      if (files.length === 0 && !autofill_context) {
        toast.warning('Please upload documents or provide context for autofill');
        setIsLoadingAutoFill(false);
        return;
      }

      // Determine project type from context or category
      const projectType = formData.category === 'budgeted' ? 'infrastructure' : 'general';
      
      // If no files but has context, create a text file from context
      let processFiles = files;
      if (files.length === 0 && autofill_context) {
        const contextBlob = new Blob([autofill_context], { type: 'text/plain' });
        const contextFile = new File([contextBlob], 'context.txt', { type: 'text/plain' });
        processFiles = [contextFile];
        console.log('Created context file from autofill_context');
      }
      
      // Call the new backend endpoint
      const result = await processCapExAutofill(
        processFiles, 
        autofill_context,
        projectType,
        // Target fields to extract
        ['name', 'description', 'justification', 'budget_requested', 'vendor_details', 'payback_roi', 'cost_breakdown', 'priority', 'department']
      );

      if (result.success && result.proposal_data) {
        // Map the extracted data to form fields
        const extractedData: any = {
          name: result.proposal_data.name || '',
          description: result.proposal_data.description || '',
          justification: result.proposal_data.justification || '',
          budget_requested: result.proposal_data.budget_requested || 0,
          payback_roi: result.proposal_data.payback_roi || '',
          priority: result.proposal_data.priority || 'medium',
          department: result.proposal_data.department || '',
        };
        
        // Handle vendor details
        if (result.proposal_data.vendor_details) {
          extractedData.vendor_details = result.proposal_data.vendor_details;
        }
        
        // Handle cost breakdown
        if (result.proposal_data.cost_breakdown) {
          extractedData.cost_breakdown = result.proposal_data.cost_breakdown;
        }
        
        // Update form with extracted data
        updateFormData(extractedData);

        // Set confidence and metrics
        if (result.metadata) {
          setConfidence(result.metadata.overall_confidence || 0);
          setAgentMetrics(result.metadata);
        }
        
        // Show success message with confidence
        const confidencePercent = ((result.metadata?.overall_confidence || 0) * 100).toFixed(1);
        const fieldsExtracted = Object.keys(result.proposal_data).length;
        
        toast.success(
          `Successfully extracted ${fieldsExtracted} fields with ${confidencePercent}% confidence`,
          {
            description: result.validation?.warnings?.length > 0 
              ? `Warnings: ${result.validation.warnings.join(', ')}`
              : undefined
          }
        );
        
        // Show confidence scores for individual fields
        if (result.confidence_scores) {
          console.log('Field confidence scores:', result.confidence_scores);
        }
      } else {
        toast.error('Could not extract data from documents', {
          description: result.validation?.missing_fields?.length > 0
            ? `Missing fields: ${result.validation.missing_fields.join(', ')}`
            : 'Please check your documents and try again'
        });
      }
    } catch (error: any) {
      console.error('AutoFill error:', error);
      toast.error('AutoFill failed', {
        description: error?.message || 'Please try again'
      });
    } finally {
      setIsLoadingAutoFill(false);
    }
  }, [filesProp, formData.autofill_context, formData.category, updateFormData]);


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

