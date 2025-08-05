'use client';

import React, { useState, useCallback } from 'react';
import { AIMessages, AIBottom, useAIChat, FlowCard } from "@synteraiq/design-system";
import { cn } from "@synteraiq/design-system";

// Define FlowOption interface locally since it's not exported
interface FlowOption {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  href?: string;
  gradient: string;
  onClick?: () => void;
  disabled?: boolean;
}

interface IntegratedAssistantProps {
  apiUrl?: string;
  placeholder?: string;
  className?: string;
  buttonClassName?: string;
  gradient?: string;
  flowOptions: FlowOption[];
  showInitialActions?: boolean;
  useMockData?: boolean;
  mockResponses?: { [key: string]: string };
  pageContext?: 'analytics' | 'upload' | 'approvals' | 'capex';
}

export default function IntegratedAssistant({
  apiUrl = '/api/chat/message',
  placeholder = "Type your message or choose an action...",
  className,
  buttonClassName,
  gradient = "from-purple-500 to-purple-600",
  flowOptions,
  showInitialActions = true,
  useMockData = false,
  mockResponses = {},
  pageContext
}: IntegratedAssistantProps) {
  const [messages, setMessages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showActions, setShowActions] = useState(showInitialActions);

  const generateMockResponse = (userMessage: string): string => {
    // First check for exact match (for action buttons)
    if (mockResponses[userMessage]) {
      return mockResponses[userMessage];
    }
    
    // Then check for keyword matches (case-insensitive)
    const lowerMessage = userMessage.toLowerCase();
    for (const [key, response] of Object.entries(mockResponses)) {
      if (lowerMessage.includes(key.toLowerCase())) {
        return response;
      }
    }
    
    // Default response
    return "I can help you analyze your data. Try asking about:\n• Project metrics and performance\n• Budget analysis and utilization\n• Trends and insights\n• Department breakdowns\n\nWhat would you like to know?";
  };

  // Get context-aware suggested actions based on the bot's response and page context
  const getSuggestedActions = (botMessage: string): string[] => {
    const lowerMessage = botMessage.toLowerCase();
    
    // Page-specific suggestions
    if (pageContext === 'upload') {
      // Upload page suggestions only
      if (lowerMessage.includes('upload') || lowerMessage.includes('file')) {
        return ['Download template', 'View sample data', 'Common errors'];
      }
      
      if (lowerMessage.includes('format') || lowerMessage.includes('template')) {
        return ['Download template', 'View sample data', 'Validate my file'];
      }
      
      if (lowerMessage.includes('validation') || lowerMessage.includes('error')) {
        return ['Common errors', 'View sample data', 'File format guide'];
      }
      
      if (lowerMessage.includes('import') || lowerMessage.includes('process')) {
        return ['Import history', 'Bulk operations', 'Show details'];
      }
    } else if (pageContext === 'analytics') {
      // Analytics page suggestions only - limited to 3
      if (lowerMessage.includes('budget')) {
        return ['Show department breakdown', 'View forecast', 'Export report'];
      }
      
      if (lowerMessage.includes('project')) {
        return ['Show delayed projects', 'View by department', 'Export report'];
      }
      
      if (lowerMessage.includes('trend')) {
        return ['Show yearly comparison', 'View details', 'Export report'];
      }
    } else if (pageContext === 'approvals') {
      // Approvals page suggestions only
      if (lowerMessage.includes('pending') || lowerMessage.includes('waiting')) {
        return ['Show approval details', 'Check my approvals', 'View approval workflow'];
      }
      
      if (lowerMessage.includes('approval') || lowerMessage.includes('queue')) {
        return ['Show pending by department', 'Review SLA status', 'Export approval report'];
      }
      
      if (lowerMessage.includes('workflow') || lowerMessage.includes('process')) {
        return ['View approval workflow', 'Check my approvals', 'Show pending by department'];
      }
      
      if (lowerMessage.includes('sla') || lowerMessage.includes('performance')) {
        return ['Review SLA status', 'Show approval details', 'Export approval report'];
      }
    }
    
    // Default suggestions
    return ['Tell me more', 'Show details', 'What else can you do?'];
  };

  // Custom message handler that can also handle action selections
  const handleSendMessage = useCallback(async (text: string) => {
    // Hide initial actions once user starts interacting
    setShowActions(false);
    
    const userMessage = {
      id: `user-${Date.now()}`,
      text: text,
      sender: 'user' as const,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    if (useMockData) {
      // Simulate API delay
      setTimeout(() => {
        const botResponse = {
          id: `bot-${Date.now()}`,
          text: generateMockResponse(text),
          sender: 'bot' as const,
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, botResponse]);
        setIsLoading(false);
      }, 1000);
    } else {
      // Real API call would go here
      setIsLoading(false);
    }
  }, [useMockData, mockResponses]);

  const handleActionClick = useCallback((option: FlowOption) => {
    // When an action is clicked, send it as a message
    setShowActions(false);
    
    // For action clicks, use the title as the message to match mock responses
    handleSendMessage(option.title);
  }, [handleSendMessage]);

  return (
    <div className={cn("flex flex-col h-full overflow-hidden", className)}>
      {/* Show initial actions or messages in the same scrollable container */}
      {messages.length === 0 && showActions ? (
        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-3">
            <p className="text-sm text-gray-600 mb-3">What would you like to do?</p>
            {flowOptions.map((option) => (
              <div
                key={option.id}
                onClick={() => handleActionClick(option)}
                className="cursor-pointer"
              >
                <FlowCard
                  title={option.title}
                  description={option.description}
                  icon={option.icon}
                  href="#"
                  gradient={option.gradient}
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col overflow-hidden">
          <AIMessages 
            messages={messages} 
            isLoading={isLoading}
            className="flex-1 overflow-y-auto"
            buttonClassName={buttonClassName}
          />
          
          {/* Show suggested actions after bot response */}
          {!isLoading && messages.length > 0 && messages[messages.length - 1]?.sender === 'bot' && (
            <div className="px-4 py-3 bg-gray-50 border-t border-gray-100">
              <div className="flex flex-wrap gap-2 justify-start">
                {getSuggestedActions(messages[messages.length - 1].text).map((action, index) => (
                  <button
                    key={index}
                    onClick={() => handleSendMessage(action)}
                    className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-gray-700 bg-white hover:bg-gray-100 rounded-full transition-colors border border-gray-200 shadow-sm"
                  >
                    {action}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <AIBottom 
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
        placeholder={placeholder}
        buttonClassName={buttonClassName}
      />
    </div>
  );
}