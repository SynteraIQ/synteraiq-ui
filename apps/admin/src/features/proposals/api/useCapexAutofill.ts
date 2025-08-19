// @apps/admin/shared/fetch/capex/useCapexAutofill.ts
import { useMutation } from '@tanstack/react-query';

export type AutofillResponse = {
  proposal_number: string | null;
  description: string | null;
  justification: string | null;
  cost_breakdown: string | null;
  roi_analysis: string | null;
  confidence_scores: {
    proposal_number: number;
    project_name: number;
    description: number;
    justification: number;
    cost_breakdown: number;
    roi_analysis: number;
    overall: number;
  };
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || '';

// Mock implementation for development
const USE_MOCK = true; // Set to false when backend is ready

async function mockAutofill(args: {
  session_id: string;
  proposal_id?: string;
  files?: File[];
}): Promise<AutofillResponse> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500));

  // Mock response with varying confidence scores
  return {
    proposal_number: "CAPEX-2025-272",
    description: "Infrastructure modernization project to upgrade core systems and improve operational efficiency",
    justification: "Critical for maintaining competitive advantage and supporting 30% projected growth",
    cost_breakdown: "Hardware: ₹25L, Software: ₹15L, Services: ₹8L, Contingency: ₹2L",
    roi_analysis: "Expected ROI of 35% over 3 years with break-even at 18 months",
    confidence_scores: {
      proposal_number: 100.0,
      project_name: 85.0,
      description: 78.5,
      justification: 82.0,
      cost_breakdown: 75.0,
      roi_analysis: 68.0,
      overall: 81.4
    }
  };
}

export const autofillAPI = {
  async analyze(args: {
    session_id: string;
    proposal_id?: string;
    files?: File[];
  }): Promise<AutofillResponse> {
    if (USE_MOCK) {
      return mockAutofill(args);
    }

    const formData = new FormData();
    formData.append('session_id', args.session_id);
    if (args.proposal_id) {
      formData.append('proposal_id', args.proposal_id);
    }
    if (args.files) {
      args.files.forEach(file => {
        formData.append('files', file);
      });
    }

    const res = await fetch(`${API_BASE}/api/v1/finance/capex/autofill`, {
      method: 'POST',
      body: formData,
      credentials: 'include',
    });
    
    if (!res.ok) throw new Error(`Autofill failed: ${res.status}`);
    return res.json();
  },
};

export function useCapexAutofill() {
  return useMutation({
    mutationFn: autofillAPI.analyze,
  });
}