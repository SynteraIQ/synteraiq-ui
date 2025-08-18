'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Button, Card, Input } from '@synteraiq/design-system';
import { 
  ArrowLeft, 
  Shield,
  Users,
  Lock,
  Unlock,
  UserCheck,
  UserPlus,
  Settings,
  AlertTriangle,
  Send,
  MessageSquare
} from 'lucide-react';
import { useChat } from '@synteraiq/design-system/components/ai-chat/ChatProvider';

interface RBACConversationProps {
  rbacData: any;
  onState?: (state: any, sessionId?: string) => void;
  onItemSelect?: (item: any) => void;
  onBackToDashboard?: () => void;
  seedMessage?: string;
  initialSessionId?: string;
  selectedRole?: any;
}

export function RBACConversation({ 
  rbacData,
  onState, 
  onItemSelect,
  onBackToDashboard,
  seedMessage, 
  initialSessionId,
  selectedRole 
}: RBACConversationProps) {
  const { appendMessage, messages } = useChat();
  const [sessionId] = useState(() => initialSessionId ?? `rbac:${crypto.randomUUID()}`);
  const [inputValue, setInputValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [showSuggestedActions, setShowSuggestedActions] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    
    if (seedMessage) {
      if (seedMessage === '/start_rbac') {
        appendMessage(
          'Welcome to RBAC IQ!\n\n' +
          'I help you manage:\n' +
          '• User roles and permissions\n' +
          '• Access requests and delegations\n' +
          '• Compliance and security\n\n' +
          'What can I help you with?',
          'bot'
        );
        setTimeout(() => {
          setShowSuggestedActions(true);
        }, 1000);
      } else if (seedMessage?.includes('Show pending access requests')) {
        appendMessage(seedMessage, 'user');
        handleAccessRequests();
      } else if (seedMessage?.includes('Show details for')) {
        appendMessage(seedMessage, 'user');
        handleRoleDetails(selectedRole);
      } else {
        appendMessage(seedMessage, 'user');
        handleQuery(seedMessage);
      }
    }
  }, [seedMessage, rbacData]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ 
      top: scrollRef.current.scrollHeight, 
      behavior: 'smooth' 
    });
  }, [messages]);

  const handleAccessRequests = () => {
    setBusy(true);
    setTimeout(() => {
      appendMessage(
        `Pending Access Requests (${rbacData.statistics.pendingAccessRequests}):\n\n` +
        `1. John Doe\n` +
        `   Finance Manager role (30 days)\n` +
        `   Awaiting CFO approval\n\n` +
        `2. Emily Davis\n` +
        `   Analytics IQ org access (60 days)\n` +
        `   Pending Finance Manager review\n\n` +
        `3. Alex Johnson\n` +
        `   Approval limit ₹15L (6 months)\n` +
        `   Requires Department Head approval\n\n` +
        `Quick actions: Approve all | Review individually`,
        'bot'
      );
      setBusy(false);
      setShowSuggestedActions(true);
    }, 1000);
  };

  const handleRoleDetails = (role: any) => {
    if (!role) return;
    setBusy(true);
    setTimeout(() => {
      appendMessage(
        `${role.name} Role\n\n` +
        `Level ${role.level} • ${role.users.length} users\n\n` +
        `Users:\n` +
        role.users.slice(0, 5).map((user: string) => `• ${user}`).join('\n') + 
        (role.users.length > 5 ? `\n• +${role.users.length - 5} more` : '') + '\n\n' +
        `Key Permissions:\n` +
        `• Approval Limit: ${role.permissions.approvalsIQ.approvalLimit === 999 ? 'Unlimited' : role.permissions.approvalsIQ.approvalLimit > 0 ? '₹' + role.permissions.approvalsIQ.approvalLimit + 'L' : 'None'}\n` +
        `• Data Scope: ${role.permissions.analyticsIQ.dataScope}\n` +
        `• Can Delegate: ${role.permissions.approvalsIQ.canDelegate ? 'Yes' : 'No'}\n` +
        `• Can Create: ${role.permissions.proposalIQ.create ? 'Yes' : 'No'}`,
        'bot'
      );
      setBusy(false);
      setShowSuggestedActions(true);
    }, 1000);
  };

  const handleQuery = (query: string) => {
    const lowerQuery = query.toLowerCase();
    
    setTimeout(() => {
      if (lowerQuery.includes('add user') || lowerQuery.includes('new user')) {
        appendMessage(
          `Add New User\n\n` +
          `Available Roles:\n` +
          rbacData.roles.map((role: any) => 
            `• ${role.name} (${role.users.length} users)`
          ).join('\n') + '\n\n' +
          `Required: Name, Email, Department, Role\n\n` +
          `Would you like to proceed?`,
          'bot'
        );
      } else if (lowerQuery.includes('delegation') || lowerQuery.includes('delegate')) {
        appendMessage(
          `Active Delegations (${rbacData.statistics.activeDelegations}):\n\n` +
          `Sarah Williams → David Brown\n` +
          `Department Head • Expires 2024-01-25\n\n` +
          `Michael Chen → Priya Sharma\n` +
          `CFO (< ₹25L) • Expires 2024-01-15\n\n` +
          `Rules: Max 90 days, auto-revoke on return`,
          'bot'
        );
      } else if (lowerQuery.includes('compliance') || lowerQuery.includes('audit')) {
        appendMessage(
          `Compliance Score: ${rbacData.statistics.complianceScore}%\n\n` +
          `Status:\n` +
          `• Segregation of Duties: Compliant\n` +
          `• Access Reviews: 100% complete\n` +
          `• MFA Adoption: 92%\n` +
          `• Privileged Access: 2 need review\n\n` +
          `Upcoming:\n` +
          `• Q4 certification in 15 days\n` +
          `• Annual review in 30 days`,
          'bot'
        );
      } else if (lowerQuery.includes('permission') || lowerQuery.includes('access matrix')) {
        appendMessage(
          `🔐 Permission Matrix Overview:\n\n` +
          `Module Access by Role:\n\n` +
          `CFO:\n` +
          `• All modules: Full access\n` +
          `• Approval limit: Unlimited\n` +
          `• Data scope: Organization-wide\n\n` +
          `Finance Manager:\n` +
          `• Proposal IQ: Create, Edit (dept), Approve (₹50L)\n` +
          `• Analytics IQ: Department scope\n` +
          `• Can delegate and escalate\n\n` +
          `Department Head:\n` +
          `• Proposal IQ: Create, Edit (dept), Approve (₹25L)\n` +
          `• Analytics IQ: Department scope\n` +
          `• Projects IQ: Department view\n\n` +
          `Project Manager:\n` +
          `• Proposal IQ: Create, Edit (own)\n` +
          `• No approval rights\n` +
          `• Analytics IQ: Personal scope\n\n` +
          `Key Controls:\n` +
          `• Dual approval for > ₹50L\n` +
          `• Time-based access reviews\n` +
          `• Automatic escalation rules\n` +
          `• Emergency access procedures`,
          'bot'
        );
      } else if (lowerQuery.includes('security') || lowerQuery.includes('incident')) {
        appendMessage(
          `🔒 Security & Access Monitoring:\n\n` +
          `Security Status: All Clear ✅\n\n` +
          `Last 7 Days Activity:\n` +
          `• 0 security incidents\n` +
          `• 3 failed login attempts (resolved)\n` +
          `• 12 password resets\n` +
          `• 2 suspicious access patterns (investigated)\n\n` +
          `Access Patterns:\n` +
          `• Peak usage: 9 AM - 11 AM\n` +
          `• Average session: 2.5 hours\n` +
          `• Most accessed: Approvals IQ\n\n` +
          `Risk Indicators:\n` +
          `• High-risk users: 0\n` +
          `• Dormant accounts: 2 (scheduled for review)\n` +
          `• Excessive permissions: 0\n` +
          `• Policy violations: 0\n\n` +
          `Recommendations:\n` +
          `• Review 2 dormant accounts\n` +
          `• Update security training for new users\n` +
          `• Consider implementing adaptive authentication`,
          'bot'
        );
      } else {
        appendMessage(
          `I can help you manage various RBAC aspects:\n\n` +
          `👥 User Management:\n` +
          `• Add/remove users\n` +
          `• Modify roles and permissions\n` +
          `• Handle access requests\n\n` +
          `🔐 Access Control:\n` +
          `• Configure role permissions\n` +
          `• Set approval limits\n` +
          `• Manage delegations\n\n` +
          `📊 Monitoring:\n` +
          `• Compliance tracking\n` +
          `• Audit trails\n` +
          `• Security monitoring\n\n` +
          `⚙️ Administration:\n` +
          `• Role hierarchy management\n` +
          `• Approval chain configuration\n` +
          `• Policy enforcement\n\n` +
          `What would you like to explore?`,
          'bot'
        );
      }
      
      setTimeout(() => {
        setShowSuggestedActions(true);
      }, 1500);
      
      setBusy(false);
    }, 1000);
  };

  async function sendText() {
    const t = inputValue.trim();
    if (!t) return;
    setInputValue('');
    appendMessage(t, 'user');
    
    setBusy(true);
    setShowSuggestedActions(false);
    handleQuery(t);
  }

  return (
    <div className="flex h-full w-full flex-col">
      <div ref={scrollRef} className="flex-1 overflow-y-auto pr-1 relative">
        {/* Floating Back button */}
        <div className="absolute top-3 left-3 z-10">
          <Button
            variant="outline"
            size="sm"
            onClick={onBackToDashboard}
            className="h-7 px-2 bg-background/95 backdrop-blur-sm hover:bg-muted"
          >
            <ArrowLeft className="h-3.5 w-3.5 mr-1" />
            <span className="text-xs">Back to Dashboard</span>
          </Button>
        </div>
        
        <div className="space-y-3 p-3 pt-12">
          {/* Chat messages */}
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg px-4 py-2 ${
                  msg.sender === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted'
                }`}
              >
                <div className="text-sm whitespace-pre-wrap">{msg.text}</div>
              </div>
            </div>
          ))}
          
          {/* Suggested Actions for RBAC */}
          {showSuggestedActions && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="mx-4 p-3 bg-gradient-to-r from-purple-500/5 to-purple-600/10 rounded-lg border border-purple-500/20">
                <p className="text-xs text-muted-foreground mb-2">💡 Quick actions:</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Review pending access requests',
                    'Add new user to system',
                    'Show active delegations',
                    'View compliance dashboard',
                    'Check user permissions for John Doe',
                    'Generate access audit report'
                  ].map((suggestion, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setInputValue(suggestion);
                        setShowSuggestedActions(false);
                      }}
                      className="inline-flex items-center px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-purple-500/30 transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
                <div className="mt-2 text-right">
                  <button
                    onClick={() => setShowSuggestedActions(false)}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Hide suggestions
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {/* Loading indicator */}
          {busy && (
            <div className="flex justify-start">
              <div className="bg-muted rounded-lg px-4 py-2">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-purple-600 rounded-full animate-pulse" />
                  <div className="h-2 w-2 bg-purple-600 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                  <div className="h-2 w-2 bg-purple-600 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom quick actions */}
      {!busy && (
        <div className="px-4 pt-3 pb-2 border-t">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setInputValue('Show pending access requests');
                setTimeout(() => sendText(), 100);
              }}
              className="px-3 py-1.5 text-xs bg-muted hover:bg-muted/80 rounded-full border border-border/50 hover:border-purple-500/30 transition-all"
            >
              <span className="mr-1">📋</span> Pending requests
            </button>
            <button
              onClick={() => {
                setInputValue('Show user permissions matrix');
                setTimeout(() => sendText(), 100);
              }}
              className="px-3 py-1.5 text-xs bg-muted hover:bg-muted/80 rounded-full border border-border/50 hover:border-purple-500/30 transition-all"
            >
              <span className="mr-1">🔐</span> Permissions
            </button>
            <button
              onClick={() => {
                setInputValue('View compliance status');
                setTimeout(() => sendText(), 100);
              }}
              className="px-3 py-1.5 text-xs bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 rounded-full border border-purple-500/20 hover:border-purple-500/30 transition-all font-medium"
            >
              <span className="mr-1">📊</span> Compliance
            </button>
          </div>
        </div>
      )}

      {/* Chat input */}
      <div className="p-4 pt-2 border-t bg-background">
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask about roles, permissions, or access control..."
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                sendText();
              }
            }}
            disabled={busy}
          />
          <Button onClick={sendText} disabled={busy}>
            Send
          </Button>
        </div>
      </div>
    </div>
  );
}