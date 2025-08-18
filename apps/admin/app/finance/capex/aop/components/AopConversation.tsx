'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Button,
  Card,
  ActionSuggestions,
  Badge
} from '@synteraiq/design-system';
import { 
  FileSpreadsheet, 
  Send,
  Paperclip,
  X
} from 'lucide-react';

interface AopConversationProps {
  onState?: (state: any, sessionId?: string) => void;
  onAopSelect?: (aop: any) => void;
  seedMessage?: string;
  initialSessionId?: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  attachments?: File[];
  data?: any;
  suggestions?: any[];
  isLoading?: boolean;
}

const AopConversation: React.FC<AopConversationProps> = ({
  onState,
  onAopSelect,
  seedMessage,
  initialSessionId
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [sessionId] = useState(initialSessionId || `aop:${crypto.randomUUID()}`);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (seedMessage) {
      handleSendMessage(seedMessage);
    }
  }, []);

  const handleSendMessage = async (message?: string) => {
    const messageText = message || inputValue.trim();
    if (!messageText && attachedFiles.length === 0) return;

    const newMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: messageText,
      timestamp: new Date(),
      attachments: [...attachedFiles]
    };

    setMessages(prev => [...prev, newMessage]);
    setInputValue('');
    setAttachedFiles([]);
    setIsLoading(true);

    // Simulate AI response
    setTimeout(() => {
      const response = generateAIResponse(messageText, attachedFiles);
      setMessages(prev => [...prev, response]);
      setIsLoading(false);
      
      if (response.data) {
        onState?.(response.data, sessionId);
      }
    }, 1500);
  };

  const generateAIResponse = (message: string, files: File[]): Message => {
    const lowerMessage = message.toLowerCase();
    
    // File upload response
    if (files.length > 0 || lowerMessage.includes('upload')) {
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: files.length > 0 
          ? `I've received your AOP file "${files[0].name}". Let me analyze the budget allocations and quarterly breakdowns for you.`
          : 'You can upload your AOP Excel file using the attachment button below. I\'ll help you analyze budget allocations, quarterly distributions, and department-wise spending.',
        timestamp: new Date(),
        data: {
          action: 'upload_ready',
          files: files.map(f => f.name)
        },
        suggestions: [
          {
            id: 'analyze-budget',
            label: 'Analyze budget distribution',
            icon: '📊',
            action: () => handleSendMessage('Analyze the budget distribution')
          },
          {
            id: 'quarterly-view',
            label: 'Show quarterly breakdown',
            icon: '📅',
            action: () => handleSendMessage('Show quarterly breakdown')
          },
          {
            id: 'validate-aop',
            label: 'Validate AOP data',
            icon: '✅',
            action: () => handleSendMessage('Validate the AOP data')
          }
        ]
      };
    }

    // Pending AOPs
    if (lowerMessage.includes('pending')) {
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Here are the AOPs pending review:',
        timestamp: new Date(),
        data: {
          action: 'show_pending',
          aops: [
            { id: 'AOP-2025-001', name: 'IT Infrastructure Budget', amount: '₹2.5Cr', department: 'IT', status: 'pending' },
            { id: 'AOP-2025-004', name: 'Marketing Campaign', amount: '₹1.2Cr', department: 'Marketing', status: 'pending' }
          ]
        }
      };
    }

    // Quarterly breakdown
    if (lowerMessage.includes('quarterly') || lowerMessage.includes('quarter')) {
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Here\'s the quarterly budget breakdown for FY 2025:',
        timestamp: new Date(),
        data: {
          action: 'quarterly_breakdown',
          quarters: {
            Q1: { budget: '₹1.8Cr', allocated: '₹1.5Cr', utilized: '₹0.8Cr' },
            Q2: { budget: '₹2.1Cr', allocated: '₹1.9Cr', utilized: '₹0Cr' },
            Q3: { budget: '₹1.9Cr', allocated: '₹1.7Cr', utilized: '₹0Cr' },
            Q4: { budget: '₹1.7Cr', allocated: '₹1.4Cr', utilized: '₹0Cr' }
          }
        },
        suggestions: [
          {
            id: 'q1-details',
            label: 'Q1 detailed breakdown',
            icon: '📋',
            action: () => handleSendMessage('Show Q1 detailed breakdown')
          },
          {
            id: 'compare-quarters',
            label: 'Compare all quarters',
            icon: '📊',
            action: () => handleSendMessage('Compare all quarters')
          }
        ]
      };
    }

    // Year-over-year comparison
    if (lowerMessage.includes('compare') || lowerMessage.includes('last year')) {
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Year-over-Year AOP Comparison:\n\nFY 2024: ₹6.8Cr total budget\nFY 2025: ₹7.5Cr total budget\n\nGrowth: 10.3% increase\n\nKey changes:\n• IT budget increased by 25%\n• Marketing reduced by 8%\n• Operations remained flat',
        timestamp: new Date(),
        data: {
          action: 'yoy_comparison',
          comparison: {
            fy2024: '₹6.8Cr',
            fy2025: '₹7.5Cr',
            growth: '10.3%'
          }
        }
      };
    }

    // Analytics
    if (lowerMessage.includes('analytics') || lowerMessage.includes('insights')) {
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Here are the key AOP insights:\n\n📈 Budget Utilization: 45% (₹3.4Cr of ₹7.5Cr)\n⏱️ Time Elapsed: 42% of fiscal year\n✅ On-track Departments: 8 of 12\n⚠️ Over-budget Risk: 2 departments',
        timestamp: new Date(),
        data: {
          action: 'show_analytics',
          analytics: {
            utilization: '45%',
            timeElapsed: '42%',
            onTrack: 8,
            atRisk: 2
          }
        }
      };
    }

    // Department specific
    if (lowerMessage.includes('department') || lowerMessage.includes('it ')) {
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'IT Department Budget Analysis:\n\nTotal Budget: ₹2.5Cr\nAllocated: ₹2.2Cr\nUtilized: ₹0.9Cr (36%)\n\nKey Projects:\n• Infrastructure Upgrade: ₹50L\n• Cloud Migration: ₹75L\n• Security Enhancement: ₹35L',
        timestamp: new Date(),
        data: {
          action: 'department_budget',
          department: 'IT',
          budget: '₹2.5Cr',
          projects: [
            { name: 'Infrastructure Upgrade', amount: '₹50L' },
            { name: 'Cloud Migration', amount: '₹75L' },
            { name: 'Security Enhancement', amount: '₹35L' }
          ]
        }
      };
    }

    // Create new AOP
    if (lowerMessage.includes('create') || lowerMessage.includes('new')) {
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'I\'ll help you create a new AOP. What would you like to start with?',
        timestamp: new Date(),
        suggestions: [
          {
            id: 'from-template',
            label: 'Use AOP template',
            icon: '📄',
            action: () => handleSendMessage('Create AOP from template')
          },
          {
            id: 'from-scratch',
            label: 'Start from scratch',
            icon: '✨',
            action: () => handleSendMessage('Create AOP from scratch')
          },
          {
            id: 'copy-previous',
            label: 'Copy from previous year',
            icon: '📋',
            action: () => handleSendMessage('Copy AOP from last year')
          }
        ]
      };
    }

    // Default response
    return {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: 'I can help you with AOP management including budget analysis, quarterly breakdowns, department allocations, and year-over-year comparisons. What would you like to know?',
      timestamp: new Date(),
      suggestions: [
        {
          id: 'view-pending',
          label: 'View pending AOPs',
          icon: '⏳',
          action: () => handleSendMessage('Show pending AOPs')
        },
        {
          id: 'analytics',
          label: 'Show analytics',
          icon: '📊',
          action: () => handleSendMessage('Show AOP analytics')
        },
        {
          id: 'upload',
          label: 'Upload AOP file',
          icon: '📁',
          action: () => fileInputRef.current?.click()
        }
      ]
    };
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setAttachedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setAttachedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="border-b px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-purple-500/20 to-purple-600/20 rounded-lg">
            <FileSpreadsheet className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">AOP IQ Assistant</h2>
            <p className="text-xs text-muted-foreground">
              AI-powered budget planning and analysis
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] ${
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted'
              } rounded-lg px-4 py-3`}
            >
              <div className="text-sm whitespace-pre-wrap">{message.content}</div>
              
              {/* File attachments */}
              {message.attachments && message.attachments.length > 0 && (
                <div className="mt-2 space-y-1">
                  {message.attachments.map((file, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs opacity-90">
                      <FileSpreadsheet className="h-3 w-3" />
                      <span>{file.name}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Data visualization */}
              {message.data?.aops && (
                <div className="mt-3 space-y-2">
                  {message.data.aops.map((aop: any) => (
                    <Card 
                      key={aop.id}
                      className="p-3 cursor-pointer hover:bg-accent/50 transition-colors"
                      onClick={() => onAopSelect?.(aop)}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium text-sm">{aop.id}</div>
                          <div className="text-xs opacity-80">{aop.name}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium text-sm">{aop.amount}</div>
                          <Badge variant={aop.status === 'pending' ? 'secondary' : 'default'} className="text-xs">
                            {aop.status}
                          </Badge>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {/* Quarterly data */}
              {message.data?.quarters && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {Object.entries(message.data.quarters).map(([quarter, data]: [string, any]) => (
                    <div key={quarter} className="bg-background/50 rounded p-2">
                      <div className="font-medium text-xs">{quarter}</div>
                      <div className="text-xs opacity-80 mt-1">
                        <div>Budget: {data.budget}</div>
                        <div>Utilized: {data.utilized}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Suggestions */}
              {message.suggestions && message.suggestions.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {message.suggestions.map((suggestion: any) => (
                    <Button
                      key={suggestion.id}
                      variant="outline"
                      size="sm"
                      onClick={suggestion.action}
                      className="text-xs"
                    >
                      <span className="mr-1">{suggestion.icon}</span>
                      {suggestion.label}
                    </Button>
                  ))}
                </div>
              )}

              <div className="text-xs opacity-60 mt-2">
                {formatTime(message.timestamp)}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-muted rounded-lg px-4 py-3">
              <div className="flex gap-1">
                <span className="animate-pulse">●</span>
                <span className="animate-pulse animation-delay-200">●</span>
                <span className="animate-pulse animation-delay-400">●</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t px-6 py-4">
        {/* Attached files */}
        {attachedFiles.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {attachedFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2 text-sm"
              >
                <FileSpreadsheet className="h-4 w-4 text-purple-600" />
                <span className="text-xs">{file.name}</span>
                <button
                  onClick={() => removeFile(index)}
                  className="ml-1 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Input field */}
        <div className="flex gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept=".xlsx,.xls,.csv"
            className="hidden"
            multiple
          />
          
          <Button
            variant="outline"
            size="icon"
            onClick={() => fileInputRef.current?.click()}
            className="shrink-0"
          >
            <Paperclip className="h-4 w-4" />
          </Button>

          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder="Ask about AOPs, budgets, or upload files..."
            className="flex-1 px-4 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/20"
            disabled={isLoading}
          />

          <Button
            onClick={() => handleSendMessage()}
            disabled={!inputValue.trim() && attachedFiles.length === 0 || isLoading}
            className="shrink-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>

        {/* Quick actions */}
        {messages.length === 0 && (
          <div className="mt-3">
            <ActionSuggestions
              title="Quick actions:"
              suggestions={[
                {
                  id: 'upload-aop',
                  label: 'Upload AOP Excel',
                  icon: '📊',
                  action: () => fileInputRef.current?.click(),
                  variant: 'primary'
                },
                {
                  id: 'view-pending',
                  label: 'Pending AOPs',
                  icon: '⏳',
                  action: () => handleSendMessage('Show pending AOPs'),
                  variant: 'default'
                },
                {
                  id: 'quarterly',
                  label: 'Quarterly view',
                  icon: '📅',
                  action: () => handleSendMessage('Show quarterly breakdown'),
                  variant: 'default'
                },
                {
                  id: 'analytics',
                  label: 'Analytics',
                  icon: '📈',
                  action: () => handleSendMessage('Show AOP analytics'),
                  variant: 'default'
                }
              ]}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default AopConversation;