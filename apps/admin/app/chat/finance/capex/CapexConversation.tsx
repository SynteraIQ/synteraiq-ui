'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Button, Card, Input } from '@synteraiq/design-system';
import { Progress } from '@synteraiq/design-system/shadcn/progress';
import { Upload } from 'lucide-react';
import { useChat } from '@synteraiq/design-system/components/ai-chat/ChatProvider';
import { useChatTurn, useChatAction } from '../../../../src/features/proposals/api/useCapexChat';
import { useCapexUpload } from '../../../../src/features/proposals/api/useCapexUpload';
import type { StateSnapshot, UiComponent, ChatTurnResponse, ChatMessage } from './types';

interface CapexConversationProps {
  showInMainChat?: boolean;
}

export default function CapexConversation({ showInMainChat = true }: CapexConversationProps) {
  const { appendMessage } = useChat();
  const [sessionId] = useState(() => crypto.randomUUID());
  const [inputValue, setInputValue] = useState('');
  const [components, setComponents] = useState<UiComponent[]>([]);
  const [stateSnapshot, setStateSnapshot] = useState<StateSnapshot | null>(null);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const initializedRef = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const chatTurn = useChatTurn();
  const chatAction = useChatAction();
  const capexUpload = useCapexUpload();

  async function handleResponse(resp: ChatTurnResponse) {
    // Send messages to main chat if enabled
    if (showInMainChat && resp?.messages?.length > 0) {
      resp.messages.forEach((m: ChatMessage) => {
        appendMessage(m.content, m.role === 'assistant' ? 'bot' : 'user');
      });
    }
    setComponents(resp?.ui?.components ?? []);
    setStateSnapshot(resp?.state ?? null);
  }

  useEffect(() => {
    // Use ref to ensure this only runs once even with StrictMode
    if (initializedRef.current) return;
    initializedRef.current = true;

    (async () => {
      try {
        const resp = await chatTurn.mutateAsync({ session_id: sessionId, message: '/start' });
        await handleResponse(resp);
      } catch (e: any) {
        appendMessage(`Failed to start: ${e?.message ?? 'Unknown error'}`, 'bot');
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function sendText() {
    const t = inputValue.trim();
    if (!t) return;
    setInputValue('');
    // Add user message to main chat
    if (showInMainChat) {
      appendMessage(t, 'user');
    }
    try {
      setBusy(true);
      const resp = await chatTurn.mutateAsync({ session_id: sessionId, message: t });
      await handleResponse(resp);
    } catch (e: any) {
      if (showInMainChat) {
        appendMessage(`Request failed: ${e?.message ?? 'Unknown error'}`, 'bot');
      }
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
        proposal_id: stateSnapshot?.proposal_id, // optional if your presign expects it
        files: input.files,
        required_docs,
        onFileProgress: (name: string, pct: number) =>
          setUploadProgress((prev) => ({ ...prev, [name]: pct })),
      });
      await handleResponse(resp);
    } catch (e: any) {
      appendMessage(`Upload failed: ${e?.message ?? 'Unknown error'}`, 'bot');
    } finally {
      setBusy(false);
      input.value = ''; // reset file input
    }
  }

  // Get contextual placeholder
  const getPlaceholder = () => {
    if (stateSnapshot?.step === 'category_selection')
      return 'Type "budgeted" or "unbudgeted"...';
    if (stateSnapshot?.step === 'project_selection')
      return 'Click a project above or type to search...';
    if (stateSnapshot?.step === 'document_upload')
      return 'Upload files or type "skip" to continue...';
    return 'Type your response...';
  };

  // Auto-scroll to latest
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [components]);

  return (
    <div className="w-full flex flex-col gap-4">
      {/* UI Components only - messages go to main chat */}
      <div className="flex-1 space-y-4 overflow-y-auto">
        {/* Loading skeleton */}
        {busy && components.length === 0 && (
          <Card className="p-6 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </Card>
        )}

        {/* UI Components */}
        {components.map((c, i) => {
          if (c.type === 'project_picker' && c.options) {
            return (
              <Card key={i} className="p-6 bg-card text-card-foreground">
                <div className="font-medium text-lg mb-2">Select a budgeted project</div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {c.options.map((o) => (
                    <Button
                      key={o.id}
                      variant="outline"
                      className="h-auto p-4 justify-start text-left hover:bg-muted transition-colors"
                      onClick={() => doAction('pick_project', { id: o.id })}
                      aria-label={`Pick project ${o.label}`}
                      disabled={busy}
                    >
                      <div className="space-y-1">
                        <div className="font-medium">{o.label}</div>
                      </div>
                    </Button>
                  ))}
                </div>
              </Card>
            );
          }

          if (c.type === 'request_upload' && c.required_docs) {
            return (
              <Card key={i} className="p-6 bg-card text-card-foreground">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-muted rounded-lg">
                    <Upload className="h-6 w-6 text-foreground" />
                  </div>
                  <div>
                    <div className="font-medium text-lg">Upload Required Documents</div>
                    <div className="text-sm text-muted-foreground">
                      Please upload: {c.required_docs.join(', ')}
                    </div>
                  </div>
                </div>

                <div className="border-2 border-dashed border-border rounded-lg p-8 text-center mb-4">
                  <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground mb-4">
                    Drag and drop files here or click to browse
                  </p>

                  <input
                    id="capex-upload"
                    type="file"
                    multiple
                    className="hidden"
                    aria-label="Upload required documents"
                    onChange={() => handleRealUpload(c.required_docs || [])}
                  />
                  <label htmlFor="capex-upload">
                    <Button variant="outline" disabled={busy}>
                      Select Files
                    </Button>
                  </label>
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
            );
          }

          if (c.type === 'autofill_suggestions') {
            const s = c.suggestions || {};
            const fields = Object.keys(s);
            return (
              <Card key={i} className="p-6 bg-card text-card-foreground">
                <div className="font-medium text-lg mb-4">Smart Autofill Suggestions</div>

                <div className="bg-muted rounded-lg p-4 space-y-3">
                  {fields.map((k) => (
                    <div key={k} className="flex justify-between items-start">
                      <span className="text-muted-foreground capitalize">
                        {k.replace(/_/g, ' ')}:
                      </span>
                      <span className="font-medium text-right max-w-md">
                        {Array.isArray((s as any)[k])
                          ? (s as any)[k].join(', ')
                          : k === 'budget_requested' && typeof (s as any)[k] === 'number'
                            ? `$${(s as any)[k].toLocaleString()}`
                            : String((s as any)[k])}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex gap-3">
                  <Button
                    onClick={() => doAction('apply_autofill', { fields, suggestions: s })}
                    disabled={busy}
                  >
                    Apply All Suggestions
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => doAction('apply_autofill', { fields: [], suggestions: {} })}
                    disabled={busy}
                  >
                    Skip
                  </Button>
                </div>
              </Card>
            );
          }

          if (c.type === 'summary_card') {
            return (
              <Card key={i} className="p-6 bg-card text-card-foreground">
                <div className="font-semibold text-lg mb-4">Review Your Proposal</div>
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
            );
          }

          return null;
        })}

        {/* Scroll anchor */}
        <div ref={scrollRef} />
      </div>

      {/* free-text input at the bottom */}
      <div className="flex gap-2 mt-auto">
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={getPlaceholder()}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              sendText();
            }
          }}
          disabled={busy}
        />
        <Button onClick={sendText} disabled={busy}>
          {busy ? 'Processing...' : 'Send'}
        </Button>
      </div>
    </div>
  );
}
