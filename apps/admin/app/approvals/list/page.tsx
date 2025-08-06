'use client';

import { AIPopup, AIPopupWrapper, Button, Card, CardContent, formatCurrency } from "@synteraiq/design-system";
import { AlertCircle, ArrowLeft, Calendar, Clock, DollarSign, Plus } from 'lucide-react';
import Link from 'next/link';

// Import reusable components
import { cn } from "@/lib/utils";
import { useRouter } from 'next/navigation';
import { useFetchApprovals } from '../../../shared/fetch/useFetchApprovals';
import AssistantFlow from "../assistant/AssistantFlow";
import { messageSuggestions } from "../assistant/messageSuggestions";
import { useApprovalStats } from '../hooks/useApprovalStats';
import { Approval } from '../types';
import { ApprovalsList } from './ApprovalsList';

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
    <AIPopupWrapper>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 p-6">
        <div>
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

      
        <AIPopup
            title="Approvals Assistant"
            headerClassName="bg-gradient-to-r from-green-500 to-green-600"
            messageSuggestions={messageSuggestions}
          >
            <AssistantFlow showListOption={false} />
          </AIPopup>
      </div>
    </AIPopupWrapper>
  );
}