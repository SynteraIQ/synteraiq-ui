'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Button, Card, Input } from '@synteraiq/design-system';
import { Progress } from '@synteraiq/design-system/shadcn/progress';
import { Upload } from 'lucide-react';
import { useChat } from '@synteraiq/design-system/components/ai-chat/ChatProvider';
import { useChatTurn, useChatAction } from '../../../../shared/fetch/capex/useCapexChat';
import { useCapexUpload } from '../../../../shared/fetch/capex/useCapexUpload';

type UiComponent =
  | { type: 'project_picker'; options: { id: string; label: string }[] }
  | { type: 'request_upload'; required_docs: string[] }
  | { type: 'autofill_suggestions'; suggestions: { title?: string; vendor_list?: string[]; budget_requested?: number; justification?: string } }
  | { type: 'summary_card' };

export default function CapexConversation() {
  const { appendMessage } = useChat();
  const [sessionId] = useState(() => crypto.randomUUID());
  const [inputValue, setInputValue] = useState('');
  const [components, setComponents] = useState<UiComponent[]>([]);
  const [stateSnapshot, setStateSnapshot] = useState<any>(null);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const [localMessages, setLocalMessages] = useState<Array<{role: string; content: string}>>([]);
  const initializedRef = useRef(false);

  const chatTurn = useChatTurn();
  const chatAction = useChatAction();
  const capexUpload = useCapexUpload();

  async function handleResponse(resp: any) {
    // Store messages locally to display in this component
    if (resp?.messages?.length > 0) {
      setLocalMessages(prev => [...prev, ...resp.messages]);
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
    // Add user message to local display
    setLocalMessages(prev => [...prev, { role: 'user', content: t }]);
    try {
      setBusy(true);
      const resp = await chatTurn.mutateAsync({ session_id: sessionId, message: t });
      await handleResponse(resp);
    } catch (e: any) {
      setLocalMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `Request failed: ${e?.message ?? 'Unknown error'}` 
      }]);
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

  return (
    <div className="w-full h-full flex flex-col gap-4">
      {/* Messages and UI Components */}
      <div className="flex-1 space-y-4 overflow-y-auto">
        {/* Display local messages */}
        {localMessages.length > 0 && (
          <div className="space-y-2 mb-4">
            {localMessages.map((msg, idx) => (
              <div key={idx} className={`p-3 rounded-lg ${
                msg.role === 'user' 
                  ? 'bg-gray-100 ml-auto max-w-[80%]' 
                  : 'bg-blue-50 mr-auto max-w-[80%]'
              }`}>
                <p className="text-sm">{msg.content}</p>
              </div>
            ))}
          </div>
        )}
        
        {/* UI Components */}
        {components.map((c, i) => {
        if (c.type === 'project_picker') {
          return (
            <Card key={i} className="p-6 bg-card text-card-foreground">
              <div className="font-medium text-lg mb-4">Select a budgeted project</div>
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

        if (c.type === 'request_upload') {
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
                  onChange={() => handleRealUpload(c.required_docs)}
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
      </div>

      {/* free-text input at the bottom */}
      <div className="flex gap-2 mt-auto">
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
          disabled={busy}
        />
        <Button onClick={sendText} disabled={busy}>
          Send
        </Button>
      </div>
    </div>
  );
}
