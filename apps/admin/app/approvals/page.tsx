'use client';

import { AIPopup, Button, StatsCard, Loading, DonutChart, Card, CardContent, CardHeader, CardTitle, CardDescription } from '@synteraiq/design-system';
import { useToggle } from '@synteraiq/utils';
import { CheckCircle, Clock, FileText, Plus, ThumbsUp, XCircle } from 'lucide-react';
import Link from 'next/link';
import AssistantFlow from './assistant/AssistantFlow';
import { useFetchApprovals } from './hooks/useFetchApprovals';
import { Approval } from './types';

export default function ApprovalsPage() {
  const { data: approvals = [], isLoading } = useFetchApprovals();
  const { isOpen: isAIPopupOpen, toggle: toggleAIPopup, close: closeAIPopup } = useToggle(false);

  const renderApprovalPage = () => {

    if (isLoading) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 p-6">
          <div className="max-w-7xl mx-auto">
            <Loading size="lg" text="Loading approvals..." />
          </div>
        </div>
      );
    }
  
    if (approvals.length === 0) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 p-6">
          <div className="max-w-7xl mx-auto">
            {/* Enhanced Header */}
            <div className="flex items-center justify-between mb-12">
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-green-800 bg-clip-text text-transparent">Approvals</h1>
                <p className="text-gray-700 mt-3 text-lg">Manage and review approval requests</p>
              </div>
            </div>
  
            {/* Enhanced Empty State */}
            <div className="bg-white rounded-xl shadow-lg border-0 p-8 sm:p-12 text-center max-w-2xl mx-auto">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="h-8 w-8 sm:h-10 sm:w-10 text-green-600" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">No approval requests yet</h3>
              <p className="text-gray-600 mb-6 sm:mb-8 text-base sm:text-lg max-w-md mx-auto leading-relaxed">
                Approval requests will appear here when CapEx proposals are submitted for review. Get started by creating your first proposal.
              </p>
              <Link href="/capex-proposal">
                <Button className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg hover:shadow-xl transition-all duration-300 px-6 sm:px-8 py-2.5 sm:py-3 text-base sm:text-lg w-full sm:w-auto">
                  <Plus className="h-4 w-4 sm:h-5 sm:w-5 mr-2 sm:mr-3" />
                  Create CapEx Proposal
                </Button>
              </Link>
            </div>
          </div>
        </div>
      );
    }
  
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-green-800 bg-clip-text text-transparent">
                Approvals
              </h1>
              <p className="text-gray-700 mt-2 text-lg">
                Manage and review approval requests
              </p>
            </div>
            <Link href="/capex-proposal">
              <Button className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg">
                <Plus className="h-4 w-4 mr-2" />
                Create CapEx Proposal
              </Button>
            </Link>
          </div>
  
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <StatsCard
              title="Total Requests"
              value={approvals.length}
              icon={<FileText className="h-6 w-6" />}
              variant="blue"
              change={12}
              changeType="increase"
            />
            <StatsCard
              title="Pending"
              value={approvals.filter((a: Approval) => a.status === 'pending').length}
              icon={<Clock className="h-6 w-6" />}
              variant="orange"
              change={-5}
              changeType="decrease"
            />
            <StatsCard
              title="Approved"
              value={approvals.filter((a: Approval) => a.status === 'approved').length}
              icon={<ThumbsUp className="h-6 w-6" />}
              variant="green"
              change={18}
              changeType="increase"
            />
            <StatsCard
              title="Rejected"
              value={approvals.filter((a: Approval) => a.status === 'rejected').length}
              icon={<XCircle className="h-6 w-6" />}
              variant="red"
              change={-25}
              changeType="decrease"
            />
          </div>
  
          {/* Approval Status Distribution Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-white border border-gray-200 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-900">Approval Status Distribution</CardTitle>
                <CardDescription className="text-gray-600">Overview of approval request statuses</CardDescription>
              </CardHeader>
              <CardContent>
                <DonutChart
                  data={[
                    { name: 'Pending', value: approvals.filter((a: Approval) => a.status === 'pending').length },
                    { name: 'Approved', value: approvals.filter((a: Approval) => a.status === 'approved').length },
                    { name: 'Rejected', value: approvals.filter((a: Approval) => a.status === 'rejected').length }
                  ]}
                  centerText={{
                    value: approvals.length,
                    label: 'Total'
                  }}
                  colors={['#F59E0B', '#10B981', '#EF4444']}
                  height={300}
                  innerRadius="65%"
                  outerRadius="85%"
                />
              </CardContent>
            </Card>
          </div>
  
        </div>
      </div>
    );
  }


  return (
    <>
    {renderApprovalPage()}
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