'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Button, Input } from '@synteraiq/design-system';
import { Send } from 'lucide-react';
import { useChat } from '@synteraiq/design-system/components/ai-chat/ChatProvider';

interface RBACQueryChatProps {
  rbacData: {
    roles: any[];
    users: any[];
    permissions: any[];
  };
}

export function RBACQueryChat({ rbacData }: RBACQueryChatProps) {
  const { appendMessage, messages } = useChat();
  const [inputValue, setInputValue] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    
    appendMessage(
      'Hi! I can help you query RBAC information:\n\n' +
      '• Who has access to specific modules?\n' +
      '• What permissions does a user have?\n' +
      '• Which users are in a role?\n' +
      '• Show audit trails and compliance\n\n' +
      'What would you like to know?',
      'bot'
    );
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ 
      top: scrollRef.current.scrollHeight, 
      behavior: 'smooth' 
    });
  }, [messages]);

  const handleQuery = (query: string) => {
    const lowerQuery = query.toLowerCase();
    setBusy(true);
    
    setTimeout(() => {
      if (lowerQuery.includes('who has access') || lowerQuery.includes('access to')) {
        const module = lowerQuery.includes('proposal') ? 'Proposals' : 
                       lowerQuery.includes('analytics') ? 'Analytics' : 
                       lowerQuery.includes('approval') ? 'Approvals' : 'all modules';
        
        appendMessage(
          `Users with access to ${module}:\n\n` +
          rbacData.roles
            .filter(role => {
              if (module === 'Proposals') return role.permissions['proposal.view'] !== false;
              if (module === 'Analytics') return role.permissions['analytics.view'] === true;
              if (module === 'Approvals') return role.permissions['proposal.approve'] === true;
              return true;
            })
            .map(role => `${role.name}: ${role.users} users`)
            .join('\n'),
          'bot'
        );
      } else if (lowerQuery.includes('permissions') && lowerQuery.includes('user')) {
        const userName = rbacData.users.find(u => 
          lowerQuery.includes(u.name.toLowerCase().split(' ')[0])
        );
        
        if (userName) {
          const role = rbacData.roles.find(r => r.name === userName.role);
          appendMessage(
            `${userName.name} (${userName.role}):\n\n` +
            `Permissions:\n` +
            Object.entries(role?.permissions || {})
              .filter(([_, value]) => value === true)
              .map(([key]) => `• ${key.replace('.', ': ')}`)
              .join('\n'),
            'bot'
          );
        } else {
          appendMessage(
            'Please specify a user name. Available users:\n' +
            rbacData.users.map(u => `• ${u.name} (${u.role})`).join('\n'),
            'bot'
          );
        }
      } else if (lowerQuery.includes('users in') || lowerQuery.includes('who is')) {
        const roleName = rbacData.roles.find(r => 
          lowerQuery.includes(r.name.toLowerCase())
        );
        
        if (roleName) {
          const usersInRole = rbacData.users.filter(u => u.role === roleName.name);
          appendMessage(
            `Users in ${roleName.name} role:\n\n` +
            usersInRole.map(u => `• ${u.name} - ${u.department}`).join('\n'),
            'bot'
          );
        } else {
          appendMessage(
            'Available roles:\n' +
            rbacData.roles.map(r => `• ${r.name}: ${r.users} users`).join('\n'),
            'bot'
          );
        }
      } else if (lowerQuery.includes('compliance') || lowerQuery.includes('audit')) {
        appendMessage(
          'Compliance Status:\n\n' +
          '• Access Reviews: Complete\n' +
          '• Last Audit: 7 days ago\n' +
          '• Policy Violations: None\n' +
          '• Inactive Users: 0\n' +
          '• Privileged Access: 1 user (CFO)\n\n' +
          'All systems compliant.',
          'bot'
        );
      } else if (lowerQuery.includes('recent') || lowerQuery.includes('activity')) {
        appendMessage(
          'Recent RBAC Activities:\n\n' +
          '• Michael Chen approved Finance Manager access\n' +
          '• Priya Sharma added to Analytics IQ\n' +
          '• Department Head role permissions updated\n' +
          '• 2 users deactivated (cleanup)\n' +
          '• New approval limits configured',
          'bot'
        );
      } else {
        appendMessage(
          'I can help you with:\n\n' +
          '• "Who has access to Analytics?"\n' +
          '• "What permissions does John have?"\n' +
          '• "Show users in Finance Manager role"\n' +
          '• "Check compliance status"\n' +
          '• "Show recent activities"\n\n' +
          'Try one of these queries!',
          'bot'
        );
      }
      
      setBusy(false);
    }, 500);
  };

  const sendMessage = () => {
    const text = inputValue.trim();
    if (!text) return;
    
    setInputValue('');
    appendMessage(text, 'user');
    handleQuery(text);
  };

  return (
    <div className="flex h-full w-full flex-col">
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4">
        <div className="space-y-3">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-lg px-3 py-2 ${
                  msg.sender === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted'
                }`}
              >
                <div className="text-sm whitespace-pre-wrap">{msg.text}</div>
              </div>
            </div>
          ))}
          
          {busy && (
            <div className="flex justify-start">
              <div className="bg-muted rounded-lg px-3 py-2">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-primary rounded-full animate-pulse" />
                  <div className="h-2 w-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                  <div className="h-2 w-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick queries */}
      <div className="px-4 pb-2 border-t">
        <div className="flex flex-wrap gap-2 pt-2">
          {[
            'Who has approval rights?',
            'Show CFO permissions',
            'Users in Finance Manager role'
          ].map((query) => (
            <button
              key={query}
              onClick={() => {
                setInputValue(query);
                setTimeout(sendMessage, 100);
              }}
              className="text-xs px-2 py-1 bg-muted rounded hover:bg-muted/80 transition-colors"
            >
              {query}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="p-4 pt-2 border-t bg-background">
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask about roles, permissions, or users..."
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                sendMessage();
              }
            }}
            disabled={busy}
            className="text-sm"
          />
          <Button 
            onClick={sendMessage} 
            disabled={busy}
            size="sm"
          >
            <Send className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}