'use client';

import React, { useEffect, useState } from 'react';
import { Button, Card, Input, ActionSuggestions } from '@synteraiq/design-system';
import { Progress } from '@synteraiq/design-system/shadcn/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@synteraiq/design-system';
import { Upload, Check, Sparkles, ArrowLeft } from 'lucide-react';
import { useChat } from '@synteraiq/design-system/components/ai-chat/ChatProvider';
import { useChatTurn, useChatAction } from '@/shared/fetch/capex/useCapexChat';
import { useCapexUpload } from '@/shared/fetch/capex/useCapexUpload';
import { ProposalReview } from './ProposalReview';
import { ProposalsList } from './ProposalsList';
import { useMutateCreateAndSubmitCapex } from '@/shared/fetch/capex/useMutateCreateAndSubmitCapex';

type UiComponent =
  | { type: 'project_picker'; options: { id: string; label: string }[] }
  | { 
      type: 'request_upload'; 
      required_docs: string[];
      autofill_data?: {
        proposal_number?: string | null;
        description?: string | null;
        justification?: string | null;
        cost_breakdown?: string | null;
        roi_analysis?: string | null;
        budget_request?: string | null;
      };
      confidence_scores?: {
        proposal_number: number;
        description: number;
        justification: number;
        cost_breakdown: number;
        roi_analysis: number;
        overall: number;
      };
    }
  | { type: 'summary_card' }
  | { 
      type: 'quick_actions';
      actions: Array<{
        label: string;
        action: string;
      }>;
    }
  | {
      type: 'proposals_list';
      proposals: Array<{
        id: string;
        proposal_no: string;
        name: string;
        amount: string;
        status: string;
        submitted_date: string;
        department?: string;
      }>;
      searchable?: boolean;
    }
  | {
      type: 'proposal_detail';
      proposal: {
        id: string;
        proposal_no: string;
        name: string;
        amount: string;
        status: string;
        steps_completed: Array<{
          step: string;
          status: 'completed' | 'pending' | 'in_progress';
          timestamp?: string;
        }>;
      };
    }

type Props = {
  onState?: (snapshot: any, sessionId?: string) => void;
  onProposalSelect?: (proposal: any) => void;
  seedMessage?: string;
  initialSessionId?: string;
  selectedProposalId?: string;
  proposalData?: any;
};

