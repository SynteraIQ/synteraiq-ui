'use client';

import { AIPopup, AIPopupWrapper, Card, CardContent, Loading, ActionSuggestions } from "@synteraiq/design-system";
import { CheckCircle, Clock, FileText, PauseCircle, XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFetchApprovals } from '../../shared/fetch/useFetchApprovals';
import AssistantFlow from "./assistant/AssistantFlow";
import { Approval } from './types';
import { messageSuggestions } from "./assistant/messageSuggestions";
import { ApprovalsList } from './ApprovalsList';

export default function ApprovalsPage() {
  const { data: approvals = [], isLoading } = useFetchApprovals();
  // Removed popup state - assistant is always visible
  // const stats = useApprovalStats(approvals);
  const router = useRouter();
  
  const navigateToApprovalDetails = (approval: Approval) => {
    // Navigate to the approval details page
    router.push(`/approvals/${approval.id}`);
  };

  const renderApprovalPage = () => {

    if (isLoading) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 p-6">
          <div>
            <Loading size="lg" text="Loading approvals..." />
          </div>
        </div>
      );
    }

    if (approvals.length === 0) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 p-6">
          <div>
            {/* Enhanced Header */}
            <div className="flex items-center justify-between mb-12">
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-green-800 bg-clip-text text-transparent">Approvals</h1>
              </div>
            </div>

            {/* Enhanced Empty State */}
            {/* Enhanced Empty State - Smaller Size */}
            <div className="bg-white rounded-lg shadow-md border-0 p-6 text-center max-w-lg mx-auto">
              <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">No approval requests yet</h3>
              <p className="text-gray-600 mb-4 text-sm max-w-sm mx-auto leading-relaxed">
                Approval requests will appear here when CapEx proposals are submitted for review. Get started by creating your first proposal.
              </p>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen p-6">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-green-800 bg-clip-text text-transparent">
                Approvals
              </h1>
            </div>
        
          </div>

          {/* Simplified Dashboard Stats - Compact */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mb-4">
            {/* Total Approval Requests */}
            <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xl font-bold text-gray-900">{approvals.length}</p>
                    <p className="text-xs text-gray-500">Total</p>
                  </div>
                  <div className="p-1.5 bg-blue-100 rounded-full">
                    <FileText className="h-4 w-4 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Pending Approvals */}
            <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xl font-bold text-orange-600">{approvals.filter((a: Approval) => a.status === 'pending_approval').length}</p>
                    <p className="text-xs text-gray-500">Pending Approval</p>
                  </div>
                  <div className="p-1.5 bg-orange-100 rounded-full">
                    <Clock className="h-4 w-4 text-orange-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* On-Hold */}
            <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xl font-bold text-yellow-600">{approvals.filter((a: Approval) => a.status === 'on_hold').length}</p>
                    <p className="text-xs text-gray-500">On-Hold</p>
                  </div>
                  <div className="p-1.5 bg-yellow-100 rounded-full">
                    <PauseCircle className="h-4 w-4 text-yellow-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Rejected */}
            <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xl font-bold text-red-600">{approvals.filter((a: Approval) => a.status === 'rejected').length}</p>
                    <p className="text-xs text-gray-500">Rejected</p>
                  </div>
                  <div className="p-1.5 bg-red-100 rounded-full">
                    <XCircle className="h-4 w-4 text-red-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Approved */}
            <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xl font-bold text-green-600">{approvals.filter((a: Approval) => a.status === 'approved').length}</p>
                    <p className="text-xs text-gray-500">Approved</p>
                  </div>
                  <div className="p-1.5 bg-green-100 rounded-full">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>


          {/* Quick Actions */}
          <div className="mb-6">
            <ActionSuggestions 
              title="Quick actions:"
              suggestions={[
                {
                  id: 'bulk-approve',
                  label: 'Bulk approve pending',
                  icon: '✅',
                  action: () => router.push('/approvals?action=bulk-approve'),
                  variant: 'primary'
                },
                {
                  id: 'export-report',
                  label: 'Export approvals report',
                  icon: '📊',
                  action: () => console.log('Export report'),
                  variant: 'default'
                },
                {
                  id: 'filter-pending',
                  label: 'Show only pending',
                  icon: '⏳',
                  action: () => console.log('Filter pending'),
                  variant: 'default'
                },
                {
                  id: 'set-delegates',
                  label: 'Set approval delegates',
                  icon: '👥',
                  action: () => console.log('Set delegates'),
                  variant: 'default'
                },
                {
                  id: 'auto-approval',
                  label: 'Configure auto-approval',
                  icon: '⚙️',
                  action: () => console.log('Auto approval'),
                  variant: 'default'
                },
                {
                  id: 'create-proposal',
                  label: 'Create new CapEx proposal',
                  icon: '➕',
                  action: () => router.push('/finance/capex/proposal'),
                  variant: 'secondary'
                }
              ]}
            />
          </div>

          {/* Approvals List */}
          <div className="mt-6">
            <ApprovalsList 
              approvals={approvals}
              onSelectApproval={navigateToApprovalDetails}
              showFilters={true}
            />
          </div>

        </div>
      </div>
    );
  }


  return (
    <AIPopupWrapper>
      {renderApprovalPage()}
      <AIPopup
        title="Approvals Assistant"
        headerClassName="bg-gradient-to-r from-green-500 to-green-600"
        messageSuggestions={messageSuggestions}
      >
        <AssistantFlow />
      </AIPopup>
    </AIPopupWrapper>
  )
}