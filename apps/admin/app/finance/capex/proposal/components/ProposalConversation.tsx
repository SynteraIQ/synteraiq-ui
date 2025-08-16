'use client';

import React, { useEffect, useState } from 'react';
import { Button, Card, Input } from '@synteraiq/design-system';
import { Progress } from '@synteraiq/design-system/shadcn/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@synteraiq/design-system';
import { Upload, Check, RefreshCw, Sparkles, ChevronRight, ArrowLeft } from 'lucide-react';
import { useChat } from '@synteraiq/design-system/components/ai-chat/ChatProvider';
import { useChatTurn, useChatAction } from '@/shared/fetch/capex/useCapexChat';
import { useCapexUpload } from '@/shared/fetch/capex/useCapexUpload';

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
  | { type: 'summary_card' };

type Props = {
  onState?: (snapshot: any, sessionId?: string) => void;
  seedMessage?: string;
  initialSessionId?: string;
};

export default function ProposalConversation({ onState, seedMessage, initialSessionId }: Props) {
  const { appendMessage, messages } = useChat();
  const [sessionId] = useState(() => initialSessionId ?? `proposal:${crypto.randomUUID()}`);

  const [inputValue, setInputValue] = useState('');
  const [components, setComponents] = useState<UiComponent[]>([]);
  const [stateSnapshot, setStateSnapshot] = useState<any>(null);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const [availableProjects, setAvailableProjects] = useState<{ id: string; label: string }[]>([]);
  const [acceptedFields, setAcceptedFields] = useState<Set<string>>(new Set());
  const [isAutofilling, setIsAutofilling] = useState(false);
  
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const initRef = React.useRef(false);

  const chatTurn = useChatTurn();
  const chatAction = useChatAction();
  const capexUpload = useCapexUpload();

  async function handleResponse(resp: any) {
    resp?.messages?.forEach((m: any) =>
      appendMessage(m.content, m.role === 'assistant' ? 'bot' : 'user')
    );
    setComponents(resp?.ui?.components ?? []);
    setStateSnapshot(resp?.state ?? null);
    onState?.(resp?.state ?? null, sessionId);
  }

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    
    (async () => {
      try {
        const resp = await chatTurn.mutateAsync({ session_id: sessionId, message: '/start' });
        await handleResponse(resp);
        if (seedMessage) {
          const next = await chatTurn.mutateAsync({ session_id: sessionId, message: seedMessage });
          await handleResponse(next);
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

  async function doAction(type: string, payload?: any) {
    try {
      setBusy(true);
      if (type === 'smart_autofill') {
        setIsAutofilling(true);
      }
      const resp = await chatAction.mutateAsync({ session_id: sessionId, type, payload });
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
  
  const handleAcceptField = (fieldName: string) => {
    setAcceptedFields(prev => new Set(prev).add(fieldName));
  };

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

  // Get breadcrumb steps based on current state
  const getBreadcrumbSteps = () => {
    const steps = ['Category'];
    if (stateSnapshot?.category) {
      steps.push(stateSnapshot.category === 'budgeted' ? 'Project Selection' : 'Project Details');
    }
    if (stateSnapshot?.project_id || stateSnapshot?.project_label) {
      steps.push('Documents');
    }
    if (stateSnapshot?.documents_uploaded) {
      steps.push('Extract Data');
    }
    if (stateSnapshot?.autofill_extracted) {
      steps.push('Review');
    }
    return steps;
  };

  const handleGoBack = () => {
    // Reset to previous step based on current state
    if (stateSnapshot?.autofill_extracted) {
      // Go back to documents
      doAction('reset_autofill');
    } else if (stateSnapshot?.documents_uploaded) {
      // Go back to project selection
      doAction('reset_documents');
    } else if (stateSnapshot?.project_id) {
      // Go back to category
      doAction('reset_project');
    }
  };

  const breadcrumbSteps = getBreadcrumbSteps();
  const currentStepIndex = breadcrumbSteps.length - 1;

  return (
    <div className="flex h-full w-full flex-col">
      {/* Breadcrumb Navigation */}
      {breadcrumbSteps.length > 1 && (
        <div className="border-b bg-muted/30 px-4 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleGoBack}
                className="h-6 px-2 mr-2"
              >
                <ArrowLeft className="h-3 w-3 mr-1" />
                <span className="text-xs">Back</span>
              </Button>
              
              {breadcrumbSteps.map((step, index) => (
                <React.Fragment key={step}>
                  <span 
                    className={`text-xs ${
                      index === currentStepIndex 
                        ? 'font-semibold text-primary' 
                        : 'text-muted-foreground'
                    }`}
                  >
                    {step}
                  </span>
                  {index < breadcrumbSteps.length - 1 && (
                    <ChevronRight className="h-3 w-3 text-muted-foreground" />
                  )}
                </React.Fragment>
              ))}
            </div>
            
            {/* Progress indicator */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                Step {currentStepIndex + 1} of {Math.max(5, breadcrumbSteps.length)}
              </span>
              <div className="w-20 h-1 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${((currentStepIndex + 1) / 5) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto pr-1">
        <div className="space-y-3 p-3">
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
              if (availableProjects.length === 0 && c.options.length > 0) {
                setAvailableProjects(c.options);
              }
              
              return (
                <div key={i} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <Card className="p-4 bg-card text-card-foreground">
                    <label className="text-sm font-medium text-muted-foreground block mb-3">Select a budgeted project</label>
                    <div className="space-y-2">
                      {c.options.map((o) => (
                        <button
                          key={o.id}
                          className="w-full px-3 py-2 text-sm text-left rounded-md border border-border hover:bg-muted/50 hover:border-primary/20 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          onClick={() => doAction('pick_project', { id: o.id })}
                          aria-label={`Pick project ${o.label}`}
                          disabled={busy}
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  </Card>
                </div>
              );
            }

            if (c.type === 'request_upload') {
              return (
                <div key={i} className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                  <Card className="p-2.5 bg-card/95 backdrop-blur-sm text-card-foreground border-border/50 shadow-xl hover:shadow-2xl transition-shadow duration-300">
                    {/* Category and Project dropdowns */}
                    <div className="grid grid-cols-2 gap-2 mb-2">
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
                      
                      {availableProjects.length > 0 && (
                        <div>
                          <label className="text-xs font-medium text-muted-foreground block">Project</label>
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
                      )}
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
                        <label className="text-xs font-medium text-muted-foreground block">Budget Request</label>
                        <Input 
                          type="text"
                          placeholder="Enter amount"
                          className="text-xs h-7"
                          onChange={(e) => setStateSnapshot({...stateSnapshot, budget_request: e.target.value})}
                        />
                      </div>
                    </div>
                    
                    {/* Attachments section - Enhanced for data extraction */}
                    <div className="mb-2 bg-gradient-to-r from-primary/5 to-blue-600/5 p-2 rounded-lg border border-primary/20">
                      <div className="flex items-center gap-2 mb-1.5">
                        <div className="p-1 bg-primary/10 rounded">
                          <Upload className="h-3 w-3 text-primary" />
                        </div>
                        <div className="flex-1">
                          <label className="text-xs font-semibold text-foreground">Upload Documents for AI Extraction</label>
                          <span className="text-xs text-muted-foreground ml-2">
                            {c.required_docs.map(doc => doc.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())).join(' & ')}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex gap-1.5">
                        <div 
                          className="flex-1 border-2 border-dashed border-primary/30 rounded-md p-2 flex items-center justify-center gap-1 cursor-pointer hover:bg-primary/5 hover:border-primary/50 transition-all group"
                          onClick={() => !busy && document.getElementById('capex-upload')?.click()}
                        >
                          <Upload className="h-5 w-5 text-primary/60 group-hover:text-primary transition-colors" />
                          <div>
                            <p className="text-xs font-medium text-foreground">Drop files or browse</p>
                            <p className="text-xs text-muted-foreground">PDF, DOC, XLS (Max 10MB)</p>
                          </div>
                          <input
                            id="capex-upload"
                            type="file"
                            multiple
                            className="hidden"
                            aria-label="Upload required documents"
                            onChange={() => handleRealUpload(c.required_docs)}
                          />
                        </div>
                        
                        {/* Smart Autofill button with gradient and animations */}
                        {stateSnapshot?.documents_uploaded && !c.autofill_data && (
                          <Button
                            size="sm"
                            onClick={() => doAction('smart_autofill')}
                            disabled={busy}
                            className="h-auto px-3 py-2 bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 animate-pulse"
                          >
                            <Sparkles className="h-3 w-3 mr-1 animate-spin-slow" />
                            <span className="text-xs font-medium">Extract with AI</span>
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Upload progress - compact list for multiple files */}
                    {Object.entries(uploadProgress).length > 0 && (
                      <div className="mb-3 space-y-1.5">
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

                    {/* AI Autofilled fields with stagger animation */}
                    {c.autofill_data && (
                      <div className="bg-background rounded-lg p-3 border border-border space-y-2 animate-in fade-in duration-700">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="p-1.5 bg-gradient-to-r from-primary to-blue-600 rounded-full">
                              <Sparkles className="h-3.5 w-3.5 text-white animate-pulse" />
                            </div>
                            <label className="text-sm font-bold bg-gradient-to-r from-primary via-blue-600 to-purple-600 bg-clip-text text-transparent">
                              AI Extracted Data
                            </label>
                          </div>
                          {c.confidence_scores && (
                            <div className="flex items-center gap-2">
                              <div className="flex items-center gap-1">
                                <div className="h-1.5 w-20 bg-muted rounded-full overflow-hidden">
                                  <div 
                                    className={`h-full transition-all duration-1000 ease-out ${
                                      c.confidence_scores.overall >= 80 ? 'bg-green-500' :
                                      c.confidence_scores.overall >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                                    }`}
                                    style={{ width: `${c.confidence_scores.overall}%` }}
                                  />
                                </div>
                                <span className={`text-xs font-medium ${
                                  c.confidence_scores.overall >= 80 ? 'text-green-600' :
                                  c.confidence_scores.overall >= 60 ? 'text-yellow-600' : 'text-red-600'
                                }`}>
                                  {c.confidence_scores.overall.toFixed(0)}%
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                        
                        {/* Grid layout for Proposal Number and Description with stagger */}
                        <div className="grid grid-cols-2 gap-2 animate-stagger">
                          {/* Proposal Number */}
                          {c.autofill_data.proposal_number && (
                            <div className={isAutofilling ? 'animate-shimmer' : ''}>
                              <label className="text-xs text-muted-foreground">Proposal Number</label>
                              <div className="flex items-center gap-0.5">
                                <Input
                                  type="text"
                                  value={c.autofill_data.proposal_number}
                                  className={`text-xs h-7 flex-1 ${acceptedFields.has('proposal_number') ? 'border-green-500 bg-green-50 dark:bg-green-900/10' : ''}`}
                                />
                                <button 
                                  onClick={() => handleAcceptField('proposal_number')}
                                  className={`p-0.5 rounded transition-all ${
                                    acceptedFields.has('proposal_number') 
                                      ? 'bg-green-500 scale-110' 
                                      : 'hover:bg-green-100 dark:hover:bg-green-900/20 hover:scale-110'
                                  }`} 
                                  title="Accept"
                                >
                                  <Check className={`h-3 w-3 ${acceptedFields.has('proposal_number') ? 'text-white' : 'text-green-600 hover:text-green-700'}`} />
                                </button>
                                <button className="p-0.5 hover:bg-primary/10 rounded transition-all hover:scale-110 hover:rotate-180" title="Regenerate">
                                  <RefreshCw className="h-3 w-3 text-muted-foreground hover:text-primary" />
                                </button>
                              </div>
                            </div>
                          )}
                          
                          {/* Description */}
                          {c.autofill_data.description && (
                            <div>
                              <label className="text-xs text-muted-foreground">Description</label>
                              <div className="flex items-center gap-0.5">
                                <Input
                                  type="text"
                                  value={c.autofill_data.description}
                                  className="text-xs h-7 flex-1 truncate"
                                  title={c.autofill_data.description}
                                />
                                <button className="p-0.5 hover:bg-green-100 dark:hover:bg-green-900/20 rounded transition-all hover:scale-110" title="Accept">
                                  <Check className="h-3 w-3 text-green-600 hover:text-green-700" />
                                </button>
                                <button className="p-0.5 hover:bg-primary/10 rounded transition-all hover:scale-110 hover:rotate-180" title="Regenerate">
                                  <RefreshCw className="h-3 w-3 text-muted-foreground hover:text-primary" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                        
                        {/* JSON Fields in 2-column grid with stagger */}
                        <div className="grid grid-cols-2 gap-2 animate-stagger">
                          {/* Justification (JSON) */}
                          {c.autofill_data.justification && (() => {
                            try {
                              const justData = JSON.parse(c.autofill_data.justification);
                              const justText = Object.entries(justData).map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}`).join('\n');
                              return (
                                <div>
                                  <label className="text-xs font-medium text-foreground flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                                    Justification
                                  </label>
                                  <div className="flex items-start gap-0.5">
                                    <textarea
                                      value={justText}
                                      className="flex-1 text-xs p-2 border border-border rounded-md bg-background resize-none leading-relaxed font-mono"
                                      rows={3}
                                      readOnly
                                    />
                                    <div className="flex flex-col gap-0.5">
                                      <button className="p-0.5 hover:bg-green-100 dark:hover:bg-green-900/20 rounded transition-all hover:scale-110" title="Accept">
                                        <Check className="h-3 w-3 text-green-600 hover:text-green-700" />
                                      </button>
                                      <button className="p-0.5 hover:bg-primary/10 rounded transition-all hover:scale-110 hover:rotate-180" title="Regenerate">
                                        <RefreshCw className="h-3 w-3 text-muted-foreground hover:text-primary" />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            } catch {
                              return null;
                            }
                          })()}
                          
                          {/* ROI Analysis (JSON) */}
                          {c.autofill_data.roi_analysis && (() => {
                            try {
                              const roiData = JSON.parse(c.autofill_data.roi_analysis);
                              const roiText = Object.entries(roiData).map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}`).join('\n');
                              return (
                                <div>
                                  <label className="text-xs font-medium text-foreground flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                                    ROI Analysis
                                  </label>
                                  <div className="flex items-start gap-0.5">
                                    <textarea
                                      value={roiText}
                                      className="flex-1 text-xs p-2 border border-border rounded-md bg-background resize-none leading-relaxed font-mono"
                                      rows={3}
                                      readOnly
                                    />
                                    <div className="flex flex-col gap-0.5">
                                      <button className="p-0.5 hover:bg-green-100 dark:hover:bg-green-900/20 rounded transition-all hover:scale-110" title="Accept">
                                        <Check className="h-3 w-3 text-green-600 hover:text-green-700" />
                                      </button>
                                      <button className="p-0.5 hover:bg-primary/10 rounded transition-all hover:scale-110 hover:rotate-180" title="Regenerate">
                                        <RefreshCw className="h-3 w-3 text-muted-foreground hover:text-primary" />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            } catch {
                              return null;
                            }
                          })()}
                        </div>
                        
                        {/* Cost Breakdown - full width below */}
                        {c.autofill_data.cost_breakdown && (() => {
                          try {
                            const costData = JSON.parse(c.autofill_data.cost_breakdown);
                            const costText = Object.entries(costData).map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}`).join('\n');
                            return (
                              <div className="mt-1">
                                <label className="text-xs font-medium text-foreground flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 bg-purple-500 rounded-full"></span>
                                  Cost Breakdown
                                </label>
                                <div className="flex items-start gap-0.5">
                                  <textarea
                                    value={costText}
                                    className="flex-1 text-xs p-2 border border-border rounded-md bg-background resize-none leading-relaxed font-mono"
                                    rows={Math.min(Object.keys(costData).length + 1, 4)}
                                    readOnly
                                  />
                                  <div className="flex flex-col gap-0.5">
                                    <button className="p-0.5 hover:bg-muted rounded" title="Accept">
                                      <Check className="h-3 w-3 text-green-600" />
                                    </button>
                                    <button className="p-0.5 hover:bg-muted rounded" title="Regenerate">
                                      <RefreshCw className="h-3 w-3 text-muted-foreground" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          } catch {
                            return null;
                          }
                        })()}
                      </div>
                    )}
                    
                    {/* Action buttons - show only after autofill data is available */}
                    {c.autofill_data && (
                      <div className="border-t pt-2 mt-2 flex justify-end gap-1.5">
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
                          variant="outline"
                          onClick={() => doAction('save_draft')}
                          disabled={busy}
                          className="text-xs"
                        >
                          Save as Draft
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => doAction('submit')}
                          disabled={busy}
                          className="text-xs"
                        >
                          Submit
                        </Button>
                      </div>
                    )}
                  </Card>
                </div>
              );
            }

            if (c.type === 'summary_card') {
              return (
                <div key={i} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <Card className="p-6 bg-card text-card-foreground">
                    <label className="text-sm font-medium text-muted-foreground block mb-4">Review Your Proposal</label>
                    <div className="bg-muted rounded-lg p-4 mb-4">
                      <pre className="text-sm whitespace-pre-wrap font-mono">
                        {JSON.stringify(stateSnapshot, null, 2)}
                      </pre>
                    </div>
                    <div className="flex gap-3 justify-end">
                      <Button variant="outline" onClick={() => doAction('edit')} disabled={busy}>
                        Edit Details
                      </Button>
                      <Button onClick={() => doAction('submit')} className="px-6" disabled={busy}>
                        Submit Proposal
                      </Button>
                    </div>
                  </Card>
                </div>
              );
            }

            return null;
          })}

          {/* Initial category selection */}
          {components.length === 0 && (
            <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <label className="text-sm font-medium text-muted-foreground">Budget Category</label>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => doAction('set_category', { category: 'budgeted' })} disabled={busy}>
                  Budgeted
                </Button>
                <Button variant="outline" size="sm" onClick={() => doAction('set_category', { category: 'unbudgeted' })} disabled={busy}>
                  Unbudgeted
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom composer */}
      <div className="border-t bg-background p-4">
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
  );
}