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
  Shield
} from 'lucide-react';

interface NFADetailsPanelProps {
  approval: any;
  onApprove?: () => void;
  onReject?: () => void;
  onHold?: () => void;
  onAskQuestion?: () => void;
  onRequestMeeting?: () => void;
}

export function NFADetailsPanel({ 
  approval, 
  onApprove, 
  onReject, 
  onHold,
  onAskQuestion,
  onRequestMeeting
}: NFADetailsPanelProps) {
  const [rejectComment, setRejectComment] = useState('');
  const [approveComment, setApproveComment] = useState('');
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showApproveDialog, setShowApproveDialog] = useState(false);

  const handleApprove = () => {
    onApprove?.();
    setShowApproveDialog(false);
    setApproveComment('');
  };

  const handleReject = () => {
    if (!rejectComment.trim()) {
      alert('Comments are mandatory for rejection');
      return;
    }
    onReject?.();
    setShowRejectDialog(false);
    setRejectComment('');
  };

  return (
    <div className="h-full overflow-y-auto space-y-4 p-4">
      {/* NFA Header */}
      <Card className="p-4">
        <div className="flex items-start justify-between mb-4">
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

        {/* Key Metrics */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <DollarSign className="h-5 w-5 text-blue-600 mx-auto mb-1" />
            <p className="text-sm font-bold text-blue-900 dark:text-blue-100">{approval.amount}</p>
            <p className="text-xs text-muted-foreground">Requested</p>
          </div>
          <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <TrendingUp className="h-5 w-5 text-green-600 mx-auto mb-1" />
            <p className="text-sm font-bold text-green-900 dark:text-green-100">{approval.roi || '125%'}</p>
            <p className="text-xs text-muted-foreground">ROI</p>
          </div>
          <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <Clock className="h-5 w-5 text-purple-600 mx-auto mb-1" />
            <p className="text-sm font-bold text-purple-900 dark:text-purple-100">{approval.payback_period || '18 months'}</p>
            <p className="text-xs text-muted-foreground">Payback</p>
          </div>
        </div>

        {/* Action Buttons */}
        {approval.status === 'pending' && (
          <div className="space-y-2">
            <div className="flex gap-2">
              <Button 
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                onClick={() => setShowApproveDialog(true)}
              >
                <Check className="h-4 w-4 mr-1" />
                Approve
              </Button>
              <Button 
                variant="destructive"
                className="flex-1"
                onClick={() => setShowRejectDialog(true)}
              >
                <X className="h-4 w-4 mr-1" />
                Reject
              </Button>
              <Button 
                variant="outline"
                className="flex-1 border-orange-300 text-orange-700 hover:bg-orange-50"
                onClick={onHold}
              >
                <Pause className="h-4 w-4 mr-1" />
                Hold
              </Button>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={onRequestMeeting}
              >
                <Calendar className="h-3 w-3 mr-1" />
                Request Meeting
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={onAskQuestion}
              >
                <MessageSquare className="h-3 w-3 mr-1" />
                Ask Question
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Project Overview */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <FileText className="h-4 w-4 text-primary" />
          Project Overview
        </h3>
        <div className="space-y-3">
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
        <div className="space-y-3">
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
        </div>
      </Card>

      {/* Vendor Information */}
      {approval.nfa_details?.vendor_details && (
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-primary" />
            Vendor Information
          </h3>
          <p className="text-sm">{approval.nfa_details.vendor_details}</p>
        </Card>
      )}

      {/* Questions & Answers */}
      {approval.questions && approval.questions.length > 0 && (
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-primary" />
            Questions & Answers
          </h3>
          <div className="space-y-3">
            {approval.questions.map((q: any) => (
              <div key={q.id} className="border-l-2 border-primary/30 pl-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium">{q.question}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Asked by {q.asked_by} on {q.date}
                    </p>
                  </div>
                  {q.status === 'pending' && (
                    <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded">
                      Pending
                    </span>
                  )}
                </div>
                {q.answer && (
                  <div className="mt-2 p-2 bg-muted/50 rounded">
                    <p className="text-sm">{q.answer}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Answered on {q.answered_date}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Meeting Requests */}
      {approval.meeting_requests && approval.meeting_requests.length > 0 && (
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
    </div>
  );
}