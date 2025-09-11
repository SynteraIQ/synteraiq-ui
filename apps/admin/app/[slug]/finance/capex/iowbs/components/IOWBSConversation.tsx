'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Button, Input, Label, Textarea } from '@synteraiq/design-system';
import { 
  ArrowLeft, 
  FileText,
  Send,
  Save,
  AlertCircle
} from 'lucide-react';
import { useChat } from '@synteraiq/design-system/components/ai-chat/ChatProvider';
import type { IOWBSData, IOWBSItem, IOWBSConversationState, IOWBSFormData } from '../types';

interface IOWBSConversationProps {
  iowbsData: IOWBSData;
  onState?: (state: IOWBSConversationState | null, sessionId?: string) => void;
  onItemSelect?: (item: IOWBSItem) => void;
  onBackToDashboard?: () => void;
  seedMessage?: string;
  initialSessionId?: string;
  selectedItem?: IOWBSItem | null;
}

export function IOWBSConversation({ 
  iowbsData,
  onState, 
  onItemSelect,
  onBackToDashboard,
  seedMessage, 
  initialSessionId,
  selectedItem 
}: IOWBSConversationProps) {
  const { appendMessage, messages } = useChat();
  const [sessionId] = useState(() => initialSessionId ?? `iowbs:${crypto.randomUUID()}`);
  const [inputValue, setInputValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [currentStep, setCurrentStep] = useState('');
  const [formData, setFormData] = useState<IOWBSFormData>({});
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    
    if (seedMessage) {
      if (seedMessage.includes('create a new Internal Order') || seedMessage.includes('create_io')) {
        startIOCreation();
      } else if (seedMessage.includes('create a new WBS Element') || seedMessage.includes('create_wbs')) {
        startWBSCreation();
      } else if (seedMessage.includes('Show details for')) {
        showItemDetails(selectedItem || null);
      } else if (seedMessage.includes('modify')) {
        startModification(selectedItem || null);
      } else if (seedMessage.includes('Follow up')) {
        handleFollowUp(selectedItem || null);
      } else if (seedMessage.includes('Check status')) {
        checkStatus(selectedItem || null);
      } else {
        appendMessage(seedMessage, 'user');
        handleGeneralQuery(seedMessage);
      }
    }
  }, [seedMessage]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ 
      top: scrollRef.current.scrollHeight, 
      behavior: 'smooth' 
    });
  }, [messages]);

  const startIOCreation = () => {
    setCurrentStep('io_title');
    setFormData({ type: 'IO' });
    appendMessage(
      'Let\'s create a new Internal Order.\n\n' +
      'What is the title for this Internal Order?',
      'bot'
    );
  };

  const startWBSCreation = () => {
    setCurrentStep('wbs_title');
    setFormData({ type: 'WBS' });
    appendMessage(
      'Let\'s create a new WBS Element.\n\n' +
      'What is the title for this WBS Element?',
      'bot'
    );
  };

  const showItemDetails = (item: IOWBSItem | null) => {
    if (!item) return;
    
    appendMessage(
      `Details for ${item.id}:\n\n` +
      `Type: ${item.type}\n` +
      `Title: ${item.title}\n` +
      `Department: ${item.department}\n` +
      `Cost Center: ${item.costCenter}\n` +
      `Amount: ${item.amount}\n` +
      `Status: ${item.status}\n` +
      `Created by: ${item.createdBy}\n` +
      `Created on: ${item.createdDate}\n` +
      (item.approvedBy ? `Approved by: ${item.approvedBy}\n` : '') +
      (item.validity ? `Valid till: ${item.validity}` : ''),
      'bot'
    );
  };

  const startModification = (item: IOWBSItem | null) => {
    if (!item) return;
    
    setCurrentStep('modify_choice');
    setFormData({ ...item, action: 'modify' });
    
    appendMessage(
      `Modifying ${item.id}.\n\n` +
      'What would you like to modify?\n' +
      '1. Extend validity period\n' +
      '2. Update amount\n' +
      '3. Change cost center\n' +
      '4. Update description',
      'bot'
    );
  };

  const handleFollowUp = (item: IOWBSItem | null) => {
    if (!item) return;
    
    appendMessage(
      `Following up on ${item.id}.\n\n` +
      `Current status: Pending with ${item.pendingWith}\n` +
      `Waiting for: ${item.daysWaiting} days\n\n` +
      'I\'ll send a reminder to the approver. Would you like to add any specific message?',
      'bot'
    );
  };

  const checkStatus = (item: IOWBSItem | null) => {
    if (!item) return;
    
    appendMessage(
      `Status of ${item.id}:\n\n` +
      `Current stage: Pending approval\n` +
      `Pending with: ${item.pendingWith}\n` +
      `Days waiting: ${item.daysWaiting}\n` +
      `Expected approval: Within 1-2 business days\n\n` +
      'Would you like to expedite this request?',
      'bot'
    );
  };

  const handleGeneralQuery = (query: string) => {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes('difference') || lowerQuery.includes('io vs wbs')) {
      appendMessage(
        'IO vs WBS:\n\n' +
        'Internal Order (IO):\n' +
        '• For collecting costs\n' +
        '• Department-specific\n' +
        '• Simple cost tracking\n\n' +
        'WBS Element:\n' +
        '• Part of project structure\n' +
        '• Has deliverables\n' +
        '• Hierarchical breakdown',
        'bot'
      );
    } else {
      appendMessage(
        'I can help you with:\n' +
        '• Create new IO or WBS\n' +
        '• Check status of requests\n' +
        '• Modify existing orders\n' +
        '• Follow up on pending approvals',
        'bot'
      );
    }
  };

  const processFormStep = (input: string) => {
    setBusy(true);
    
    setTimeout(() => {
      switch (currentStep) {
        case 'io_title':
        case 'wbs_title':
          setFormData({ ...formData, title: input });
          setCurrentStep('department');
          appendMessage(
            'Good! Now, which department is this for?\n\n' +
            'Options: IT, Finance, Marketing, Facilities, HR, Security, R&D',
            'bot'
          );
          break;
          
        case 'department':
          setFormData({ ...formData, department: input });
          setCurrentStep('cost_center');
          appendMessage(
            'Please select the cost center:\n\n' +
            '• CC001 - Corporate HQ\n' +
            '• CC002 - Manufacturing Unit\n' +
            '• CC003 - R&D Center\n' +
            '• CC004 - Regional Office',
            'bot'
          );
          break;
          
        case 'cost_center':
          setFormData({ ...formData, costCenter: input });
          setCurrentStep('description');
          appendMessage(
            'Please provide a brief description of this ' + 
            (formData.type === 'IO' ? 'Internal Order' : 'WBS Element') + ':',
            'bot'
          );
          break;
          
        case 'description':
          setFormData({ ...formData, description: input });
          setCurrentStep('justification');
          appendMessage(
            'What is the business justification for this request?',
            'bot'
          );
          break;
          
        case 'justification':
          setFormData({ ...formData, justification: input });
          setCurrentStep('amount');
          appendMessage(
            'What is the estimated amount? (e.g., 25L, 50L, 1Cr)',
            'bot'
          );
          break;
          
        case 'amount':
          setFormData({ ...formData, amount: input });
          if (formData.type === 'WBS') {
            setCurrentStep('deliverables');
            appendMessage(
              'What are the key deliverables for this WBS Element? (List the main ones)',
              'bot'
            );
          } else {
            setCurrentStep('confirm');
            showSummary();
          }
          break;
          
        case 'deliverables':
          setFormData({ ...formData, deliverables: input });
          setCurrentStep('confirm');
          showSummary();
          break;
          
        case 'confirm':
          if (input.toLowerCase().includes('yes') || input.toLowerCase().includes('submit')) {
            submitForm();
          } else if (input.toLowerCase().includes('edit')) {
            appendMessage('Which field would you like to edit?', 'bot');
          } else {
            appendMessage('Cancelled. You can start over anytime.', 'bot');
            setCurrentStep('');
            setFormData({});
          }
          break;
          
        default:
          handleGeneralQuery(input);
      }
      
      setBusy(false);
    }, 500);
  };

  const showSummary = () => {
    appendMessage(
      `Summary of your ${formData.type === 'IO' ? 'Internal Order' : 'WBS Element'}:\n\n` +
      `Title: ${formData.title}\n` +
      `Department: ${formData.department}\n` +
      `Cost Center: ${formData.costCenter}\n` +
      `Description: ${formData.description}\n` +
      `Justification: ${formData.justification}\n` +
      `Amount: ₹${formData.amount}\n` +
      (formData.deliverables ? `Deliverables: ${formData.deliverables}\n` : '') +
      '\nReady to submit for Finance approval? (Yes/No/Edit)',
      'bot'
    );
  };

  const submitForm = () => {
    appendMessage(
      '✅ Successfully submitted!\n\n' +
      `Your ${formData.type} has been submitted for Finance approval.\n` +
      `Reference: ${formData.type}-2024-${Math.floor(Math.random() * 900) + 100}\n\n` +
      'The Finance team has been notified and will review within 2-3 business days.\n' +
      'You\'ll receive an email confirmation shortly.',
      'bot'
    );
    
    // Reset
    setCurrentStep('');
    setFormData({});
    
    // Show options
    setTimeout(() => {
      appendMessage(
        'What would you like to do next?\n' +
        '• Create another IO/WBS\n' +
        '• Check status of requests\n' +
        '• Return to dashboard',
        'bot'
      );
    }, 1500);
  };

  async function sendText() {
    const t = inputValue.trim();
    if (!t) return;
    setInputValue('');
    appendMessage(t, 'user');
    
    if (currentStep) {
      processFormStep(t);
    } else {
      handleGeneralQuery(t);
    }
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
          
          {busy && (
            <div className="flex justify-start">
              <div className="bg-muted rounded-lg px-4 py-2">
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

      {/* Quick Actions */}
      {!currentStep && !busy && (
        <div className="px-4 pt-3 pb-2 border-t">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                startIOCreation();
              }}
              className="px-3 py-1.5 text-xs bg-muted hover:bg-muted/80 rounded-full border border-border/50 hover:border-primary/30 transition-all"
            >
              Create IO
            </button>
            <button
              onClick={() => {
                startWBSCreation();
              }}
              className="px-3 py-1.5 text-xs bg-muted hover:bg-muted/80 rounded-full border border-border/50 hover:border-primary/30 transition-all"
            >
              Create WBS
            </button>
            <button
              onClick={() => {
                setInputValue('Check my pending requests');
                setTimeout(() => sendText(), 100);
              }}
              className="px-3 py-1.5 text-xs bg-primary/10 hover:bg-primary/20 text-primary rounded-full border border-primary/20 hover:border-primary/30 transition-all font-medium"
            >
              Check Status
            </button>
          </div>
        </div>
      )}

      {/* Form Hints */}
      {currentStep && (
        <div className="px-4 pb-2 border-t">
          <div className="py-2 text-xs text-muted-foreground">
            {currentStep === 'department' && 'Type: IT, Finance, Marketing, etc.'}
            {currentStep === 'cost_center' && 'Type: CC001, CC002, CC003, or CC004'}
            {currentStep === 'amount' && 'Example: 25L, 50L, 1.5Cr'}
            {currentStep === 'confirm' && 'Type: Yes to submit, No to cancel, Edit to modify'}
          </div>
        </div>
      )}

      {/* Chat Input */}
      <div className="p-4 pt-2 border-t bg-background">
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={currentStep ? "Type your answer..." : "Ask about IO/WBS or type a command..."}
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