'use client';

import React, { useState } from 'react';
import { Button, Card } from '@synteraiq/design-system';
import { 
  Check, 
  X, 
  Pause, 
  MessageSquare,
  Calendar,
  FileText,
  TrendingUp,
  Clock,
  Building2,
  User,
  DollarSign,
  AlertCircle,
  Briefcase,
  Target,
  Shield,
  ChevronRight,
  CheckCircle,
  XCircle,
  PauseCircle
} from 'lucide-react';
import { AskQuestionDialog } from './AskQuestionDialog';
import { MeetingRequestDialog } from './MeetingRequestDialog';

interface ApprovalDetailsViewProps {
  approval: any;
  onClose?: () => void;
}

export function ApprovalDetailsView({ approval, onClose }: ApprovalDetailsViewProps) {
  const [activeTab, setActiveTab] = useState<'workflow' | 'details'>('workflow');
  const [showQuestionDialog, setShowQuestionDialog] = useState(false);
  const [showMeetingDialog, setShowMeetingDialog] = useState(false);
  const [rejectComment, setRejectComment] = useState('');
  const [approveComment, setApproveComment] = useState('');
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showApproveDialog, setShowApproveDialog] = useState(false);

  const handleApprove = () => {
    console.log('Approve with comment:', approveComment);
    setShowApproveDialog(false);
    setApproveComment('');
  };

  const handleReject = () => {
    if (!rejectComment.trim()) {
      alert('Comments are mandatory for rejection');
      return;
    }
    console.log('Reject with comment:', rejectComment);
    setShowRejectDialog(false);
    setRejectComment('');
  };

  const getStageIcon = (status: string) => {
    switch(status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'in_progress':
        return <Clock className="h-4 w-4 text-orange-600 animate-pulse" />;
      case 'on_hold':
        return <PauseCircle className="h-4 w-4 text-yellow-600" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <div className="h-4 w-4 rounded-full border-2 border-gray-300" />;
    }
  };

  const tabs = [
    { id: 'workflow', label: 'Approval Workflow', icon: CheckCircle },
    { id: 'details', label: 'NFA Details', icon: FileText }
  ];

  return (
    <div className="w-[800px] flex flex-col h-full bg-background">
      {/* Header with Actions */}
      <div className="border-b">
        <div className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h2 className="text-lg font-semibold text-foreground">{approval.proposal_name}</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Reference: {approval.nfa_details?.reference || approval.id}
              </p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
              approval.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
              approval.status === 'on_hold' ? 'bg-orange-100 text-orange-700' :
              approval.status === 'approved' ? 'bg-green-100 text-green-700' :
              approval.status === 'rejected' ? 'bg-red-100 text-red-700' :
              'bg-gray-100 text-gray-700'
            }`}>
              {approval.status.replace('_', ' ')}
            </span>
          </div>

          {/* Consolidated Action Buttons */}
          {approval.status === 'pending' && (
            <div className="flex gap-2">
              <Button 
                size="sm"
                className="bg-green-600 hover:bg-green-700 text-white"
                onClick={() => setShowApproveDialog(true)}
              >
                <Check className="h-4 w-4 mr-1" />
                Approve
              </Button>
              <Button 
                size="sm"
                variant="destructive"
                onClick={() => setShowRejectDialog(true)}
              >
                <X className="h-4 w-4 mr-1" />
                Reject
              </Button>
              <Button 
                size="sm"
                variant="outline"
                className="border-orange-300 text-orange-700 hover:bg-orange-50"
                onClick={() => console.log('Hold')}
              >
                <Pause className="h-4 w-4 mr-1" />
                Hold
              </Button>
              <div className="ml-auto flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowMeetingDialog(true)}
                >
                  <Calendar className="h-3 w-3 mr-1" />
                  Request Meeting
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowQuestionDialog(true)}
                >
                  <MessageSquare className="h-3 w-3 mr-1" />
                  Ask Question
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex border-t">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'text-primary border-b-2 border-primary bg-primary/5'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'details' && (
          <div className="h-full overflow-y-auto p-4 space-y-4">
            {/* Key Metrics */}
            <div className="grid grid-cols-3 gap-4">
              <Card className="p-3 text-center bg-blue-50 dark:bg-blue-900/20">
                <DollarSign className="h-5 w-5 text-blue-600 mx-auto mb-1" />
                <p className="text-sm font-bold text-blue-900 dark:text-blue-100">{approval.amount}</p>
                <p className="text-xs text-muted-foreground">Requested</p>
              </Card>
              <Card className="p-3 text-center bg-green-50 dark:bg-green-900/20">
                <TrendingUp className="h-5 w-5 text-green-600 mx-auto mb-1" />
                <p className="text-sm font-bold text-green-900 dark:text-green-100">{approval.roi || '125%'}</p>
                <p className="text-xs text-muted-foreground">ROI</p>
              </Card>
              <Card className="p-3 text-center bg-purple-50 dark:bg-purple-900/20">
                <Clock className="h-5 w-5 text-purple-600 mx-auto mb-1" />
                <p className="text-sm font-bold text-purple-900 dark:text-purple-100">{approval.payback_period || '18 months'}</p>
                <p className="text-xs text-muted-foreground">Payback</p>
              </Card>
            </div>

            {/* Project Overview */}
            <Card className="p-4">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                Project Overview
              </h3>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Department</p>
                    <p className="text-sm flex items-center gap-1">
                      <Building2 className="h-3 w-3" />
                      {approval.department}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Requester</p>
                    <p className="text-sm flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {approval.requester}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Project Duration</p>
                    <p className="text-sm">{approval.project_duration || '3 months'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Current Stage</p>
                    <p className="text-sm">{approval.current_stage}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Benefits</p>
                  <p className="text-sm">{approval.benefits || 'Enhanced infrastructure and operational efficiency'}</p>
                </div>
              </div>
            </Card>

            {/* Financial Details */}
            <Card className="p-4">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-primary" />
                Financial Details
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-xs text-muted-foreground">Budget Requested</span>
                  <span className="text-sm font-semibold">{approval.budget_requested || approval.amount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-muted-foreground">Budget Available</span>
                  <span className="text-sm font-semibold text-green-600">{approval.budget_available || '₹150L'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-muted-foreground">Contract Value</span>
                  <span className="text-sm">{approval.nfa_details?.contract_value || approval.amount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-muted-foreground">Payment Terms</span>
                  <span className="text-sm">{approval.nfa_details?.payment_terms || '30% advance'}</span>
                </div>
              </div>
            </Card>

            {/* Strategic Alignment */}
            <Card className="p-4">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Target className="h-4 w-4 text-primary" />
                Strategic Information
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Category</p>
                  <p className="text-sm">{approval.nfa_details?.category || 'Capital Expenditure'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Strategic Alignment</p>
                  <p className="text-sm">{approval.nfa_details?.strategic_alignment || 'Digital Transformation Initiative'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Risk Assessment</p>
                  <p className="text-sm flex items-center gap-1">
                    <Shield className={`h-3 w-3 ${
                      approval.nfa_details?.risk_assessment === 'Low' ? 'text-green-600' :
                      approval.nfa_details?.risk_assessment === 'Medium' ? 'text-yellow-600' :
                      'text-red-600'
                    }`} />
                    {approval.nfa_details?.risk_assessment || 'Low'}
                  </p>
                </div>
                {approval.nfa_details?.vendor_details && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Vendor</p>
                    <p className="text-sm">{approval.nfa_details.vendor_details}</p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'workflow' && (
          <div className="h-full overflow-y-auto p-4">
            <div className="space-y-3">
              {approval.workflow_steps?.map((step: any, index: number) => (
                <div key={index} className="relative">
                  {/* Connector Line */}
                  {index < approval.workflow_steps.length - 1 && (
                    <div className={`absolute left-6 top-12 w-0.5 h-12 ${
                      step.status === 'completed' ? 'bg-green-300' : 'bg-gray-200'
                    }`} />
                  )}
                  
                  {/* Step Card */}
                  <Card className={`p-4 ${
                    step.status === 'in_progress' ? 'border-orange-300 bg-orange-50/50 dark:bg-orange-900/10' : ''
                  }`}>
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        {getStageIcon(step.status)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-foreground">{step.name}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {step.approver}
                            </p>
                          </div>
                          {step.date && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {step.date}
                            </span>
                          )}
                        </div>
                        {step.comments && (
                          <div className="mt-2 p-2 bg-muted/50 rounded">
                            <p className="text-xs italic">"{step.comments}"</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                </div>
              ))}
            </div>

            {/* Questions & Meeting Requests */}
            {(approval.questions?.length > 0 || approval.meeting_requests?.length > 0) && (
              <div className="mt-6 space-y-4">
                {approval.questions?.length > 0 && (
                  <Card className="p-4">
                    <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-primary" />
                      Questions & Answers
                    </h3>
                    <div className="space-y-3">
                      {approval.questions.map((q: any) => (
                        <div key={q.id} className="border-l-2 border-primary/30 pl-3">
                          <p className="text-sm font-medium">{q.question}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Asked by {q.asked_by} on {q.date}
                          </p>
                          {q.answer && (
                            <div className="mt-2 p-2 bg-muted/50 rounded">
                              <p className="text-sm">{q.answer}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </Card>
                )}

                {approval.meeting_requests?.length > 0 && (
                  <Card className="p-4">
                    <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-primary" />
                      Meeting Requests
                    </h3>
                    <div className="space-y-2">
                      {approval.meeting_requests.map((m: any) => (
                        <div key={m.id} className="flex items-center justify-between p-2 bg-muted/30 rounded">
                          <div>
                            <p className="text-sm font-medium">{m.purpose}</p>
                            <p className="text-xs text-muted-foreground">
                              Requested by {m.requested_by} on {m.date}
                            </p>
                          </div>
                          {m.status === 'scheduled' && (
                            <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded">
                              {m.meeting_date}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </Card>
                )}
              </div>
            )}
          </div>
        )}

      </div>

      {/* Approval Dialog */}
      {showApproveDialog && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md p-4">
            <h3 className="text-lg font-semibold mb-3">Approve Request</h3>
            <p className="text-sm text-muted-foreground mb-3">
              You are about to approve {approval.proposal_name}
            </p>
            <textarea
              value={approveComment}
              onChange={(e) => setApproveComment(e.target.value)}
              placeholder="Add comments (optional)"
              className="w-full p-2 border rounded text-sm mb-3"
              rows={3}
            />
            <div className="flex gap-2">
              <Button 
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                onClick={handleApprove}
              >
                Confirm Approval
              </Button>
              <Button 
                variant="outline"
                className="flex-1"
                onClick={() => setShowApproveDialog(false)}
              >
                Cancel
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Reject Dialog */}
      {showRejectDialog && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md p-4">
            <h3 className="text-lg font-semibold mb-3">Reject Request</h3>
            <p className="text-sm text-muted-foreground mb-3">
              You are about to reject {approval.proposal_name}
            </p>
            <textarea
              value={rejectComment}
              onChange={(e) => setRejectComment(e.target.value)}
              placeholder="Add comments (mandatory)"
              className="w-full p-2 border rounded text-sm mb-3"
              rows={3}
              required
            />
            {!rejectComment.trim() && (
              <p className="text-xs text-red-600 mb-2 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                Comments are mandatory for rejection
              </p>
            )}
            <div className="flex gap-2">
              <Button 
                variant="destructive"
                className="flex-1"
                onClick={handleReject}
                disabled={!rejectComment.trim()}
              >
                Confirm Rejection
              </Button>
              <Button 
                variant="outline"
                className="flex-1"
                onClick={() => setShowRejectDialog(false)}
              >
                Cancel
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Question Dialog */}
      {showQuestionDialog && (
        <AskQuestionDialog
          approval={approval}
          onSubmit={(question) => {
            console.log('Question submitted:', question);
            setShowQuestionDialog(false);
          }}
          onCancel={() => setShowQuestionDialog(false)}
        />
      )}

      {/* Meeting Dialog */}
      {showMeetingDialog && (
        <MeetingRequestDialog
          approval={approval}
          onConfirm={(data) => {
            console.log('Meeting requested:', data);
            setShowMeetingDialog(false);
          }}
          onCancel={() => setShowMeetingDialog(false)}
        />
      )}
    </div>
  );
}