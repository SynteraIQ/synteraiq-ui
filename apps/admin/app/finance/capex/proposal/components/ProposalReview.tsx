'use client';

import React from 'react';
import { Card, Button } from '@synteraiq/design-system';
import { 
  FileCheck,
  Edit,
  Send
} from 'lucide-react';

interface ProposalReviewProps {
  data: {
    proposal_number?: string;
    category?: string;
    project_label?: string;
    project_name?: string;
    budget_available?: string;
    budget_request?: string;
    description?: string;
    justification?: string;
    cost_breakdown?: string;
    roi_analysis?: string;
    documents_uploaded?: boolean;
    autofill_data?: any;
  };
  onEdit?: () => void;
  onSubmit?: () => void;
  busy?: boolean;
}

export function ProposalReview({ data, onEdit, onSubmit, busy = false }: ProposalReviewProps) {
  // Parse JSON fields if they're strings
  const parseJSON = (value: string | undefined) => {
    if (!value) return null;
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  };

  const justification = parseJSON(data.justification || data.autofill_data?.justification);
  const costBreakdown = parseJSON(data.cost_breakdown || data.autofill_data?.cost_breakdown);
  const roiAnalysis = parseJSON(data.roi_analysis || data.autofill_data?.roi_analysis);

  return (
    <Card className="p-5 bg-card text-card-foreground">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-medium">Proposal Summary</h3>
        {data.documents_uploaded && (
          <div className="flex items-center gap-1.5 text-xs text-green-600">
            <FileCheck className="h-3.5 w-3.5" />
            <span>Documents attached</span>
          </div>
        )}
      </div>

      <div className="space-y-3">
        {/* Key Details - Clean grid layout */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-3 pb-3 border-b">
          <div>
            <span className="text-xs text-muted-foreground">Proposal #</span>
            <p className="text-sm font-medium mt-0.5">
              {data.proposal_number || data.autofill_data?.proposal_number || 'CAPEX-2025-XXX'}
            </p>
          </div>
          <div>
            <span className="text-xs text-muted-foreground">Type</span>
            <p className="text-sm font-medium mt-0.5 capitalize">
              {data.category || 'Budgeted'}
            </p>
          </div>
          <div>
            <span className="text-xs text-muted-foreground">Project</span>
            <p className="text-sm font-medium mt-0.5">
              {data.project_label?.split(' - ')[0] || data.project_name || 'Not specified'}
            </p>
          </div>
          <div>
            <span className="text-xs text-muted-foreground">Amount Requested</span>
            <p className="text-sm font-medium mt-0.5 text-primary">
              {data.budget_request || data.autofill_data?.budget_request || '—'}
            </p>
          </div>
        </div>

        {/* Description */}
        {(data.description || data.autofill_data?.description) && (
          <div className="pb-3 border-b">
            <span className="text-xs text-muted-foreground">Description</span>
            <p className="text-sm mt-1">
              {data.description || data.autofill_data?.description}
            </p>
          </div>
        )}

        {/* Justification - Simplified */}
        {justification && (
          <div className="pb-3 border-b">
            <span className="text-xs text-muted-foreground">Business Justification</span>
            <div className="mt-1 text-sm space-y-1">
              {typeof justification === 'object' ? (
                Object.entries(justification).map(([key, value]) => (
                  <p key={key}>
                    <span className="text-muted-foreground">{key.replace(/_/g, ' ')}:</span> {String(value)}
                  </p>
                ))
              ) : (
                <p>{justification}</p>
              )}
            </div>
          </div>
        )}

        {/* Cost & ROI - Side by side */}
        <div className="grid grid-cols-2 gap-4">
          {/* Cost Breakdown */}
          {costBreakdown && typeof costBreakdown === 'object' && (
            <div>
              <span className="text-xs text-muted-foreground">Cost Breakdown</span>
              <div className="mt-1 space-y-0.5">
                {Object.entries(costBreakdown).map(([key, value]) => (
                  <div key={key} className="flex justify-between text-sm">
                    <span className="text-muted-foreground text-xs">{key.replace(/_/g, ' ')}:</span>
                    <span className={`text-xs ${key === 'total' ? 'font-semibold' : ''}`}>{String(value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ROI Analysis */}
          {roiAnalysis && typeof roiAnalysis === 'object' && (
            <div>
              <span className="text-xs text-muted-foreground">ROI Analysis</span>
              <div className="mt-1 space-y-0.5">
                {Object.entries(roiAnalysis).map(([key, value]) => (
                  <div key={key} className="flex justify-between text-sm">
                    <span className="text-muted-foreground text-xs">{key.replace(/_/g, ' ')}:</span>
                    <span className="text-xs font-medium">{String(value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between mt-5 pt-4 border-t">
        <Button
          variant="ghost"
          size="sm"
          onClick={onEdit}
          disabled={busy}
          className="text-xs"
        >
          <Edit className="h-3.5 w-3.5 mr-1.5" />
          Edit
        </Button>
        
        <Button
          size="sm"
          onClick={onSubmit}
          disabled={busy}
          className="text-xs"
        >
          Submit Proposal
          <Send className="h-3.5 w-3.5 ml-1.5" />
        </Button>
      </div>
    </Card>
  );
}