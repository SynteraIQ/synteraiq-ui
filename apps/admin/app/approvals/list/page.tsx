'use client';

import { Button, Card, CardContent } from "@synteraiq/design-system";
import { Plus, ArrowLeft, Clock, Calendar, AlertCircle, DollarSign } from 'lucide-react';
import Link from 'next/link';
import { formatCurrency } from "@synteraiq/design-system";
import CombinedAssistantFlow from '../assistant/CombinedAssistantFlow';

// Import reusable components
import { ApprovalsList } from './ApprovalsList';
import { useRouter } from 'next/navigation';
import { Approval } from '../types';
import { useFetchApprovals } from '../../../shared/fetch/useFetchApprovals';
import { useApprovalStats } from '../hooks/useApprovalStats';

export default function ApprovalsListPage() {
  // Removed popup state - assistant is always visible
  const { data: approvals = [] } = useFetchApprovals();
  const stats = useApprovalStats(approvals);

  const router = useRouter();
  const navigateToApprovalsDetails = (approval: Approval) => {
    // Navigate to the approval details page
    router.push(`/approvals/${approval.id}`);
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 p-6">
      <div className="max-w-7xl mx-auto pr-96">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Link href="/approvals">
              <Button
                variant="ghost"
                size="sm"
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Button>
            </Link>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-green-800 bg-clip-text text-transparent">
                Approvals List
              </h1>
              <p className="text-gray-700 mt-2 text-lg">
                Manage and review approval requests
              </p>
            </div>
          </div>
          <Link href="/capex-proposal">
            <Button className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg">
              <Plus className="h-4 w-4 mr-2" />
              Create CapEx Proposal
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="bg-white border-0 shadow-md hover:shadow-lg transition-shadow duration-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
                  <p className="text-sm text-gray-600 mt-1">PENDING</p>
                </div>
                <Clock className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-0 shadow-md hover:shadow-lg transition-shadow duration-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.thisWeek}</p>
                  <p className="text-sm text-gray-600 mt-1">THIS WEEK</p>
                </div>
                <Calendar className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-0 shadow-md hover:shadow-lg transition-shadow duration-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.overdue}</p>
                  <p className="text-sm text-gray-600 mt-1">OVERDUE</p>
                </div>
                <AlertCircle className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-0 shadow-md hover:shadow-lg transition-shadow duration-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalValue)}</p>
                  <p className="text-sm text-gray-600 mt-1">TOTAL VALUE</p>
                </div>
                <DollarSign className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Approvals List Component */}
        <ApprovalsList onSelectApproval={navigateToApprovalsDetails} />
      </div>

      {/* AI Assistant Panel - Always Open */}
      <div className="fixed bottom-4 sm:bottom-8 md:bottom-12 right-4 sm:right-6 w-72 sm:w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-30">
        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-3 rounded-t-lg">
          <h3 className="text-sm font-semibold">Approvals Assistant</h3>
        </div>
        <div className="h-[calc(60vh)] sm:h-[calc(55vh)] md:h-[calc(50vh)] flex flex-col overflow-hidden">
          <CombinedAssistantFlow />
        </div>
      </div>
    </div>
  );
}