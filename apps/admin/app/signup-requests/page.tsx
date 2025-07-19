'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../packages/ui-kit/components/card';
import { Button } from '../../../../packages/ui-kit/components/button';
import { Badge } from '../../../../packages/ui-kit/components/badge';
import { Separator } from '../../../../packages/ui-kit/components/separator';
import { Textarea } from '../../../../packages/ui-kit/components/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../../../packages/ui-kit/components/dialog';
import { Eye, CheckCircle, XCircle, Clock, User, Building, Mail, Phone, Calendar } from 'lucide-react';
import { Layout } from '../../components/layout';
import { API_CONFIG, apiRequest } from '../../../../lib/api';
import { useToast } from '../../../../lib/toast-context';
import { ProtectedRoute } from '../../../../components/ProtectedRoute';

interface SignupRequest {
  id: string;
  organization_name: string;
  contact_name: string;
  contact_email: string;
  contact_phone?: string;
  intended_use?: string;
  industry?: string;
  company_size?: string;
  status: 'pending' | 'under_review' | 'approved' | 'rejected' | 'provisioned' | 'cancelled';
  submitted_at: string;
  reviewed_at?: string;
  review_notes?: string;
  rejection_reason?: string;
  provisioned_account_id?: string;
  provisioned_at?: string;
}

export default function SignupRequestsPage() {
  const [requests, setRequests] = useState<SignupRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<SignupRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [reviewNotes, setReviewNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionType, setActionType] = useState<'approve' | 'reject' | 'provision' | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    fetchSignupRequests();
  }, []);

  const fetchSignupRequests = async () => {
    try {
      const response = await apiRequest(API_CONFIG.ENDPOINTS.ACCOUNTS.SIGNUP_REQUESTS, {}, undefined, showToast);
      const data = await response.json();
      setRequests(data.requests || []);
    } catch (error) {
      console.error('Failed to fetch signup requests:', error);
      showToast({ type: 'error', message: 'Failed to fetch signup requests' });
    } finally {
      setLoading(false);
    }
  };

  const handleReview = (request: SignupRequest, type: 'approve' | 'reject' | 'provision') => {
    setSelectedRequest(request);
    setActionType(type);
    setReviewNotes('');
    setRejectionReason('');
    setReviewDialogOpen(true);
  };

  const handleSubmitReview = async () => {
    if (!selectedRequest) return;

    setActionLoading(true);
    try {
      let response;
      
      if (actionType === 'approve') {
        response = await apiRequest(
          `${API_CONFIG.ENDPOINTS.ACCOUNTS.SIGNUP_REQUESTS}/${selectedRequest.id}/approve`,
          {
            method: 'POST',
            body: JSON.stringify({ review_notes: reviewNotes })
          },
          undefined,
          showToast
        );
      } else if (actionType === 'reject') {
        response = await apiRequest(
          `${API_CONFIG.ENDPOINTS.ACCOUNTS.SIGNUP_REQUESTS}/${selectedRequest.id}/reject`,
          {
            method: 'POST',
            body: JSON.stringify({ 
              rejection_reason: rejectionReason,
              review_notes: reviewNotes 
            })
          },
          undefined,
          showToast
        );
      } else if (actionType === 'provision') {
        response = await apiRequest(
          `${API_CONFIG.ENDPOINTS.ACCOUNTS.SIGNUP_REQUESTS}/${selectedRequest.id}/provision`,
          { method: 'POST' },
          undefined,
          showToast
        );
      }

      if (response?.ok) {
        showToast({ 
          type: 'success', 
          message: `Request ${actionType}d successfully!` 
        });
        setReviewDialogOpen(false);
        fetchSignupRequests();
      }
    } catch (error) {
      console.error('Failed to submit review:', error);
      showToast({ type: 'error', message: 'Failed to submit review' });
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: 'secondary',
      under_review: 'default',
      approved: 'default',
      rejected: 'destructive',
      provisioned: 'default',
      cancelled: 'secondary'
    } as const;

    return (
      <Badge variant={variants[status as keyof typeof variants] || 'secondary'}>
        {status.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <div className="p-6">Loading signup requests...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Signup Requests</h1>
          <p className="text-sm text-gray-600">Review and manage account signup requests</p>
        </div>

        {/* Requests Grid */}
        <div className="space-y-4">
          {requests.map((request) => (
            <Card key={request.id} className="bg-white border border-gray-200 shadow-sm">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Building className="w-4 h-4 text-gray-500" />
                      <CardTitle className="text-sm font-semibold text-gray-900">{request.organization_name}</CardTitle>
                      {getStatusBadge(request.status)}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-600">
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {request.contact_name}
                      </div>
                      <div className="flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        {request.contact_email}
                      </div>
                      {request.contact_phone && (
                        <div className="flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {request.contact_phone}
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(request.submitted_at)}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleReview(request, 'approve')}
                      className="h-6 px-2 text-xs"
                    >
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Approve
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleReview(request, 'reject')}
                      className="h-6 px-2 text-xs"
                    >
                      <XCircle className="w-3 h-3 mr-1" />
                      Reject
                    </Button>
                    {request.status === 'approved' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleReview(request, 'provision')}
                        className="h-6 px-2 text-xs"
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        Provision
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="font-medium text-gray-700">Industry:</span>
                    <span className="ml-2 text-gray-600">{request.industry || 'Not specified'}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Company Size:</span>
                    <span className="ml-2 text-gray-600">{request.company_size || 'Not specified'}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Intended Use:</span>
                    <span className="ml-2 text-gray-600">{request.intended_use || 'Not specified'}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Review Dialog */}
        <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold text-gray-900">
                {actionType === 'approve' && 'Approve Request'}
                {actionType === 'reject' && 'Reject Request'}
                {actionType === 'provision' && 'Provision Account'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {selectedRequest && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <h4 className="text-sm font-medium text-gray-900 mb-2">{selectedRequest.organization_name}</h4>
                  <p className="text-xs text-gray-600">{selectedRequest.contact_name} • {selectedRequest.contact_email}</p>
                </div>
              )}
              
              {actionType === 'reject' && (
                <div>
                  <label className="text-xs font-medium text-gray-700 mb-2 block">Rejection Reason</label>
                  <Textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Provide a reason for rejection..."
                    className="text-sm"
                    rows={3}
                  />
                </div>
              )}
              
              {(actionType === 'approve' || actionType === 'reject') && (
                <div>
                  <label className="text-xs font-medium text-gray-700 mb-2 block">Review Notes</label>
                  <Textarea
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    placeholder="Add review notes..."
                    className="text-sm"
                    rows={3}
                  />
                </div>
              )}
              
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setReviewDialogOpen(false)}
                  className="h-8 px-3 text-xs"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmitReview}
                  disabled={actionLoading}
                  className="h-8 px-3 text-xs"
                >
                  {actionLoading ? 'Processing...' : 
                    actionType === 'approve' ? 'Approve' :
                    actionType === 'reject' ? 'Reject' :
                    'Provision'
                  }
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
} 