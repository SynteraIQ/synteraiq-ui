'use client';

import { AIPopup, AIPopupWrapper, Button, Card, CardContent, Loading, PriorityBadge, StatusBadge, formatCurrency, HorizontalApprovalWorkflow } from "@synteraiq/design-system";
import { AlertCircle, ArrowLeft, User, FileText } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useFetchApprovals } from '../../../shared/fetch/useFetchApprovals';
import AssistantFlow from '../assistant/AssistantFlow';
import { messageSuggestions } from '../assistant/messageSuggestions';
import { Approval } from '../types';
import { convertWorkflowSteps, getCurrentStepIndex } from '../utils/workflowHelpers';
import { getToken } from '../../../lib/api';
import { env } from '@/config/env';
import { toast } from 'sonner';

export default function ApprovalDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { data: approvals = [], isLoading, refetch } = useFetchApprovals();
  const [selectedStepIndex, setSelectedStepIndex] = useState(0);

  // Action handlers
  const handleApprove = async () => {
    if (!approval) return;
    
    try {
      const token = await getToken();
      const response = await fetch(`${env.API_URL}/finance/capex/proposals/${approval.id}/approve`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          approval_notes: 'Approved from details view'
        }),
      });

      if (response.ok) {
        toast.success(`Proposal ${approval.proposal_name} approved`);
        refetch();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to approve');
      }
    } catch (error: any) {
      console.error('Approve error:', error);
      toast.error(`Failed to approve proposal: ${error?.message || 'Unknown error'}`);
    }
  };

  const handleReject = async () => {
    if (!approval) return;
    
    try {
      const token = await getToken();
      const response = await fetch(`${env.API_URL}/finance/capex/proposals/${approval.id}/reject`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          rejection_reason: 'Rejected from details view - requires further review'
        }),
      });

      if (response.ok) {
        toast.success(`Proposal ${approval.proposal_name} rejected`);
        refetch();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to reject');
      }
    } catch (error: any) {
      console.error('Reject error:', error);
      toast.error(`Failed to reject proposal: ${error?.message || 'Unknown error'}`);
    }
  };

  const handleHold = async () => {
    if (!approval) return;
    
    try {
      const token = await getToken();
      const response = await fetch(`${env.API_URL}/finance/capex/proposals/${approval.id}/hold`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          hold_reason: 'Put on hold from details view - needs additional information'
        }),
      });

      if (response.ok) {
        toast.success(`Proposal ${approval.proposal_name} put on hold`);
        refetch();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to put on hold');
      }
    } catch (error: any) {
      console.error('Hold error:', error);
      toast.error(`Failed to put proposal on hold: ${error?.message || 'Unknown error'}`);
    }
  };

  const approval = approvals.find((a: Approval) => a.id === params.id);
  
  // Convert workflow steps and get current step
  const workflowSteps = approval?.approval_workflow?.steps 
    ? convertWorkflowSteps(approval.approval_workflow.steps) 
    : [];
  const currentStepIndex = approval?.approval_workflow?.steps 
    ? getCurrentStepIndex(approval.approval_workflow.steps)
    : 0;

  // Set the selected step to the current active step when the approval loads
  useEffect(() => {
    if (approval?.approval_workflow?.steps) {
      setSelectedStepIndex(currentStepIndex);
    }
  }, [approval, currentStepIndex]);

  const renderDetails = () => {

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 p-6">
        <div className="max-w-full mx-auto">
          <Loading size="lg" text="Loading approval details..." />
        </div>
      </div>
    );
  }

  if (!approval) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 p-6">
        <div className="max-w-full mx-auto">
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Approval Not Found</h2>
            <p className="text-gray-600 mb-6">The approval request you're looking for doesn't exist.</p>
            <Button onClick={() => router.push('/approvals')} variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 p-6">
      <div className="max-w-full mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Button
            onClick={() => router.push('/approvals')}
            variant="ghost"
            className="mb-4 hover:bg-white/50"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {approval.proposal_name}
                </h1>
                <p className="text-gray-600 mt-1 text-sm">
                  {approval.description}
                </p>
              </div>
              <div className="flex gap-3 items-center">
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(approval.amount)}</p>
                  <p className="text-xs text-gray-500">{approval.department} • {approval.priority} priority</p>
                </div>
                <StatusBadge status={approval.status} />
                <PriorityBadge priority={approval.priority || 'low'} />
              </div>
            </div>
          </div>
        </div>

        {/* Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Large Workflow Section */}
          <div className="lg:col-span-3">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <HorizontalApprovalWorkflow
                steps={workflowSteps}
                selectedStepIndex={selectedStepIndex}
                onStepClick={(step, index) => setSelectedStepIndex(index)}
                showConnectors={true}
                compact={false}
              />
            </div>
            
            {/* Step Details & Actions - Slim version below workflow */}
            {selectedStepIndex !== null && workflowSteps[selectedStepIndex] && (
              <div className="bg-white shadow-sm border border-gray-200 rounded-lg mt-4 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm font-semibold ${
                      workflowSteps[selectedStepIndex].status === 'completed'
                        ? 'bg-green-500 text-white'
                        : workflowSteps[selectedStepIndex].status === 'in_progress' && approval.status === 'pending_approval'
                        ? 'bg-orange-500 text-white'
                        : 'bg-blue-500 text-white'
                    }`}>
                      {workflowSteps[selectedStepIndex].status === 'completed' ? '✓' : selectedStepIndex + 1}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{workflowSteps[selectedStepIndex].name}</h3>
                      <p className="text-gray-500 text-sm">{workflowSteps[selectedStepIndex].approver}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <StatusBadge status={workflowSteps[selectedStepIndex].status} />
                    
                    {/* Action Buttons - Inline */}
                    {workflowSteps[selectedStepIndex].status === 'in_progress' && (
                      <div className="flex gap-2">
                        <Button 
                          size="sm"
                          className="bg-green-600 hover:bg-green-700 text-white"
                          onClick={handleApprove}
                        >
                          ✓ Approve
                        </Button>
                        
                        <Button 
                          size="sm"
                          variant="destructive"
                          onClick={handleReject}
                        >
                          ✗ Reject
                        </Button>
                        
                        <Button 
                          size="sm"
                          variant="outline"
                          className="border-orange-300 text-orange-700 hover:bg-orange-50"
                          onClick={handleHold}
                        >
                          ⏸ Hold
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Notes if available */}
                {workflowSteps[selectedStepIndex].notes && (
                  <div className="mt-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                    <p className="text-yellow-800 text-sm italic">"{workflowSteps[selectedStepIndex].notes}"</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Vertical Steps Panel */}
          <div className="lg:col-span-1">
            <Card className="bg-white shadow-lg border border-gray-200 overflow-hidden h-fit sticky top-6">
              <div className="px-4 py-3 bg-gray-100 border-b">
                <h2 className="text-lg font-semibold text-gray-900">All Steps</h2>
                <p className="text-gray-600 text-xs mt-1">Click to view details</p>
              </div>
              <div className="p-4">
                <div className="space-y-3">
                  {workflowSteps.map((step, index) => (
                    <div
                      key={index}
                      onClick={() => setSelectedStepIndex(index)}
                      className={`p-3 rounded-lg border cursor-pointer transition-all ${
                        selectedStepIndex === index
                          ? 'bg-blue-50 border-blue-300 shadow-sm'
                          : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center mr-2 text-xs font-semibold ${
                            step.status === 'completed'
                              ? 'bg-green-500 text-white'
                              : step.status === 'in_progress'
                              ? 'bg-orange-500 text-white'
                              : 'bg-gray-400 text-white'
                          }`}>
                            {step.status === 'completed' ? '✓' : index + 1}
                          </div>
                          <span className="text-sm font-medium text-gray-900">{step.name}</span>
                        </div>
                      </div>
                      <StatusBadge status={step.status} />
                      
                      {/* Action indicator */}
                      {step.status === 'in_progress' && approval.status === 'pending_approval' && (
                        <div className="mt-2 flex items-center text-xs text-orange-600">
                          <div className="w-2 h-2 bg-orange-500 rounded-full mr-2 animate-pulse"></div>
                          Action Required
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );

  }

  return (
    <AIPopupWrapper>
      {renderDetails()}

      <AIPopup
        title="Approvals Assistant"
        headerClassName="bg-gradient-to-r from-green-500 to-green-600"
        messageSuggestions={messageSuggestions}
      >
        <AssistantFlow showListOption={false} />
      </AIPopup>
      
        
    </AIPopupWrapper>
  )
}