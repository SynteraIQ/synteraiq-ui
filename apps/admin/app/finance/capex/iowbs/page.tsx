'use client';

import React, { useState } from 'react';
import { IOWBSConversation } from './components/IOWBSConversation';
import { IOWBSInsightsPanel } from './components/IOWBSInsightsPanel';
import { 
  Button, 
  ChatProvider
} from '@synteraiq/design-system';
import { 
  X,
  ChevronLeft,
  FileText,
  Search
} from 'lucide-react';
import type { 
  IOWBSItem,
  IOWBSData,
  IOWBSConversationState 
} from './types';

export default function IOWBSIQPage() {
  const [conversationState, setConversationState] = useState<IOWBSConversationState | null>(null);
  const [sessionId, setSessionId] = useState<string>(`iowbs:${crypto.randomUUID()}`);
  const [showInsights, setShowInsights] = useState(true);
  const [activeTab, setActiveTab] = useState<'active' | 'pending'>('active');
  const [selectedItem, setSelectedItem] = useState<IOWBSItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Sample IO/WBS data
  const iowbsData: IOWBSData = {
    active: [
      {
        id: 'IO-2024-001',
        type: 'IO',
        title: 'IT Infrastructure Upgrade',
        department: 'IT',
        costCenter: 'CC001',
        amount: '₹25L',
        status: 'active' as const,
        createdBy: 'John Doe',
        createdDate: '2024-01-15',
        approvedBy: 'Priya Sharma',
        validity: '2024-12-31'
      },
      {
        id: 'WBS-2024-015',
        type: 'WBS',
        title: 'Marketing Campaign Q1',
        department: 'Marketing',
        costCenter: 'CC003',
        amount: '₹15L',
        status: 'active' as const,
        createdBy: 'Emily Davis',
        createdDate: '2024-01-10',
        approvedBy: 'Michael Chen',
        validity: '2024-03-31'
      },
      {
        id: 'IO-2024-003',
        type: 'IO',
        title: 'Facility Maintenance',
        department: 'Facilities',
        costCenter: 'CC001',
        amount: '₹10L',
        status: 'active' as const,
        createdBy: 'Sarah Williams',
        createdDate: '2024-01-05',
        approvedBy: 'Priya Sharma',
        validity: '2024-12-31'
      }
    ],
    pending: [
      {
        id: 'IO-2024-004',
        type: 'IO',
        title: 'Security System Upgrade',
        department: 'Security',
        costCenter: 'CC001',
        amount: '₹35L',
        status: 'pending_approval' as const,
        createdBy: 'Rajesh Kumar',
        createdDate: '2024-01-16',
        pendingWith: 'Finance Manager',
        daysWaiting: 2
      },
      {
        id: 'WBS-2024-016',
        type: 'WBS',
        title: 'Product Development Phase 2',
        department: 'R&D',
        costCenter: 'CC003',
        amount: '₹50L',
        status: 'pending_approval' as const,
        createdBy: 'Tom Wilson',
        createdDate: '2024-01-14',
        pendingWith: 'CFO',
        daysWaiting: 4
      }
    ],
    statistics: {
      totalActive: 18,
      pendingApproval: 5,
      approvedThisMonth: 12,
      totalValue: '₹3.2Cr',
      avgApprovalTime: '2.5 days'
    }
  };
  
  const filteredItems = [...iowbsData.active, ...iowbsData.pending].filter(item => {
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      return (
        item.id.toLowerCase().includes(query) ||
        item.title.toLowerCase().includes(query) ||
        item.department.toLowerCase().includes(query) ||
        item.createdBy.toLowerCase().includes(query)
      );
    }
    return true;
  });

  return (
    <div className="flex h-[calc(100vh-var(--header-h,64px))] bg-background">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Dashboard View - Default */}
        {!conversationState && (
          <div className="flex-1 overflow-hidden">
            <div className="h-full px-6 py-4 space-y-4">
              {/* Header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-indigo-500/20 to-indigo-600/20 rounded-lg">
                  <FileText className="h-4 w-4 text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">IO/WBS IQ</h2>
                  <p className="text-xs text-muted-foreground">
                    Internal Orders & Work Breakdown Structure • {iowbsData.statistics.totalActive} active
                  </p>
                </div>
              </div>

              {/* Key Metrics */}
              <div className="grid grid-cols-5 gap-3 mb-4">
                <div className="p-3 bg-muted/30 rounded-lg border border-border/50">
                  <div className="text-xs text-muted-foreground mb-1">Active</div>
                  <div className="text-xl font-semibold">{iowbsData.statistics.totalActive}</div>
                </div>
                <div className="p-3 bg-orange-50/50 dark:bg-orange-950/20 rounded-lg border border-orange-200/50 dark:border-orange-900/30">
                  <div className="text-xs text-orange-700 dark:text-orange-400 mb-1">Pending</div>
                  <div className="text-xl font-semibold text-orange-600">{iowbsData.statistics.pendingApproval}</div>
                </div>
                <div className="p-3 bg-muted/30 rounded-lg border border-border/50">
                  <div className="text-xs text-muted-foreground mb-1">This Month</div>
                  <div className="text-xl font-semibold">{iowbsData.statistics.approvedThisMonth}</div>
                </div>
                <div className="p-3 bg-muted/30 rounded-lg border border-border/50">
                  <div className="text-xs text-muted-foreground mb-1">Total Value</div>
                  <div className="text-xl font-semibold">{iowbsData.statistics.totalValue}</div>
                </div>
                <div className="p-3 bg-green-50/50 dark:bg-green-950/20 rounded-lg border border-green-200/50 dark:border-green-900/30">
                  <div className="text-xs text-green-700 dark:text-green-400 mb-1">Avg Time</div>
                  <div className="text-xl font-semibold text-green-600">{iowbsData.statistics.avgApprovalTime}</div>
                </div>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search by ID, title, department, or creator..."
                  className="w-full pl-10 pr-4 py-2 text-sm border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Tabs */}
              <div className="flex gap-2 border-b">
                <button
                  onClick={() => setActiveTab('active')}
                  className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === 'active'
                      ? 'text-primary border-primary'
                      : 'text-muted-foreground border-transparent hover:text-foreground'
                  }`}
                >
                  Active ({iowbsData.active.length})
                </button>
                <button
                  onClick={() => setActiveTab('pending')}
                  className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === 'pending'
                      ? 'text-primary border-primary'
                      : 'text-muted-foreground border-transparent hover:text-foreground'
                  }`}
                >
                  Pending Approval ({iowbsData.pending.length})
                </button>
              </div>

              {/* List */}
              <div className="flex-1 overflow-y-auto space-y-2">
                {activeTab === 'active' && (
                  <>
                    {iowbsData.active
                      .filter(item => !searchQuery || filteredItems.includes(item))
                      .map((item) => (
                      <div
                        key={item.id}
                        className="p-3 border rounded-lg hover:bg-muted/30 cursor-pointer transition-colors"
                        onClick={() => {
                          setSelectedItem(item);
                          setConversationState({ 
                            message: `Show details for ${item.id}`,
                            action: 'view_details',
                            item
                          });
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className={`px-2 py-0.5 text-xs font-medium rounded ${
                              item.type === 'IO' 
                                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                                : 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                            }`}>
                              {item.type}
                            </span>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-sm">{item.id}</span>
                                <span className="text-sm">- {item.title}</span>
                              </div>
                              <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                                <span>{item.department}</span>
                                <span>•</span>
                                <span>{item.amount}</span>
                                <span>•</span>
                                <span>Valid till {item.validity}</span>
                              </div>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedItem(item);
                              setConversationState({ 
                                message: `I want to modify ${item.id}`,
                                action: 'modify',
                                item
                              });
                            }}
                          >
                            Modify
                          </Button>
                        </div>
                      </div>
                    ))}
                  </>
                )}
                
                {activeTab === 'pending' && (
                  <>
                    {iowbsData.pending
                      .filter(item => !searchQuery || filteredItems.includes(item))
                      .map((item) => (
                      <div
                        key={item.id}
                        className="p-3 border rounded-lg hover:bg-muted/30 cursor-pointer transition-colors"
                        onClick={() => {
                          setSelectedItem(item);
                          setConversationState({ 
                            message: `Check status of ${item.id}`,
                            action: 'check_status',
                            item
                          });
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className={`px-2 py-0.5 text-xs font-medium rounded ${
                              item.type === 'IO' 
                                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                                : 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                            }`}>
                              {item.type}
                            </span>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-sm">{item.id}</span>
                                <span className="text-sm">- {item.title}</span>
                              </div>
                              <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                                <span>{item.department}</span>
                                <span>•</span>
                                <span>{item.amount}</span>
                                <span>•</span>
                                <span className="text-orange-600">Pending with {item.pendingWith}</span>
                                <span>•</span>
                                <span>{item.daysWaiting} days</span>
                              </div>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-orange-600 hover:text-orange-700"
                            onClick={(e) => {
                              e.stopPropagation();
                              setConversationState({ 
                                message: `Follow up on ${item.id}`,
                                action: 'follow_up',
                                item
                              });
                            }}
                          >
                            Follow Up
                          </Button>
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>

              {/* Bottom Action Bar */}
              <div className="border-t pt-3">
                <div className="flex gap-2 justify-center">
                  <Button
                    size="sm"
                    onClick={() => setConversationState({ action: 'create_io', message: 'I want to create a new Internal Order' })}
                  >
                    Create New IO
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setConversationState({ action: 'create_wbs', message: 'I want to create a new WBS Element' })}
                  >
                    Create New WBS
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Active Conversation */}
        {conversationState && (
          <div className="flex-1 overflow-hidden relative">
            <ChatProvider>
              <IOWBSConversation
                iowbsData={iowbsData}
                onState={(state, id) => {
                  setConversationState(state);
                  if (id) setSessionId(id);
                }}
                onItemSelect={(item) => {
                  setSelectedItem(item);
                  setShowInsights(true);
                }}
                onBackToDashboard={() => {
                  setConversationState(null);
                  setSelectedItem(null);
                }}
                seedMessage={conversationState.message || `/start_${conversationState.action || 'iowbs'}`}
                initialSessionId={sessionId}
                selectedItem={conversationState?.item}
              />
            </ChatProvider>
          </div>
        )}
      </div>

      {/* Right Sidebar - Insights */}
      {showInsights && conversationState && (
        <div className="w-[50%] min-w-[420px] max-w-[600px] border-l bg-muted/10 flex flex-col">
          {/* Header */}
          <div className="border-b border-border/30">
            <div className="p-3">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <h2 className="text-base font-medium text-foreground truncate">
                    {selectedItem ? `${selectedItem.id} - ${selectedItem.title}` : 'IO/WBS Details'}
                  </h2>
                  <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                    {selectedItem && (
                      <>
                        <span>{selectedItem.type}</span>
                        <span>•</span>
                        <span>{selectedItem.department}</span>
                        <span>•</span>
                        <span>{selectedItem.amount}</span>
                      </>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => setShowInsights(false)}
                  className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted/50 transition-colors flex items-center justify-center"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            <IOWBSInsightsPanel 
              iowbsData={iowbsData}
              selectedItem={selectedItem}
              sessionId={sessionId}
            />
          </div>
        </div>
      )}
      
      {/* Floating button to reopen insights */}
      {!showInsights && conversationState && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowInsights(true)}
          className="fixed right-4 top-20 z-50"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Details
        </Button>
      )}
    </div>
  );
}