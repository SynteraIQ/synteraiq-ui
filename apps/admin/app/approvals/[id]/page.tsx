'use client';

import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Calendar, DollarSign, Building2, User, Mail, FileText, AlertCircle, Clock } from 'lucide-react';
import { Button, Card, StatusBadge, PriorityBadge, Loading, HorizontalApprovalWorkflow, AIPopup } from '@synteraiq/design-system';
import { beautifyText, formatCurrency, useToggle } from '@synteraiq/utils';
import { useFetchApprovals } from '../../../shared/fetch/useFetchApprovals';
import { Approval } from '../types';
import { useState, useEffect } from 'react';
import { convertWorkflowSteps, getCurrentStepIndex } from '../utils/workflowHelpers';
import AssistantFlow from '../assistant/AssistantFlow';

export default function ApprovalDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { data: approvals = [], isLoading } = useFetchApprovals();
  const [selectedStepIndex, setSelectedStepIndex] = useState(0);
  const { isOpen: isAIPopupOpen, toggle: toggleAIPopup, close: closeAIPopup } = useToggle(false);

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
        <div className="max-w-7xl mx-auto">
          <Loading size="lg" text="Loading approval details..." />
        </div>
      </div>
    );
  }

  if (!approval) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Approval Not Found</h2>
            <p className="text-gray-600 mb-6">The approval request you're looking for doesn't exist.</p>
            <Button onClick={() => router.push('/approvals/list')} variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Approvals List
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Button
            onClick={() => router.push('/approvals/list')}
            variant="ghost"
            className="mb-4 hover:bg-white/50"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Approvals List
          </Button>
          
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-green-800 bg-clip-text text-transparent">
                {approval.proposal_name}
              </h1>
              <p className="text-gray-700 mt-2 text-lg">
                Approval Request #{approval.id}
              </p>
            </div>
            <div className="flex gap-3">
              <StatusBadge status={approval.status} />
              <PriorityBadge priority={approval.priority || 'low'} />
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Overview Card */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Overview</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Description</h3>
                  <p className="text-gray-900">{approval.description}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Amount Requested</h3>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(approval.amount)}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Department</h3>
                    <p className="text-gray-900 flex items-center">
                      <Building2 className="h-4 w-4 mr-2 text-gray-400" />
                      {approval.department}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Workflow Steps */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Approval Workflow</h2>
              <HorizontalApprovalWorkflow
                steps={workflowSteps}
                selectedStepIndex={selectedStepIndex}
                onStepClick={(step, index) => setSelectedStepIndex(index)}
                showConnectors={true}
                compact={false}
              />
              
              {/* Selected Step Details */}
              {workflowSteps[selectedStepIndex] && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-2">
                    {workflowSteps[selectedStepIndex].name} Details
                  </h3>
                  <div className="space-y-2 text-sm">
                    <p className="text-gray-600">
                      <span className="font-medium">Approver:</span> {workflowSteps[selectedStepIndex].approver}
                    </p>
                    <p className="text-gray-600">
                      <span className="font-medium">Status:</span> {beautifyText(workflowSteps[selectedStepIndex].status)}
                    </p>
                    {workflowSteps[selectedStepIndex].completed_at && (
                      <p className="text-gray-600">
                        <span className="font-medium">Completed:</span> {new Date(workflowSteps[selectedStepIndex].completed_at).toLocaleString()}
                      </p>
                    )}
                    {workflowSteps[selectedStepIndex].notes && (
                      <p className="text-gray-600">
                        <span className="font-medium">Notes:</span> {workflowSteps[selectedStepIndex].notes}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </Card>

            {/* Actions */}
            {approval.status === 'pending' && (
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Actions</h2>
                <div className="flex gap-3">
                  <Button 
                    className="bg-green-600 hover:bg-green-700 text-white"
                    onClick={() => {/* Handle approve */}}
                  >
                    Approve Request
                  </Button>
                  <Button 
                    variant="destructive"
                    onClick={() => {/* Handle reject */}}
                  >
                    Reject Request
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => {/* Handle request info */}}
                  >
                    Request More Info
                  </Button>
                </div>
              </Card>
            )}
          </div>

          {/* Right Column - Sidebar Info */}
          <div className="space-y-6">
            {/* Request Details */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Request Details</h2>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-500">Requester</p>
                  <div className="flex items-center mt-1">
                    <User className="h-4 w-4 text-gray-400 mr-2" />
                    <p className="text-gray-900">{approval.requester_name}</p>
                  </div>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <div className="flex items-center mt-1">
                    <Mail className="h-4 w-4 text-gray-400 mr-2" />
                    <a href={`mailto:${approval.requester_email}`} className="text-blue-600 hover:underline">
                      {approval.requester_email}
                    </a>
                  </div>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500">Request Date</p>
                  <div className="flex items-center mt-1">
                    <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                    <p className="text-gray-900">
                      {approval.request_date ? new Date(approval.request_date).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500">Due Date</p>
                  <div className="flex items-center mt-1">
                    <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                    <p className="text-gray-900">
                      {approval.due_date ? new Date(approval.due_date).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500">Approval Level</p>
                  <p className="text-gray-900 mt-1">{approval.approval_level}</p>
                </div>
              </div>
            </Card>

            {/* Attachments */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Attachments</h2>
              {approval.attachments && approval.attachments.length > 0 ? (
                <div className="space-y-2">
                  {approval.attachments.map((attachment: any, index: number) => (
                    <div key={index} className="flex items-center p-2 hover:bg-gray-50 rounded">
                      <FileText className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-700">{attachment.name || `Attachment ${index + 1}`}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No attachments</p>
              )}
            </Card>

            {/* Comments */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Comments</h2>
              {approval.comments && approval.comments.length > 0 ? (
                <div className="space-y-3">
                  {approval.comments.map((comment: any, index: number) => (
                    <div key={index} className="border-b pb-3 last:border-0">
                      <p className="text-sm text-gray-900">{comment.text}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {comment.author} - {new Date(comment.date).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No comments yet</p>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );

  }

  return (
    <>
      {renderDetails()}

      {/* AI Assistant Popup */}
      <AIPopup
        title="Approvals Assistant"
        isOpen={isAIPopupOpen}
        onToggle={toggleAIPopup}
        onClose={closeAIPopup}
        buttonClassName="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white hover:text-white"
        headerClassName="bg-gradient-to-r from-green-500 to-green-600"
      >
        <div className="p-4">
          <AssistantFlow />
        </div>
      </AIPopup>
        
    </>
  )
}