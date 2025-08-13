import { useState, useCallback } from 'react';

export interface ProposalFormData {
  category: 'budgeted' | 'unbudgeted';
  projectName: string;
  description: string;
  budgetAmount: string;
  roi: string;
  timeline: string;
  riskAssessment: string;
  attachments: File[];
}

export interface FieldConfidence {
  field: keyof ProposalFormData;
  confidence: number;
  suggestion?: string;
}

export const useProposalForm = () => {
  const [formData, setFormData] = useState<ProposalFormData>({
    category: 'budgeted',
    projectName: '',
    description: '',
    budgetAmount: '',
    roi: '',
    timeline: '',
    riskAssessment: '',
    attachments: []
  });

  const [fieldConfidence, setFieldConfidence] = useState<Record<string, number>>({});
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [isDraft, setIsDraft] = useState(true);

  const updateField = useCallback((field: keyof ProposalFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const addAttachment = useCallback((files: File[]) => {
    setFormData(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...files]
    }));
  }, []);

  const removeAttachment = useCallback((index: number) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }));
  }, []);

  const autoFillWithAI = useCallback(async () => {
    setIsAutoFilling(true);
    
    // Simulate AI processing
    const fields: Array<{ field: keyof ProposalFormData; value: string; confidence: number; delay: number }> = [
      { field: 'projectName', value: 'Data Center Expansion - Phase 2', confidence: 92, delay: 500 },
      { field: 'description', value: 'Expansion of existing data center infrastructure to increase capacity by 40% and improve redundancy systems', confidence: 88, delay: 1000 },
      { field: 'budgetAmount', value: '$2,500,000', confidence: 95, delay: 1500 },
      { field: 'roi', value: '24.5% over 3 years', confidence: 85, delay: 2000 },
      { field: 'timeline', value: '18 months (Q2 2024 - Q3 2025)', confidence: 90, delay: 2500 },
      { field: 'riskAssessment', value: 'Low to Medium - Primary risks include supply chain delays and potential cost overruns', confidence: 87, delay: 3000 }
    ];

    for (const fieldData of fields) {
      await new Promise(resolve => setTimeout(resolve, fieldData.delay));
      updateField(fieldData.field, fieldData.value);
      setFieldConfidence(prev => ({
        ...prev,
        [fieldData.field]: fieldData.confidence
      }));
    }

    setIsAutoFilling(false);
  }, [updateField]);

  const saveAsDraft = useCallback(() => {
    // Save to localStorage or API
    localStorage.setItem('proposalDraft', JSON.stringify(formData));
    setIsDraft(true);
    return true;
  }, [formData]);

  const submitProposal = useCallback(() => {
    // Submit to API
    setIsDraft(false);
    return true;
  }, []);

  const resetForm = useCallback(() => {
    setFormData({
      category: 'budgeted',
      projectName: '',
      description: '',
      budgetAmount: '',
      roi: '',
      timeline: '',
      riskAssessment: '',
      attachments: []
    });
    setFieldConfidence({});
    setIsDraft(true);
  }, []);

  return {
    formData,
    fieldConfidence,
    isAutoFilling,
    isDraft,
    updateField,
    addAttachment,
    removeAttachment,
    autoFillWithAI,
    saveAsDraft,
    submitProposal,
    resetForm
  };
};