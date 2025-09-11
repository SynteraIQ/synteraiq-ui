'use client';

import React from 'react';
import { Card } from '@synteraiq/design-system';
import { 
  FileText,
  Calendar,
  DollarSign,
  Building,
  CheckCircle,
  Clock,
  AlertCircle,
  TrendingUp,
  Users,
  FileCheck
} from 'lucide-react';
import type { IOWBSData, IOWBSItem } from '../types';

interface IOWBSInsightsPanelProps {
  iowbsData: IOWBSData;
  selectedItem?: IOWBSItem | null;
  sessionId: string;
}

export function IOWBSInsightsPanel({ 
  iowbsData, 
  selectedItem, 
  sessionId 
}: IOWBSInsightsPanelProps) {

  if (selectedItem) {
    // Show details for selected item
    return (
      <div className="h-full overflow-y-auto space-y-4 p-4">
        {/* Item Details */}
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" />
            {selectedItem.type} Details
          </h3>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-2 bg-muted/30 rounded">
                <div className="text-xs text-muted-foreground">ID</div>
                <div className="text-sm font-medium">{selectedItem.id}</div>
              </div>
              <div className="p-2 bg-muted/30 rounded">
                <div className="text-xs text-muted-foreground">Type</div>
                <div className="text-sm font-medium">{selectedItem.type}</div>
              </div>
              <div className="p-2 bg-muted/30 rounded">
                <div className="text-xs text-muted-foreground">Department</div>
                <div className="text-sm font-medium">{selectedItem.department}</div>
              </div>
              <div className="p-2 bg-muted/30 rounded">
                <div className="text-xs text-muted-foreground">Cost Center</div>
                <div className="text-sm font-medium">{selectedItem.costCenter}</div>
              </div>
            </div>
            
            <div className="p-3 bg-muted/30 rounded">
              <div className="text-xs text-muted-foreground mb-1">Title</div>
              <div className="text-sm font-medium">{selectedItem.title}</div>
            </div>
            
            <div className="p-3 bg-muted/30 rounded">
              <div className="text-xs text-muted-foreground mb-1">Budget</div>
              <div className="text-lg font-bold">{selectedItem.amount}</div>
            </div>
          </div>
        </Card>

        {/* Status Information */}
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            {selectedItem.status === 'active' ? (
              <CheckCircle className="h-4 w-4 text-green-600" />
            ) : (
              <Clock className="h-4 w-4 text-orange-600" />
            )}
            Status Information
          </h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
              <span className="text-sm">Status</span>
              <span className={`px-2 py-1 rounded-full text-xs ${
                selectedItem.status === 'active' 
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                  : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
              }`}>
                {selectedItem.status.replace('_', ' ')}
              </span>
            </div>
            
            {selectedItem.status === 'active' ? (
              <>
                <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
                  <span className="text-sm">Created By</span>
                  <span className="text-sm font-medium">{selectedItem.createdBy}</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
                  <span className="text-sm">Created Date</span>
                  <span className="text-sm">{selectedItem.createdDate}</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
                  <span className="text-sm">Approved By</span>
                  <span className="text-sm font-medium">{selectedItem.approvedBy}</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
                  <span className="text-sm">Valid Till</span>
                  <span className="text-sm">{selectedItem.validity}</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
                  <span className="text-sm">Pending With</span>
                  <span className="text-sm font-medium text-orange-600">{selectedItem.pendingWith}</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
                  <span className="text-sm">Days Waiting</span>
                  <span className="text-sm font-medium">{selectedItem.daysWaiting} days</span>
                </div>
                <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-orange-600 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-medium text-orange-900 dark:text-orange-100">
                        Awaiting Approval
                      </p>
                      <p className="text-orange-700 dark:text-orange-300 mt-1">
                        Expected approval within 1-2 business days
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </Card>

        {/* Actions */}
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-3">Available Actions</h3>
          <div className="space-y-2">
            {selectedItem.status === 'active' ? (
              <>
                <button className="w-full text-left p-2 hover:bg-muted/30 rounded transition-colors text-sm">
                  📝 Modify Details
                </button>
                <button className="w-full text-left p-2 hover:bg-muted/30 rounded transition-colors text-sm">
                  📅 Extend Validity
                </button>
                <button className="w-full text-left p-2 hover:bg-muted/30 rounded transition-colors text-sm">
                  💰 Update Budget
                </button>
                <button className="w-full text-left p-2 hover:bg-muted/30 rounded transition-colors text-sm">
                  📊 View Usage Report
                </button>
              </>
            ) : (
              <>
                <button className="w-full text-left p-2 hover:bg-muted/30 rounded transition-colors text-sm">
                  📧 Send Reminder
                </button>
                <button className="w-full text-left p-2 hover:bg-muted/30 rounded transition-colors text-sm">
                  ⚡ Expedite Request
                </button>
                <button className="w-full text-left p-2 hover:bg-muted/30 rounded transition-colors text-sm">
                  👁️ View Approval Chain
                </button>
                <button className="w-full text-left p-2 hover:bg-muted/30 rounded transition-colors text-sm">
                  ❌ Cancel Request
                </button>
              </>
            )}
          </div>
        </Card>
      </div>
    );
  }

  // Show general insights
  return (
    <div className="h-full overflow-y-auto space-y-4 p-4">
      {/* Overview Stats */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          Overview
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-muted/30 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Total Active</span>
              <FileText className="h-3 w-3 text-muted-foreground" />
            </div>
            <div className="text-lg font-bold mt-1">{iowbsData.statistics.totalActive}</div>
          </div>
          <div className="p-3 bg-muted/30 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Pending</span>
              <Clock className="h-3 w-3 text-muted-foreground" />
            </div>
            <div className="text-lg font-bold mt-1 text-orange-600">{iowbsData.statistics.pendingApproval}</div>
          </div>
          <div className="p-3 bg-muted/30 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">This Month</span>
              <CheckCircle className="h-3 w-3 text-muted-foreground" />
            </div>
            <div className="text-lg font-bold mt-1">{iowbsData.statistics.approvedThisMonth}</div>
          </div>
          <div className="p-3 bg-muted/30 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Total Value</span>
              <DollarSign className="h-3 w-3 text-muted-foreground" />
            </div>
            <div className="text-lg font-bold mt-1">{iowbsData.statistics.totalValue}</div>
          </div>
        </div>
      </Card>

      {/* Process Information */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <FileCheck className="h-4 w-4 text-primary" />
          Creation Process
        </h3>
        <div className="space-y-3">
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
              Internal Order (IO)
            </div>
            <div className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
              <p>• For cost collection and tracking</p>
              <p>• Department-specific budgets</p>
              <p>• Valid for full financial year</p>
              <p>• Requires Finance approval</p>
            </div>
          </div>
          
          <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
            <div className="text-sm font-medium text-purple-900 dark:text-purple-100 mb-2">
              WBS Element
            </div>
            <div className="text-xs text-purple-700 dark:text-purple-300 space-y-1">
              <p>• Project-based structure</p>
              <p>• Deliverable tracking</p>
              <p>• Hierarchical breakdown</p>
              <p>• Time-bound execution</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Approval Workflow */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" />
          Approval Workflow
        </h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
            <span className="text-sm">{"< ₹10L"}</span>
            <span className="text-xs text-muted-foreground">Finance Manager</span>
          </div>
          <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
            <span className="text-sm">₹10L - ₹50L</span>
            <span className="text-xs text-muted-foreground">Sr. Finance Manager</span>
          </div>
          <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
            <span className="text-sm">{"> ₹50L"}</span>
            <span className="text-xs text-muted-foreground">CFO</span>
          </div>
        </div>
        <div className="mt-3 p-2 bg-green-50 dark:bg-green-900/20 rounded text-xs text-green-700 dark:text-green-300">
          Average approval time: {iowbsData.statistics.avgApprovalTime}
        </div>
      </Card>

      {/* Tips */}
      <Card className="p-4 bg-muted/30">
        <h3 className="text-sm font-semibold mb-3">Quick Tips</h3>
        <div className="space-y-2 text-xs text-muted-foreground">
          <p>💡 Provide clear business justification for faster approvals</p>
          <p>💡 Include detailed deliverables for WBS elements</p>
          <p>💡 Follow up after 3 days if pending</p>
          <p>💡 Extend validity before expiration to avoid disruption</p>
        </div>
      </Card>
    </div>
  );
}