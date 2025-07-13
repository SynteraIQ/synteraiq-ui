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
    <ProtectedRoute>
      <Layout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">Signup Requests</h1>
            <p className="text-muted-foreground">Review and manage account signup requests</p>
          </div>

          <div className="grid gap-4">
            {requests.map((request) => (
              <Card key={request.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Building className="w-4 h-4 text-muted-foreground" />
                        <CardTitle className="text-lg">{request.organization_name}</CardTitle>
                        {getStatusBadge(request.status)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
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
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleReview(request, 'approve')}
                        disabled={request.status !== 'pending'}
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleReview(request, 'reject')}
                        disabled={request.status !== 'pending'}
                      >
                        <XCircle className="w-4 h-4 mr-1" />
                        Reject
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleReview(request, 'provision')}
                        disabled={request.status !== 'approved'}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Provision
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {request.intended_use && (
                      <div>
                        <h4 className="font-medium text-sm">Intended Use</h4>
                        <p className="text-sm text-muted-foreground">{request.intended_use}</p>
                      </div>
                    )}
                    <div className="flex gap-4 text-sm">
                      {request.industry && (
                        <div>
                          <span className="font-medium">Industry:</span> {request.industry}
                        </div>
                      )}
                      {request.company_size && (
                        <div>
                          <span className="font-medium">Company Size:</span> {request.company_size}
                        </div>
                      )}
                    </div>
                    {request.review_notes && (
                      <div>
                        <h4 className="font-medium text-sm">Review Notes</h4>
                        <p className="text-sm text-muted-foreground">{request.review_notes}</p>
                      </div>
                    )}
                    {request.rejection_reason && (
                      <div>
                        <h4 className="font-medium text-sm text-red-600">Rejection Reason</h4>
                        <p className="text-sm text-red-600">{request.rejection_reason}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {requests.length === 0 && (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center text-muted-foreground">
                  No signup requests found.
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Review Dialog */}
        <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {actionType === 'approve' && 'Approve Request'}
                {actionType === 'reject' && 'Reject Request'}
                {actionType === 'provision' && 'Provision Account'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {selectedRequest && (
                <div className="space-y-2">
                  <p className="text-sm">
                    <strong>Organization:</strong> {selectedRequest.organization_name}
                  </p>
                  <p className="text-sm">
                    <strong>Contact:</strong> {selectedRequest.contact_name} ({selectedRequest.contact_email})
                  </p>
                </div>
              )}
              
              {actionType === 'reject' && (
                <div>
                  <label className="text-sm font-medium">Rejection Reason *</label>
                  <Textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Please provide a reason for rejection..."
                    rows={3}
                  />
                </div>
              )}
              
              <div>
                <label className="text-sm font-medium">Review Notes</label>
                <Textarea
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="Optional notes about this request..."
                  rows={3}
                />
              </div>
              
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setReviewDialogOpen(false)}
                  disabled={actionLoading}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmitReview}
                  disabled={actionLoading || (actionType === 'reject' && !rejectionReason)}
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
      </Layout>
    </ProtectedRoute>
  );
} 