'use client';

import { Button } from '@ui/button';
import {
  CheckCircle,
  Plus
} from 'lucide-react';
import Link from 'next/link';

export default function ApprovalsPage() {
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