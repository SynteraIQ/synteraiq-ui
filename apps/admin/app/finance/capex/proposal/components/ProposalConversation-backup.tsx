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
  initialSessionId?: string; // for resume flows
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
  
  // Auto-scroll ref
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-scroll to bottom when components or messages change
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
    // Fill the frame's flex column
    <div className="flex h-full w-full flex-col">
      {/* Scrollable message area */}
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
          // Store available projects when picker is shown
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
              <Card className="p-4 bg-card text-card-foreground">
              {/* Show category and project selections */}
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-2 block">Category</label>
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
                    <label className="text-sm font-medium text-muted-foreground mb-2 block">Project</label>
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
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-2 block">Budget Available</label>
                  <Input 
                    type="text"
                    value={stateSnapshot?.budget_available || ''}
                    disabled
                    className="text-sm bg-muted"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-2 block">Budget Request</label>
                  <Input 
                    type="text"
                    placeholder="Enter amount"
                    className="text-sm"
                    onChange={(e) => setStateSnapshot({...stateSnapshot, budget_request: e.target.value})}
                  />
                </div>
              </div>
                    
                    {/* Proposal Number */}
                    {c.autofill_data.proposal_number && (
                      <div className="mb-2">
                        <div className="flex items-center gap-2">
                          <Input
                            type="text"
                            value={c.autofill_data.proposal_number || ''}
                            className="text-sm flex-1"
                            placeholder="Proposal Number"
                          />
                          <button className="p-1.5 hover:bg-muted rounded" title="Accept">
                            <Check className="h-3 w-3 text-green-600" />
                          </button>
                          <button className="p-1.5 hover:bg-muted rounded" title="Regenerate">
                            <RefreshCw className="h-3 w-3 text-muted-foreground" />
                          </button>
                        </div>
                      </div>
                    )}
                    
                    {/* Description */}
                    {c.autofill_data.description && (
                      <div className="mb-2">
                        <div className="flex items-start gap-2">
                          <textarea
                            className="flex-1 text-sm p-2 border border-border rounded-md bg-background resize-none"
                            rows={2}
                            value={c.autofill_data.description || ''}
                            placeholder="Description"
                          />
                          <button className="p-1.5 hover:bg-muted rounded mt-1" title="Accept">
                            <Check className="h-3 w-3 text-green-600" />
                          </button>
                          <button className="p-1.5 hover:bg-muted rounded mt-1" title="Regenerate">
                            <RefreshCw className="h-3 w-3 text-muted-foreground" />
                          </button>
                        </div>
                      </div>
                    )}
                    
                    {/* Cost Breakdown */}
                    {c.autofill_data.cost_breakdown && (
                      <div className="mb-2">
                        <div className="flex items-center gap-2">
                          <Input
                            type="text"
                            value={c.autofill_data.cost_breakdown || ''}
                            className="text-sm flex-1"
                            placeholder="Cost Breakdown"
                          />
                          <button className="p-1.5 hover:bg-muted rounded" title="Accept">
                            <Check className="h-3 w-3 text-green-600" />
                          </button>
                          <button className="p-1.5 hover:bg-muted rounded" title="Regenerate">
                            <RefreshCw className="h-3 w-3 text-muted-foreground" />
                          </button>
                        </div>
                      </div>
                    )}
                    
                    {/* Justification (JSON) */}
                    {c.autofill_data.justification && (() => {
                      try {
                        const justData = JSON.parse(c.autofill_data.justification);
                        return (
                          <div className="mb-2">
                            <label className="text-xs text-muted-foreground">Justification</label>
                            <div className="flex items-start gap-2">
                              <div className="flex-1 text-xs p-2 border border-border rounded-md bg-muted/50 space-y-1">
                                {Object.entries(justData).map(([key, value]) => (
                                  <div key={key}>
                                    <span className="font-medium capitalize">{key.replace(/_/g, ' ')}:</span> {value as string}
                                  </div>
                                ))}
                              </div>
                              <button className="p-1.5 hover:bg-muted rounded" title="Accept">
                                <Check className="h-3 w-3 text-green-600" />
                              </button>
                              <button className="p-1.5 hover:bg-muted rounded" title="Regenerate">
                                <RefreshCw className="h-3 w-3 text-muted-foreground" />
                              </button>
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
                        return (
                          <div className="mb-2">
                            <label className="text-xs text-muted-foreground">ROI Analysis</label>
                            <div className="flex items-start gap-2">
                              <div className="flex-1 text-xs p-2 border border-border rounded-md bg-muted/50 space-y-1">
                                {Object.entries(roiData).map(([key, value]) => (
                                  <div key={key}>
                                    <span className="font-medium capitalize">{key.replace(/_/g, ' ')}:</span> {String(value)}
                                  </div>
                                ))}
                              </div>
                              <button className="p-1.5 hover:bg-muted rounded" title="Accept">
                                <Check className="h-3 w-3 text-green-600" />
                              </button>
                              <button className="p-1.5 hover:bg-muted rounded" title="Regenerate">
                                <RefreshCw className="h-3 w-3 text-muted-foreground" />
                              </button>
                            </div>
                          </div>
                        );
                      } catch {
                        return null;
                      }
                    })()}
                  </div>
                </>
              )}
              
              <div className="mb-3">
                <label className="text-sm font-medium text-muted-foreground block mb-1">Attachments</label>
                <div className="text-xs text-muted-foreground">
                  {c.required_docs.map(doc => doc.replace('_', ' ')).join(', ')}
                </div>
              </div>

              <div 
                className="border border-dashed border-border rounded-md p-3 mb-3 flex items-center justify-center gap-2 cursor-pointer hover:bg-muted/50 hover:border-primary/20 transition-all"
                onClick={() => !busy && document.getElementById('capex-upload')?.click()}
              >
                <Upload className="h-5 w-5 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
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

              {Object.entries(uploadProgress).length > 0 && (
                <div className="space-y-3">
                  {Object.entries(uploadProgress).map(([name, pct]) => (
                    <div key={name} className="bg-muted p-3 rounded-lg">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="font-medium">{name}</span>
                        <span className="text-muted-foreground">{pct}%</span>
                      </div>
                      <Progress value={pct} />
                    </div>
                  ))}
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

          {/* Quick-start chips can live just above the composer, but still scroll with history */}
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

      {/* Bottom composer (pinned by flex) */}
      <div className="border-t bg-background p-4">
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder='Type… e.g., "Budgeted" or "$180,000"'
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