export default function ProposalConversation({ onState, onProposalSelect, seedMessage, initialSessionId, selectedProposalId, proposalData }: Props) {
  const { appendMessage, messages } = useChat();
  const [sessionId] = useState(() => initialSessionId ?? `proposal:${crypto.randomUUID()}`);

  const [inputValue, setInputValue] = useState('');
  const [components, setComponents] = useState<UiComponent[]>([]);
  const [stateSnapshot, setStateSnapshot] = useState<any>(null);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const [availableProjects, setAvailableProjects] = useState<{ id: string; label: string }[]>([]);
  const [isAutofilling, setIsAutofilling] = useState(false);
  
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const initRef = React.useRef(false);

  const chatTurn = useChatTurn();
  const chatAction = useChatAction();
  const capexUpload = useCapexUpload();
  const createAndSubmit = useMutateCreateAndSubmitCapex();

  async function handleResponse(resp: any) {
    resp?.messages?.forEach((m: any) =>
      appendMessage(m.content, m.role === 'assistant' ? 'bot' : 'user')
    );
    
    // Check if this is a submission completion, list view, or detail view
    if (resp?.state?.step === 'chat' || resp?.state?.step === 'completed' || 
        resp?.state?.step === 'proposals_list_view' || resp?.state?.step === 'proposal_detail_view' ||
        resp?.state?.step === 'view_pending' || resp?.state?.step === 'view_approved' || 
        resp?.state?.step === 'view_drafts' || resp?.state?.step === 'view_all' ||
        resp?.state?.step === 'draft_submitted') {
      console.log('Showing list view or completed state');
      
      // Set components from response immediately (could be proposals list)
      setComponents(resp?.ui?.components ?? []);
      
      // Update state
      const newState = resp?.state || { 
        mode: 'chat', 
        last_proposal_id: resp?.state?.last_proposal_id || resp?.state?.submission_data?.proposal_number,
        submission_complete: true
      };
      
      setStateSnapshot(newState);
      onState?.(newState, sessionId);
      
      return;
    }
    
    setComponents(resp?.ui?.components ?? []);
    
    // Preserve autofill_data in state if it exists in components
    const updatedState = resp?.state ?? null;
    if (resp?.ui?.components?.length > 0) {
      const component = resp.ui.components.find((c: any) => c.type === 'request_upload');
      if (component?.autofill_data) {
        // Merge autofill_data into state so it persists
        Object.assign(updatedState, {
          autofill_data: component.autofill_data,
          // Also update individual fields if they're in autofill_data
          proposal_number: component.autofill_data.proposal_number || updatedState?.proposal_number,
          description: component.autofill_data.description || updatedState?.description,
          justification: component.autofill_data.justification || updatedState?.justification,
          cost_breakdown: component.autofill_data.cost_breakdown || updatedState?.cost_breakdown,
          roi_analysis: component.autofill_data.roi_analysis || updatedState?.roi_analysis,
          budget_request: component.autofill_data.budget_request || updatedState?.budget_request,
        });
      }
    }
    
    setStateSnapshot(updatedState);
    onState?.(updatedState, sessionId);
  }

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    
    (async () => {
      try {
        // Check if we're analyzing a specific proposal
        if (seedMessage?.startsWith('Analyze proposal ') && proposalData) {
          // Show contextual AI response for the specific proposal
          appendMessage(seedMessage, 'user');
          
          // Create a focused response about this proposal
          const statusText = proposalData.status === 'draft' ? 'in draft state and needs to be submitted' :
                           proposalData.status === 'pending' ? 'pending approval' :
                           proposalData.status === 'approved' ? 'approved' : proposalData.status;
          
          const currentStage = proposalData.steps_completed?.find((s: any) => s.status === 'in_progress');
          const stageInfo = currentStage ? ` It's currently at the ${currentStage.step} stage.` : '';
          
          appendMessage(
            `I'm analyzing **${proposalData.proposal_no || proposalData.id}: ${proposalData.name}** for **${proposalData.amount}**.\n\n` +
            `This proposal is ${statusText}.${stageInfo}\n\n` +
            `**Key Details:**\n` +
            `• Department: ${proposalData.department || 'Not specified'}\n` +
            `• Requester: ${proposalData.requester || 'Unknown'}\n` +
            `• Submitted: ${proposalData.submitted_date || 'Not yet submitted'}\n` +
            `${proposalData.progress ? `• Progress: ${proposalData.progress}%` : ''}\n\n` +
            `What would you like to know about this proposal?`,
            'bot'
          );
          
          // Don't set components here, we'll render ActionSuggestions inline
          // Store the actions in state if needed
          setStateSnapshot({ 
            proposal_analysis: true,
            proposal_id: proposalData.id,
            contextual_actions: proposalData.status 
          });
          
          return;
        }
        
        // Check if seedMessage is a direct list/view command - skip /start if so
        const isDirectListCommand = seedMessage && (
          seedMessage.includes('Show me pending CapEx proposals') ||
          seedMessage.includes('Show me approved CapEx proposals') ||
          seedMessage.includes('Show me draft CapEx proposals') ||
          seedMessage.includes('Show me all CapEx proposals') ||
          seedMessage.includes('Show me all proposals') ||
          seedMessage.includes('Show me analytics insights') ||
          seedMessage.startsWith('Show details for proposal ') ||
          seedMessage.startsWith('Submit draft proposal ')
        );
        
        if (isDirectListCommand) {
          // Go directly to the list view without showing create form
          const resp = await chatTurn.mutateAsync({ session_id: sessionId, message: seedMessage });
          await handleResponse(resp);
          
          // If we have a selectedProposalId, it will be handled when the proposals_list component renders
        } else {
          // Normal flow for create/other actions
          const resp = await chatTurn.mutateAsync({ session_id: sessionId, message: '/start' });
          await handleResponse(resp);
          if (seedMessage) {
            const next = await chatTurn.mutateAsync({ session_id: sessionId, message: seedMessage });
            await handleResponse(next);
          }
        }
      } catch (e: any) {
        appendMessage(`Failed to start: ${e?.message ?? 'Unknown error'}`, 'bot');
      }
    })();
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ 
      top: scrollRef.current.scrollHeight, 
      behavior: 'smooth' 
    });
  }, [components, messages]);

  async function sendText() {
    const t = inputValue.trim();
    if (!t) return;
    setInputValue('');
    appendMessage(t, 'user');
    try {
      setBusy(true);
      const resp = await chatTurn.mutateAsync({ session_id: sessionId, message: t });
      await handleResponse(resp);
    } catch (e: any) {
      appendMessage(`Request failed: ${e?.message ?? 'Unknown error'}`, 'bot');
    } finally {
      setBusy(false);
    }
  }
  
  async function sendMessage(message: string) {
    if (!message) return;
    appendMessage(message, 'user');
    try {
      setBusy(true);
      const resp = await chatTurn.mutateAsync({ session_id: sessionId, message });
      await handleResponse(resp);
    } catch (e: any) {
      appendMessage(`Request failed: ${e?.message ?? 'Unknown error'}`, 'bot');
    } finally {
      setBusy(false);
    }
  }

  async function doAction(type: string, payload?: any) {
    try {
      setBusy(true);
      if (type === 'smart_autofill') {
        setIsAutofilling(true);
      }
      
      // Handle submit action with actual backend call
      if (type === 'submit') {
        console.log('Submit action triggered, current state:', stateSnapshot);
        
        // Check if we should use mock or real backend
        const USE_MOCK = true; // Set to false when backend is ready
        
        if (!USE_MOCK) {
          // Make actual backend call when not in mock mode
          try {
            const result = await createAndSubmit.mutateAsync({
              ...stateSnapshot.submission_data,
              submit_immediately: true,
              notes: 'Submitted via CapEx Advisor'
            });
            
            // Update with real response
            appendMessage(
              `✅ Proposal submitted successfully! Your proposal ID is ${result.proposal_no}. The approval workflow has been initiated.`,
              'bot'
            );
            
            // Clear the form and return to chat (but keep state for parent)
            setComponents([]);
            const finalState = { 
              mode: 'chat',
              last_proposal_id: result.proposal_no,
              submission_complete: true
            };
            setStateSnapshot(finalState);
            onState?.(finalState, sessionId);
            
            // Add quick action buttons for next steps
            setTimeout(() => {
              setComponents([{
                type: 'quick_actions',
                actions: [
                  { label: 'Track Status', action: 'track_proposal' },
                  { label: 'Create Another', action: 'create_new' },
                  { label: 'View All Proposals', action: 'view_all' },
                  { label: 'Show Analytics', action: 'analytics' }
                ]
              } as UiComponent]);
            }, 1000);
            
            return;
          } catch (error: any) {
            appendMessage(
              `❌ Failed to submit proposal: ${error.message}. Please try again or save as draft.`,
              'bot'
            );
            return;
          }
        }
      }
      
      // Default mock behavior
      const resp = await chatAction.mutateAsync({ 
        session_id: sessionId, 
        type, 
        payload,
        client_snapshot: stateSnapshot // Send current state to backend
      });
      await handleResponse(resp);
      
    } catch (e: any) {
      appendMessage(`Action failed: ${e?.message ?? 'Unknown error'}`, 'bot');
    } finally {
      setBusy(false);
      if (type === 'smart_autofill') {
        setTimeout(() => setIsAutofilling(false), 500);
      }
    }
  }

  async function handleRealUpload(required_docs: string[]) {
    const input = document.getElementById('capex-upload') as HTMLInputElement | null;
    if (!input?.files?.length) return;
    try {
      setBusy(true);
      const resp = await capexUpload.mutateAsync({
        session_id: sessionId,
        proposal_id: stateSnapshot?.proposal_id,
        files: input.files,
        required_docs,
        onFileProgress: (name, pct) =>
          setUploadProgress((prev) => ({ ...prev, [name]: pct })),
      });
      await handleResponse(resp);
    } catch (e: any) {
      appendMessage(`Upload failed: ${e?.message ?? 'Unknown error'}`, 'bot');
    } finally {
      setBusy(false);
      input.value = '';
    }
  }


  return (
    <div className="flex h-full w-full flex-col">
      <div ref={scrollRef} className="flex-1 overflow-y-auto pr-1 relative">
        {/* Floating Back button - Only show for create/edit forms, not for list views */}
        {stateSnapshot && !stateSnapshot?.step?.includes('view') && (
          <div className="absolute top-3 left-3 z-10">
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.href = '/finance/capex/proposal'}
              className="h-7 px-2 bg-background/95 backdrop-blur-sm hover:bg-muted"
            >
              <ArrowLeft className="h-3.5 w-3.5 mr-1" />
              <span className="text-xs">Back to Proposal IQ</span>
            </Button>
          </div>
        )}
        
        <div className="space-y-3 p-3 pt-12">
          {/* Show assistant message inline when loading/processing */}
          {busy && messages.length > 0 && (() => {
            const lastAssistantMessage = [...messages].reverse().find(m => m.sender === 'bot');
            if (!lastAssistantMessage || !lastAssistantMessage.text.includes('Analyzing')) return null;
            
            return (
              <div className="flex items-center gap-2 px-3 py-2 bg-primary/10 rounded-md animate-pulse">
                <div className="h-1 w-1 bg-primary rounded-full animate-ping"></div>
                <span className="text-xs text-muted-foreground">{lastAssistantMessage.text}</span>
              </div>
            );
          })()}

          {/* UI Components */}
          {components.map((c, i) => {
            if (c.type === 'project_picker') {
              // Always update available projects when we get them from the server
              if (c.options.length > 0 && JSON.stringify(c.options) !== JSON.stringify(availableProjects)) {
                setAvailableProjects(c.options);
              }
              
              // Don't render the project picker card anymore since we have it inline
              return null;
            }

            if (c.type === 'request_upload') {
              return (
                <div key={i} className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                  <Card className="p-2.5 bg-card/95 backdrop-blur-sm text-card-foreground border-border/50 shadow-xl hover:shadow-2xl transition-shadow duration-300">
                    {/* Documents section with inline AI value */}
                    <div className="mb-2 bg-gradient-to-r from-primary/5 to-blue-500/5 p-2.5 rounded-lg border border-primary/20">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 bg-primary/10 rounded">
                            <Upload className="h-3.5 w-3.5 text-primary" />
                          </div>
                          <div className="flex items-center gap-2">
                            <label className="text-xs font-semibold text-foreground">Documents</label>
                            <span className="text-xs text-muted-foreground">•</span>
                            <div className="flex items-center gap-1">
                              <Sparkles className="h-3 w-3 text-primary animate-pulse" />
                              <span className="text-xs text-primary font-medium">
                                AI extracts all details in seconds
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-muted-foreground">Optional</span>
                        </div>
                      </div>
                      
                      <div className="flex gap-1.5">
                        <div 
                          className="flex-1 border-2 border-dashed border-primary/30 rounded-md p-3 flex items-center justify-center gap-2 cursor-pointer hover:bg-primary/5 hover:border-primary/50 transition-all group"
                          onClick={() => !busy && document.getElementById('capex-upload')?.click()}
                        >
                          <Upload className="h-5 w-5 text-primary/60 group-hover:text-primary transition-colors" />
                          <div className="text-center">
                            <p className="text-xs font-medium text-foreground">Drop files or browse</p>
                            <p className="text-xs text-muted-foreground">PDF, Word, Excel supported</p>
                          </div>
                          <input
                            id="capex-upload"
                            type="file"
                            multiple
                            className="hidden"
                            aria-label="Upload documents for AI extraction"
                            onChange={() => handleRealUpload(c.required_docs)}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Upload progress */}
                    {Object.entries(uploadProgress).length > 0 && (
                      <div className="mb-2 space-y-1.5">
                        <div className="text-xs text-muted-foreground font-medium">Uploading {Object.entries(uploadProgress).length} file(s)</div>
                        {Object.entries(uploadProgress).slice(0, 3).map(([name, pct]) => (
                          <div key={name} className="bg-muted/50 rounded-md p-1.5 border border-border/50">
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="truncate font-medium">{name}</span>
                              <span className="text-muted-foreground">{pct}%</span>
                            </div>
                            <Progress value={pct} className="h-1" />
                          </div>
                        ))}
                        {Object.entries(uploadProgress).length > 3 && (
                          <div className="text-xs text-muted-foreground text-center">
                            +{Object.entries(uploadProgress).length - 3} more files...
                          </div>
                        )}
                      </div>
                    )}
                    
                    {/* Basic Fields - Always visible */}
                    <div className="space-y-2 mb-2">
                      {/* Category and Existing Project on same row */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-xs font-medium text-muted-foreground block">Category</label>
                          <Select 
                            value={stateSnapshot?.category || 'budgeted'} 
                            onValueChange={(value) => doAction('set_category', { category: value })}
                            disabled={busy}
                          >
                            <SelectTrigger className="w-full h-7 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="budgeted">Budgeted</SelectItem>
                              <SelectItem value="unbudgeted">Unbudgeted</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        {/* Show Existing Project dropdown only for budgeted */}
                        {stateSnapshot?.category === 'budgeted' && availableProjects.length > 0 ? (
                          <div>
                            <label className="text-xs font-medium text-muted-foreground block">Existing Project</label>
                            <Select 
                              value={stateSnapshot?.project_id || ''} 
                              onValueChange={(value) => {
                                const selectedProject = availableProjects.find(p => p.id === value);
                                if (selectedProject) {
                                  doAction('pick_project', { id: selectedProject.id });
                                }
                              }}
                              disabled={busy}
                            >
                              <SelectTrigger className="w-full h-7 text-xs">
                                <SelectValue placeholder="Select a project" />
                              </SelectTrigger>
                              <SelectContent>
                                {availableProjects.map((project) => (
                                  <SelectItem key={project.id} value={project.id}>
                                    {project.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        ) : (
                          <div>
                            <label className="text-xs font-medium text-muted-foreground block">Project Name</label>
                            <Input 
                              type="text"
                              placeholder="Enter project name"
                              value={stateSnapshot?.project_name || ''}
                              onChange={(e) => setStateSnapshot({...stateSnapshot, project_name: e.target.value})}
                              className="text-xs h-7"
                              disabled={busy}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Budget fields */}
                    <div className="grid grid-cols-2 gap-2 mb-2">
                      <div>
                        <label className="text-xs font-medium text-muted-foreground block">Budget Available</label>
                        <Input 
                          type="text"
                          value={stateSnapshot?.budget_available || ''}
                          disabled
                          className="text-xs h-7 bg-muted"
                        />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-medium text-muted-foreground">Budget Request</label>
                          <button
                            onClick={() => {
                              if (!stateSnapshot?.documents_uploaded) {
                                alert('Please upload documents first to use AI extraction');
                                document.getElementById('capex-upload')?.click();
                              } else {
                                doAction('extract_field', { field: 'budget_request' });
                              }
                            }}
                            disabled={!stateSnapshot?.documents_uploaded}
                            className={`flex items-center gap-1 px-1.5 py-0.5 text-xs rounded transition-colors ${
                              stateSnapshot?.documents_uploaded 
                                ? 'bg-primary/10 hover:bg-primary/20 text-primary' 
                                : 'bg-muted/30 text-muted-foreground cursor-not-allowed'
                            }`}
                            title={!stateSnapshot?.documents_uploaded ? "Upload documents first" : "Extract with AI"}
                          >
                            <Sparkles className="h-2.5 w-2.5" />
                            <span>AI</span>
                          </button>
                        </div>
                        <Input 
                          type="text"
                          placeholder="Enter amount"
                          value={c.autofill_data?.budget_request || stateSnapshot?.budget_request || ''}
                          className="text-xs h-7"
                          onChange={(e) => setStateSnapshot({...stateSnapshot, budget_request: e.target.value})}
                        />
                      </div>
                    </div>
                    
                    {/* Additional fields - Always visible for manual entry */}
                    <div className="space-y-2 mb-2">
                      {/* Proposal Number and Description */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-medium text-muted-foreground">Proposal Number</label>
                            <button
                              onClick={() => {
                                if (!stateSnapshot?.documents_uploaded) {
                                  alert('Please upload documents first to use AI extraction');
                                  document.getElementById('capex-upload')?.click();
                                } else {
                                  doAction('extract_field', { field: 'proposal_number' });
                                }
                              }}
                              disabled={!stateSnapshot?.documents_uploaded}
                              className={`flex items-center gap-1 px-1.5 py-0.5 text-xs rounded transition-colors ${
                                stateSnapshot?.documents_uploaded 
                                  ? 'bg-primary/10 hover:bg-primary/20 text-primary' 
                                  : 'bg-muted/30 text-muted-foreground cursor-not-allowed'
                              }`}
                              title={!stateSnapshot?.documents_uploaded ? "Upload documents first" : "Extract with AI"}
                            >
                              <Sparkles className="h-2.5 w-2.5" />
                              <span>AI</span>
                            </button>
                          </div>
                          <Input 
                            type="text"
                            placeholder="Auto-generated or enter"
                            value={c.autofill_data?.proposal_number || stateSnapshot?.proposal_number || ''}
                            className="text-xs h-7"
                            onChange={(e) => setStateSnapshot({...stateSnapshot, proposal_number: e.target.value})}
                          />
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-medium text-muted-foreground">Description</label>
                            <button
                              onClick={() => {
                                if (!stateSnapshot?.documents_uploaded) {
                                  alert('Please upload documents first to use AI extraction');
                                  document.getElementById('capex-upload')?.click();
                                } else {
                                  doAction('extract_field', { field: 'description' });
                                }
                              }}
                              disabled={!stateSnapshot?.documents_uploaded}
                              className={`flex items-center gap-1 px-1.5 py-0.5 text-xs rounded transition-colors ${
                                stateSnapshot?.documents_uploaded 
                                  ? 'bg-primary/10 hover:bg-primary/20 text-primary' 
                                  : 'bg-muted/30 text-muted-foreground cursor-not-allowed'
                              }`}
                              title={!stateSnapshot?.documents_uploaded ? "Upload documents first" : "Extract with AI"}
                            >
                              <Sparkles className="h-2.5 w-2.5" />
                              <span>AI</span>
                            </button>
                          </div>
                          <Input 
                            type="text"
                            placeholder="Brief description"
                            value={c.autofill_data?.description || stateSnapshot?.description || ''}
                            className="text-xs h-7"
                            onChange={(e) => setStateSnapshot({...stateSnapshot, description: e.target.value})}
                          />
                        </div>
                      </div>
                      
                      {/* Justification */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-medium text-muted-foreground">Business Justification</label>
                          <button
                            onClick={() => {
                              if (!stateSnapshot?.documents_uploaded) {
                                alert('Please upload documents first to use AI extraction');
                                document.getElementById('capex-upload')?.click();
                              } else {
                                doAction('extract_field', { field: 'justification' });
                              }
                            }}
                            disabled={!stateSnapshot?.documents_uploaded}
                            className={`flex items-center gap-1 px-1.5 py-0.5 text-xs rounded transition-colors ${
                              stateSnapshot?.documents_uploaded 
                                ? 'bg-primary/10 hover:bg-primary/20 text-primary' 
                                : 'bg-muted/30 text-muted-foreground cursor-not-allowed'
                            }`}
                            title={!stateSnapshot?.documents_uploaded ? "Upload documents first" : "Extract with AI"}
                          >
                            <Sparkles className="h-2.5 w-2.5" />
                            <span>AI</span>
                          </button>
                        </div>
                        <textarea
                          placeholder="Explain business need, strategic alignment, and risk mitigation"
                          value={(() => {
                            const justification = c.autofill_data?.justification || stateSnapshot?.justification;
                            if (!justification) return '';
                            try {
                              const parsed = JSON.parse(justification);
                              return Object.entries(parsed).map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}`).join('\n');
                            } catch {
                              return justification;
                            }
                          })()}
                          onChange={(e) => setStateSnapshot({...stateSnapshot, justification: e.target.value})}
                          className="w-full text-xs p-2 border border-border rounded-md bg-background resize-none"
                          rows={3}
                        />
                      </div>
                      
                      {/* Cost Breakdown and ROI Analysis */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-medium text-muted-foreground">Cost Breakdown</label>
                            <button
                              onClick={() => {
                                if (!stateSnapshot?.documents_uploaded) {
                                  alert('Please upload documents first to use AI extraction');
                                  document.getElementById('capex-upload')?.click();
                                } else {
                                  doAction('extract_field', { field: 'cost_breakdown' });
                                }
                              }}
                              disabled={!stateSnapshot?.documents_uploaded}
                              className={`flex items-center gap-1 px-1.5 py-0.5 text-xs rounded transition-colors ${
                                stateSnapshot?.documents_uploaded 
                                  ? 'bg-primary/10 hover:bg-primary/20 text-primary' 
                                  : 'bg-muted/30 text-muted-foreground cursor-not-allowed'
                              }`}
                              title={!stateSnapshot?.documents_uploaded ? "Upload documents first" : "Extract with AI"}
                            >
                              <Sparkles className="h-2.5 w-2.5" />
                              <span>AI</span>
                            </button>
                          </div>
                          <textarea
                            placeholder="Hardware, software, services costs"
                            value={(() => {
                              const cost_breakdown = c.autofill_data?.cost_breakdown || stateSnapshot?.cost_breakdown;
                              if (!cost_breakdown) return '';
                              try {
                                const parsed = JSON.parse(cost_breakdown);
                                return Object.entries(parsed).map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}`).join('\n');
                              } catch {
                                return cost_breakdown;
                              }
                            })()}
                            onChange={(e) => setStateSnapshot({...stateSnapshot, cost_breakdown: e.target.value})}
                            className="w-full text-xs p-2 border border-border rounded-md bg-background resize-none"
                            rows={3}
                          />
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-medium text-muted-foreground">ROI Analysis</label>
                            <button
                              onClick={() => {
                                if (!stateSnapshot?.documents_uploaded) {
                                  alert('Please upload documents first to use AI extraction');
                                  document.getElementById('capex-upload')?.click();
                                } else {
                                  doAction('extract_field', { field: 'roi_analysis' });
                                }
                              }}
                              disabled={!stateSnapshot?.documents_uploaded}
                              className={`flex items-center gap-1 px-1.5 py-0.5 text-xs rounded transition-colors ${
                                stateSnapshot?.documents_uploaded 
                                  ? 'bg-primary/10 hover:bg-primary/20 text-primary' 
                                  : 'bg-muted/30 text-muted-foreground cursor-not-allowed'
                              }`}
                              title={!stateSnapshot?.documents_uploaded ? "Upload documents first" : "Extract with AI"}
                            >
                              <Sparkles className="h-2.5 w-2.5" />
                              <span>AI</span>
                            </button>
                          </div>
                          <textarea
                            placeholder="Expected returns and payback period"
                            value={(() => {
                              const roi_analysis = c.autofill_data?.roi_analysis || stateSnapshot?.roi_analysis;
                              if (!roi_analysis) return '';
                              try {
                                const parsed = JSON.parse(roi_analysis);
                                return Object.entries(parsed).map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}`).join('\n');
                              } catch {
                                return roi_analysis;
                              }
                            })()}
                            onChange={(e) => setStateSnapshot({...stateSnapshot, roi_analysis: e.target.value})}
                            className="w-full text-xs p-2 border border-border rounded-md bg-background resize-none"
                            rows={3}
                          />
                        </div>
                      </div>
                    </div>
                    
                    {/* Show loading state when extracting */}
                    {isAutofilling && !c.autofill_data && (
                      <div className="bg-gradient-to-br from-primary/5 via-blue-500/5 to-purple-500/5 rounded-lg p-4 border border-primary/10 animate-pulse">
                        <div className="flex items-center justify-center gap-3">
                          <Sparkles className="h-5 w-5 text-primary animate-spin-slow" />
                          <span className="text-sm font-medium text-foreground">AI is analyzing your documents...</span>
                        </div>
                        <div className="mt-3 space-y-2">
                          <div className="h-8 bg-muted/50 rounded animate-shimmer"></div>
                          <div className="h-8 bg-muted/50 rounded animate-shimmer" style={{animationDelay: '0.1s'}}></div>
                          <div className="h-8 bg-muted/50 rounded animate-shimmer" style={{animationDelay: '0.2s'}}></div>
                        </div>
                      </div>
                    )}

                    {/* AI Success Banner - Shows when AI extracts data */}
                    {c.autofill_data && (
                      <div className="mb-2 animate-in fade-in duration-700">
                        <div className="flex items-center justify-between px-3 py-2 bg-green-50 dark:bg-green-900/10 rounded-md border border-green-200 dark:border-green-800">
                          <div className="flex items-center gap-2">
                            <Check className="h-3.5 w-3.5 text-green-600" />
                            <span className="text-xs font-medium text-green-700 dark:text-green-400">AI successfully extracted all data - Review and edit below</span>
                          </div>
                          {c.confidence_scores && (
                            <span className="text-xs font-semibold text-green-600">
                              {c.confidence_scores.overall.toFixed(0)}% confidence
                            </span>
                          )}
                      </div>
                    </div>
                    )}
                    
                    {/* Action buttons - show when we have data */}
                    {(c.autofill_data || stateSnapshot?.budget_request) && (
                      <div className="border-t pt-2 mt-2 flex justify-between">
                        <div className="flex gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => doAction('save_draft')}
                            disabled={busy}
                            className="text-xs"
                          >
                            Save as Draft
                          </Button>
                        </div>
                        <div className="flex gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => doAction('review')}
                            disabled={busy}
                            className="text-xs"
                          >
                            Review
                          </Button>
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => doAction('submit')}
                            disabled={busy}
                            className="text-xs"
                          >
                            Submit Proposal
                          </Button>
                        </div>
                      </div>
                    )}
                  </Card>
                </div>
              );
            }

            if (c.type === 'summary_card') {
              return (
                <div key={i} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <ProposalReview
                    data={{
                      ...stateSnapshot,
                      autofill_data: stateSnapshot?.autofill_data // Use state's autofill data
                    }}
                    onEdit={() => {
                      // Go back to form for editing
                      doAction('reset_autofill');
                    }}
                    onSubmit={() => doAction('submit')}
                    busy={busy}
                  />
                </div>
              );
            }

            // Handle quick actions component
            if (c.type === 'quick_actions') {
              return (
                <div key={i} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <Card className="p-3 bg-card/95 backdrop-blur-sm">
                    <p className="text-xs text-muted-foreground mb-2">What would you like to do next?</p>
                    <div className="grid grid-cols-2 gap-2">
                      {c.actions?.map((action: any, idx: number) => (
                        <Button
                          key={idx}
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            // Handle different quick actions
                            if (action.action === 'create_new') {
                              window.location.href = '/finance/capex/proposal';
                            } else if (action.action === 'view_all') {
                              setStateSnapshot({ action: 'all' });
                              onState?.({ action: 'all' }, sessionId);
                            } else if (action.action === 'track_proposal') {
                              const proposalId = stateSnapshot?.last_proposal_id || 'my latest proposal';
                              setInputValue(`Track status of proposal ${proposalId}`);
                              setTimeout(() => sendText(), 100);
                            } else if (action.action === 'analytics') {
                              setStateSnapshot({ action: 'analytics' });
                              onState?.({ action: 'analytics' }, sessionId);
                            }
                          }}
                          className="text-xs"
                        >
                          {action.label}
                        </Button>
                      ))}
                    </div>
                  </Card>
                </div>
              );
            }

            // Handle proposals list component
            if (c.type === 'proposals_list') {
              // Use the selectedProposalId from props if available
              const proposalIdToSelect = selectedProposalId || (c as any).selectedProposalId;
              const selectedProposal = c.proposals.find((p: any) => p.id === proposalIdToSelect);
              
              return (
                <div key={i} className="space-y-3">
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <ProposalsList
                      proposals={c.proposals}
                      searchable={c.searchable}
                      selectedProposalId={proposalIdToSelect}
                      onProposalClick={(id) => {
                        // Find the proposal data
                        const proposal = c.proposals.find((p: any) => p.id === id);
                        if (proposal && onProposalSelect) {
                          // Pass full proposal details with workflow steps
                          onProposalSelect({
                            ...proposal,
                            steps_completed: [
                              { step: 'Proposal Created', status: 'completed', timestamp: proposal.submitted_date || 'Recently' },
                              { step: 'Documents Uploaded', status: 'completed', timestamp: proposal.submitted_date || 'Recently' },
                              { step: 'Submitted for Review', status: proposal.status === 'draft' ? 'pending' : 'completed', timestamp: proposal.status === 'draft' ? 'Not submitted' : proposal.submitted_date || 'Recently' },
                              { step: 'Department Head Approval', status: proposal.status === 'approved' ? 'completed' : proposal.status === 'draft' ? 'pending' : 'in_progress', timestamp: 'Pending', approver: 'Rajesh Kumar' },
                              { step: 'Finance Review', status: proposal.status === 'approved' ? 'completed' : 'pending', approver: 'Priya Sharma' },
                              { step: 'Final Approval', status: proposal.status === 'approved' ? 'completed' : 'pending', approver: 'CFO' }
                            ]
                          });
                        }
                      }}
                      onSubmitDraft={(id) => {
                        // Handle draft submission
                        doAction('submit_draft', { proposal_id: id });
                      }}
                    />
                  </div>
                  
                  {/* Contextual Action Suggestions - Google Chat Style */}
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                    <Card className="p-3 bg-muted/30 border-border/50">
                      <ActionSuggestions 
                        title={selectedProposal ? `Actions for ${selectedProposal.proposal_no}:` : "Quick actions:"}
                        suggestions={[
                          // Back navigation action - always first
                          {
                            id: 'go-back',
                            label: 'Back to Proposal IQ',
                            icon: '⬅️',
                            action: () => window.location.href = '/finance/capex/proposal',
                            variant: 'secondary' as const
                          },
                          // Contextual actions based on selected proposal
                          ...(selectedProposal ? [
                            {
                              id: 'edit-proposal',
                              label: selectedProposal.status === 'draft' ? 'Continue editing' : 'View details',
                              icon: selectedProposal.status === 'draft' ? '✏️' : '👁️',
                              action: () => console.log('Edit proposal', selectedProposal.id),
                              variant: 'primary' as const
                            },
                            ...(selectedProposal.status === 'draft' ? [{
                              id: 'submit-proposal',
                              label: 'Submit for approval',
                              icon: '📤',
                              action: () => doAction('submit_draft', { proposal_id: selectedProposal.id }),
                              variant: 'primary' as const
                            }] : []),
                            {
                              id: 'download-pdf',
                              label: 'Download PDF',
                              icon: '📄',
                              action: () => console.log('Download PDF', selectedProposal.id),
                              variant: 'default' as const
                            },
                            {
                              id: 'share-proposal',
                              label: 'Share with team',
                              icon: '👥',
                              action: () => console.log('Share proposal', selectedProposal.id),
                              variant: 'default' as const
                            }
                          ] : []),
                          // General actions
                          {
                            id: 'create-new',
                            label: 'Create new proposal',
                            icon: '➕',
                            action: () => window.location.href = '/finance/capex/proposal',
                            variant: selectedProposal ? 'secondary' as const : 'primary' as const
                          },
                          {
                            id: 'export-list',
                            label: 'Export proposals list',
                            icon: '📊',
                            action: () => console.log('Export list'),
                            variant: 'default' as const
                          },
                          {
                            id: 'analytics',
                            label: 'View analytics',
                            icon: '📈',
                            action: () => window.location.href = '/analytics',
                            variant: 'secondary' as const
                          }
                        ]}
                        className="text-sm"
                      />
                    </Card>
                  </div>
                </div>
              );
            }


            return null;
          })}

          {/* Contextual Actions for Proposal Analysis */}
          {stateSnapshot?.proposal_analysis && proposalData && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <Card className="p-3 bg-muted/30 border-border/50">
                <ActionSuggestions 
                  title="What would you like to do?"
                  suggestions={(() => {
                    const actions = [];
                    
                    if (proposalData.status === 'draft') {
                      actions.push(
                        { id: 'submit', label: 'Submit for Approval', icon: '📤', action: () => doAction('submit_draft', { proposal_id: proposalData.id }), variant: 'primary' as const },
                        { id: 'edit', label: 'Edit Proposal', icon: '✏️', action: () => doAction('edit_proposal', { proposal_id: proposalData.id }), variant: 'default' as const },
                        { id: 'add-docs', label: 'Add Documents', icon: '📎', action: () => doAction('add_documents', { proposal_id: proposalData.id }), variant: 'default' as const }
                      );
                    } else if (proposalData.status === 'pending') {
                      actions.push(
                        { id: 'track', label: 'Track Status', icon: '📍', action: () => sendMessage('What is the current status of this proposal?'), variant: 'primary' as const },
                        { id: 'remind', label: 'Send Reminder', icon: '🔔', action: () => doAction('send_reminder', { proposal_id: proposalData.id }), variant: 'default' as const },
                        { id: 'approvers', label: 'View Approvers', icon: '👥', action: () => sendMessage('Who needs to approve this proposal?'), variant: 'default' as const }
                      );
                    } else if (proposalData.status === 'approved') {
                      actions.push(
                        { id: 'download', label: 'Download PDF', icon: '📄', action: () => doAction('download_pdf', { proposal_id: proposalData.id }), variant: 'primary' as const },
                        { id: 'budget', label: 'View Budget Impact', icon: '💰', action: () => sendMessage('What is the budget impact of this approval?'), variant: 'default' as const },
                        { id: 'implement', label: 'Start Implementation', icon: '🚀', action: () => doAction('start_implementation', { proposal_id: proposalData.id }), variant: 'default' as const }
                      );
                    }
                    
                    // Add common actions
                    actions.push(
                      { id: 'similar', label: 'Similar Proposals', icon: '🔍', action: () => sendMessage('Show me similar proposals'), variant: 'secondary' as const },
                      { id: 'view-all', label: 'View All Proposals', icon: '📋', action: () => sendMessage('Show me all proposals'), variant: 'secondary' as const }
                    );
                    
                    return actions;
                  })()}
                />
              </Card>
            </div>
          )}

        </div>
      </div>

      {/* Bottom composer with Quick Actions */}
      <div className="border-t bg-background">
        {/* Quick Action Suggestions - Like Google Smart Reply */}
        {/* Don't show quick actions when analyzing a single proposal */}
        {!busy && !stateSnapshot?.proposal_analysis && (
          <div className="px-4 pt-3 pb-2">
            {/* Check if we're in a viewing state (proposals list) */}
            {stateSnapshot?.step?.includes('view') ? (
              /* Minimal suggestions for viewing state - Google Chat style */
              <div className="flex flex-wrap gap-2">
                <div className="text-xs text-muted-foreground mb-1">Try:</div>
                <button
                  onClick={() => window.location.href = '/finance/capex/proposal'}
                  className="px-3 py-1.5 text-xs bg-muted hover:bg-muted/80 rounded-full border border-border/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  <span className="flex items-center gap-1">
                    <span className="text-muted-foreground">⬅️</span> Back to dashboard
                  </span>
                </button>
                <button
                  onClick={() => window.location.href = '/finance/capex/proposal'}
                  className="px-3 py-1.5 text-xs bg-primary/10 hover:bg-primary/20 text-primary rounded-full border border-primary/20 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md font-medium"
                >
                  <span className="flex items-center gap-1">
                    <span className="text-primary">+</span> Create new proposal
                  </span>
                </button>
                <button
                  onClick={() => setInputValue('Show me analytics insights')}
                  className="px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  <span className="text-muted-foreground mr-1">📊</span>
                  Analytics insights
                </button>
                <button
                  onClick={() => setInputValue('Help me export this data')}
                  className="px-3 py-1.5 text-xs bg-background border border-border rounded-full hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  <span className="text-muted-foreground mr-1">📤</span>
                  Export data
                </button>
              </div>
            ) : (
              /* Full suggestions for creation/editing state */
              <div className="flex flex-wrap gap-2">
                {/* Context-aware quick actions based on state */}
                {!stateSnapshot?.documents_uploaded && (
                <>
                  <button
                    onClick={() => doAction('use_template')}
                    className="px-4 py-2 text-sm bg-muted hover:bg-muted/80 rounded-full border border-border/50 hover:border-primary/30 transition-all hover:shadow-sm group"
                    disabled={busy}
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-primary text-base">📄</span> Use template
                    </span>
                  </button>
                  <button
                    onClick={() => doAction('copy_previous')}
                    className="px-4 py-2 text-sm bg-muted hover:bg-muted/80 rounded-full border border-border/50 hover:border-primary/30 transition-all hover:shadow-sm"
                    disabled={busy}
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-primary text-base">📋</span> Copy from previous
                    </span>
                  </button>
                  <button
                    onClick={() => document.getElementById('capex-upload')?.click()}
                    className="px-4 py-2 text-sm bg-primary/10 hover:bg-primary/20 text-primary rounded-full border border-primary/20 hover:border-primary/30 transition-all hover:shadow-sm font-medium"
                    disabled={busy}
                  >
                    <span className="flex items-center gap-2">
                      <Upload className="h-4 w-4" /> Upload documents
                    </span>
                  </button>
                </>
              )}
              
              {stateSnapshot?.documents_uploaded && !stateSnapshot?.autofill_extracted && (
                <>
                  <button
                    onClick={() => doAction('smart_autofill')}
                    className={`px-4 py-2 text-sm bg-primary/10 hover:bg-primary/20 text-primary rounded-full border border-primary/20 hover:border-primary/30 transition-all hover:shadow-sm font-medium ${!stateSnapshot?.autofill_data ? 'animate-pulse' : ''}`}
                    disabled={busy}
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4" /> 
                      {stateSnapshot?.autofill_data ? 'Re-extract with AI' : 'Extract all with AI'}
                    </span>
                  </button>
                  <button
                    onClick={() => setStateSnapshot({...stateSnapshot, showFieldSelector: !stateSnapshot?.showFieldSelector})}
                    className="px-4 py-2 text-sm bg-muted hover:bg-muted/80 rounded-full border border-border/50 hover:border-primary/30 transition-all hover:shadow-sm"
                    disabled={busy}
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-primary" /> Choose fields to extract
                    </span>
                  </button>
                  <button
                    onClick={() => {}}
                    className="px-4 py-2 text-sm bg-muted hover:bg-muted/80 rounded-full border border-border/50 hover:border-primary/30 transition-all hover:shadow-sm"
                    disabled={busy}
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-base">✏️</span> Continue manually
                    </span>
                  </button>
                </>
              )}
              
              {stateSnapshot?.autofill_extracted && (
                <>
                  <button
                    onClick={() => doAction('review')}
                    className="px-4 py-2 text-sm bg-muted hover:bg-muted/80 rounded-full border border-border/50 hover:border-primary/30 transition-all hover:shadow-sm"
                    disabled={busy}
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-base">👁️</span> Review proposal
                    </span>
                  </button>
                  <button
                    onClick={() => doAction('save_draft')}
                    className="px-4 py-2 text-sm bg-muted hover:bg-muted/80 rounded-full border border-border/50 hover:border-primary/30 transition-all hover:shadow-sm"
                    disabled={busy}
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-base">💾</span> Save as draft
                    </span>
                  </button>
                  <button
                    onClick={() => doAction('submit')}
                    className="px-4 py-2 text-sm bg-primary/10 hover:bg-primary/20 text-primary rounded-full border border-primary/20 hover:border-primary/30 transition-all hover:shadow-sm font-medium"
                    disabled={busy}
                  >
                    <span className="flex items-center gap-2">
                      <Check className="h-4 w-4" /> Submit proposal
                    </span>
                  </button>
                </>
              )}
                
                {/* Always show view recent option in creation mode */}
                <button
                  onClick={() => window.open('/finance/capex/proposals', '_blank')}
                  className="px-4 py-2 text-sm bg-muted hover:bg-muted/80 rounded-full border border-border/50 hover:border-primary/30 transition-all hover:shadow-sm"
                  disabled={busy}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-base">📊</span> View recent
                  </span>
                </button>
              </div>
            )}
            
            {/* Field Selector Panel - Shows when "Choose fields to extract" is clicked */}
            {stateSnapshot?.showFieldSelector && (
              <div className="mt-3 p-3 bg-muted/30 rounded-lg border border-border/50 animate-in slide-in-from-bottom-2 duration-200">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium">Select fields to extract</span>
                  <button
                    onClick={() => setStateSnapshot({...stateSnapshot, showFieldSelector: false, selectedFields: []})}
                    className="text-xs text-muted-foreground hover:text-foreground"
                  >
                    ✕
                  </button>
                </div>
                
                <div className="grid grid-cols-2 gap-2 mb-3">
                  {[
                    { field: 'proposal_number', label: 'Proposal Number' },
                    { field: 'description', label: 'Description' },
                    { field: 'budget_request', label: 'Budget Request' },
                    { field: 'justification', label: 'Business Justification' },
                    { field: 'cost_breakdown', label: 'Cost Breakdown' },
                    { field: 'roi_analysis', label: 'ROI Analysis' }
                  ].map(({ field, label }) => (
                    <label key={field} className="flex items-center gap-2 p-2 rounded-md hover:bg-background/50 cursor-pointer transition-colors">
                      <input
                        type="checkbox"
                        checked={stateSnapshot?.selectedFields?.includes(field) || false}
                        onChange={(e) => {
                          const currentSelected = stateSnapshot?.selectedFields || [];
                          const newSelected = e.target.checked 
                            ? [...currentSelected, field]
                            : currentSelected.filter((f: string) => f !== field);
                          setStateSnapshot({...stateSnapshot, selectedFields: newSelected});
                        }}
                        className="h-4 w-4 rounded border-2 border-primary text-primary focus:ring-1 focus:ring-primary"
                      />
                      <span className="text-sm">{label}</span>
                    </label>
                  ))}
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const allFields = ['proposal_number', 'description', 'budget_request', 'justification', 'cost_breakdown', 'roi_analysis'];
                      setStateSnapshot({...stateSnapshot, selectedFields: allFields});
                    }}
                    className="px-3 py-1.5 text-xs bg-muted hover:bg-muted/80 rounded-md"
                  >
                    Select All
                  </button>
                  <button
                    onClick={() => setStateSnapshot({...stateSnapshot, selectedFields: []})}
                    className="px-3 py-1.5 text-xs bg-muted hover:bg-muted/80 rounded-md"
                  >
                    Clear
                  </button>
                  <div className="flex-1" />
                  <button
                    onClick={() => {
                      const selectedFields = stateSnapshot?.selectedFields || [];
                      if (selectedFields.length === 0) {
                        alert('Please select at least one field to extract');
                        return;
                      }
                      doAction('extract_multiple_fields', { fields: selectedFields });
                      setStateSnapshot({...stateSnapshot, showFieldSelector: false, selectedFields: []});
                    }}
                    disabled={!stateSnapshot?.selectedFields?.length}
                    className="px-4 py-1.5 text-xs bg-primary hover:bg-primary/90 text-white rounded-md font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Extract {stateSnapshot?.selectedFields?.length || 0} Field{(stateSnapshot?.selectedFields?.length || 0) !== 1 ? 's' : ''}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
        
        {/* Chat input */}
        <div className="p-4 pt-2">
          <div className="flex gap-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder='Type… e.g., "Budgeted" or "₹180,000"'
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  sendText();
                }
              }}
            />
            <Button onClick={sendText} disabled={busy}>
              Send
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}