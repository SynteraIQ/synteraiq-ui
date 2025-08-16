'use client';

import React, { useEffect, useState } from 'react';
import { Button, Card, Input } from '@synteraiq/design-system';
import { Progress } from '@synteraiq/design-system/shadcn/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@synteraiq/design-system';
import { Upload, Check, RefreshCw, Sparkles } from 'lucide-react';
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
      const resp = await chatAction.mutateAsync({ session_id: sessionId, type, payload });
      await handleResponse(resp);
    } catch (e: any) {
      appendMessage(`Action failed: ${e?.message ?? 'Unknown error'}`, 'bot');
    } finally {
      setBusy(false);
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
      <div ref={scrollRef} className="flex-1 overflow-y-auto pr-1">
        <div className="space-y-4 p-4">
          {/* Show only the last assistant message */}
          {messages.length > 0 && (() => {
            const lastAssistantMessage = [...messages].reverse().find(m => m.sender === 'bot');
            if (!lastAssistantMessage) return null;
            
            return (
              <div className="mb-4 animate-in fade-in duration-300">
                <div className="flex justify-start">
                  <div className="max-w-[70%] rounded-lg px-4 py-2 bg-muted text-foreground">
                    {lastAssistantMessage.component ? lastAssistantMessage.component : lastAssistantMessage.text}
                  </div>
                </div>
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
                <div key={i} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <Card className="p-3 bg-card text-card-foreground">
                    {/* Category and Project dropdowns */}
                    <div className="grid grid-cols-2 gap-2 mb-2">
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">Category</label>
                        <Select 
                          value={stateSnapshot?.category || 'budgeted'} 
                          onValueChange={(value) => doAction('set_category', { category: value })}
                          disabled={busy}
                        >
                          <SelectTrigger className="w-full">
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
                          <label className="text-xs font-medium text-muted-foreground mb-1 block">Project</label>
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
                            <SelectTrigger className="w-full">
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
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">Budget Available</label>
                        <Input 
                          type="text"
                          value={stateSnapshot?.budget_available || ''}
                          disabled
                          className="text-xs h-8 bg-muted"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">Budget Request</label>
                        <Input 
                          type="text"
                          placeholder="Enter amount"
                          className="text-xs h-8"
                          onChange={(e) => setStateSnapshot({...stateSnapshot, budget_request: e.target.value})}
                        />
                      </div>
                    </div>
                    
                    {/* Attachments section */}
                    <div className="mb-2">
                      <label className="text-xs font-medium text-muted-foreground block">Attachments</label>
                      <div className="text-xs text-muted-foreground mb-1">
                        {c.required_docs.map(doc => doc.replace('_', ' ')).join(', ')}
                      </div>
                      
                      <div className="flex gap-2">
                        <div 
                          className="flex-1 border border-dashed border-border rounded-md p-2 flex items-center justify-center gap-1 cursor-pointer hover:bg-muted/50 hover:border-primary/20 transition-all"
                          onClick={() => !busy && document.getElementById('capex-upload')?.click()}
                        >
                          <Upload className="h-4 w-4 text-muted-foreground" />
                          <p className="text-xs text-muted-foreground">
                            Drop or click to upload
                          </p>
                          <input
                            id="capex-upload"
                            type="file"
                            multiple
                            className="hidden"
                            aria-label="Upload required documents"
                            onChange={() => handleRealUpload(c.required_docs)}
                          />
                        </div>
                        
                        {/* Smart Autofill button - only show after files are uploaded */}
                        {stateSnapshot?.documents_uploaded && !c.autofill_data && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => doAction('smart_autofill')}
                            disabled={busy}
                            className="h-auto px-3 py-2"
                          >
                            <Sparkles className="h-3 w-3 mr-1" />
                            <span className="text-xs">Smart Autofill</span>
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Upload progress - stacked/piled display */}
                    {Object.entries(uploadProgress).length > 0 && (
                      <div className="relative mb-3">
                        {Object.entries(uploadProgress).map(([name, pct], index) => (
                          <div 
                            key={name} 
                            className="bg-card border border-border rounded p-2 shadow-sm"
                            style={{
                              position: index > 0 ? 'absolute' : 'relative',
                              top: index > 0 ? `${index * 8}px` : 0,
                              left: index > 0 ? `${index * 8}px` : 0,
                              right: index > 0 ? `-${index * 8}px` : 0,
                              zIndex: Object.entries(uploadProgress).length - index
                            }}
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="truncate mr-2">{name}</span>
                              <span className="text-muted-foreground">{pct}%</span>
                            </div>
                            <Progress value={pct} className="h-0.5 mt-1" />
                          </div>
                        ))}
                        {/* Spacer for absolute positioned items */}
                        {Object.entries(uploadProgress).length > 1 && (
                          <div style={{ height: `${(Object.entries(uploadProgress).length - 1) * 8}px` }} />
                        )}
                      </div>
                    )}

                    {/* AI Autofilled fields - below attachments */}
                    {c.autofill_data && (
                      <div className="border-t pt-2 space-y-1.5">
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-medium text-muted-foreground">AI Extracted Data</label>
                          {c.confidence_scores && (
                            <span className="text-xs text-muted-foreground">
                              {c.confidence_scores.overall.toFixed(0)}% confidence
                            </span>
                          )}
                        </div>
                        
                        {/* Grid layout for Proposal Number and Description */}
                        <div className="grid grid-cols-2 gap-2">
                          {/* Proposal Number */}
                          {c.autofill_data.proposal_number && (
                            <div>
                              <label className="text-xs text-muted-foreground">Proposal Number</label>
                              <div className="flex items-center gap-0.5">
                                <Input
                                  type="text"
                                  value={c.autofill_data.proposal_number}
                                  className="text-xs h-7 flex-1"
                                />
                                <button className="p-0.5 hover:bg-muted rounded" title="Accept">
                                  <Check className="h-3 w-3 text-green-600" />
                                </button>
                                <button className="p-0.5 hover:bg-muted rounded" title="Regenerate">
                                  <RefreshCw className="h-3 w-3 text-muted-foreground" />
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
                                <button className="p-0.5 hover:bg-muted rounded" title="Accept">
                                  <Check className="h-3 w-3 text-green-600" />
                                </button>
                                <button className="p-0.5 hover:bg-muted rounded" title="Regenerate">
                                  <RefreshCw className="h-3 w-3 text-muted-foreground" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                        
                        {/* JSON Fields in 2-column grid */}
                        <div className="grid grid-cols-2 gap-2">
                          {/* Justification (JSON) */}
                          {c.autofill_data.justification && (() => {
                            try {
                              const justData = JSON.parse(c.autofill_data.justification);
                              const justText = Object.entries(justData).map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}`).join('\n');
                              return (
                                <div>
                                  <label className="text-xs text-muted-foreground">Justification</label>
                                  <div className="flex items-start gap-0.5">
                                    <textarea
                                      value={justText}
                                      className="flex-1 text-xs p-1.5 border border-border rounded bg-background resize-none"
                                      rows={3}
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
                          
                          {/* ROI Analysis (JSON) */}
                          {c.autofill_data.roi_analysis && (() => {
                            try {
                              const roiData = JSON.parse(c.autofill_data.roi_analysis);
                              const roiText = Object.entries(roiData).map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}`).join('\n');
                              return (
                                <div>
                                  <label className="text-xs text-muted-foreground">ROI Analysis</label>
                                  <div className="flex items-start gap-0.5">
                                    <textarea
                                      value={roiText}
                                      className="flex-1 text-xs p-1.5 border border-border rounded bg-background resize-none"
                                      rows={3}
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
                        
                        {/* Cost Breakdown - full width below */}
                        {c.autofill_data.cost_breakdown && (() => {
                          try {
                            const costData = JSON.parse(c.autofill_data.cost_breakdown);
                            const costText = Object.entries(costData).map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}`).join('\n');
                            return (
                              <div>
                                <label className="text-xs text-muted-foreground">Cost Breakdown</label>
                                <div className="flex items-start gap-0.5">
                                  <textarea
                                    value={costText}
                                    className="flex-1 text-xs p-1.5 border border-border rounded bg-background resize-none"
                                    rows={Object.keys(costData).length > 3 ? Object.keys(costData).length : 3}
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
                      <div className="border-t pt-2 mt-2 flex justify-end gap-2">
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