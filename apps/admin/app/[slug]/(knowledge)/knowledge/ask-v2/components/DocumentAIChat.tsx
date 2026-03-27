'use client';

import { useState, useRef, useEffect } from 'react';
import { Button, Input, getErrorMessage, Badge } from '@synteraiq/design-system';
import { Send, Loader2, Trash2, MessageCircle } from 'lucide-react';
import { useMutateAskDocuments } from '@/src/features/platform/knowledge/api/useMutateAskQuestion';
import { toast } from 'sonner';

export interface DocumentQuickAction {
  id: string;
  label: string;
  userPrompt: string;
}

interface Citation {
  chunk_id: string;
  text_snippet: string;
  page?: number;
  section?: string;
  knowledge_item_id: string;
  similarity_score: number;
  source_number: number;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citations?: Citation[];
  follow_up_questions?: string[];
}

export interface DocumentAIChatProps {
  documentId: string;
  documentTitle: string;
  documentSummary?: string;
  documentType: string;
  pageCount?: number;
  fileSize?: string;
  onPageNavigate: (pageNumber: number, textSnippet?: string) => void;
  quickActions: DocumentQuickAction[];
}

export function DocumentAIChat({
  documentId,
  documentTitle,
  documentSummary,
  documentType,
  pageCount,
  fileSize,
  onPageNavigate,
  quickActions,
}: DocumentAIChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [followUpQuestions, setFollowUpQuestions] = useState<string[]>([]);
  const [chatSessionId, setChatSessionId] = useState<string | null>(null);
  const [retrievalMode, setRetrievalMode] = useState<'vector' | 'graph'>('vector');
  const scrollRef = useRef<HTMLDivElement>(null);
  const askMutation = useMutateAskDocuments();

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (text?: string) => {
    const textToSend = (text ?? inputValue).trim();
    if (!textToSend || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setFollowUpQuestions([]);
    setIsLoading(true);

    try {
      const response = await askMutation.mutateAsync({
        question: textToSend,
        document_ids: [documentId],
        context: {
          user_role: 'user',
          current_task: 'document_review',
          document_id: documentId,
        },
        max_results: 5,
        chat_session_id: chatSessionId,
        retrieval_mode: retrievalMode,
      });

      if (response.chat_session_id) {
        setChatSessionId(response.chat_session_id);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: response.answer,
          timestamp: new Date().toISOString(),
          citations: response.citations,
          follow_up_questions: response.follow_up_questions,
        },
      ]);
      setFollowUpQuestions(response.follow_up_questions || []);
    } catch (error) {
      const message = getErrorMessage(error, 'Sorry, I encountered an error. Please try again.');
      toast.error(message);
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: 'assistant',
          content: message,
          timestamp: new Date().toISOString(),
        },
      ]);
      setFollowUpQuestions([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setInputValue('');
    setFollowUpQuestions([]);
    setChatSessionId(null);
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex-shrink-0 px-4 py-3 border-b space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold truncate">{documentTitle}</h2>
            {documentSummary ? (
              <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{documentSummary}</p>
            ) : null}
            <div className="flex flex-wrap gap-1 mt-2 items-center">
              <span className="text-[10px] text-muted-foreground mr-1">Answer mode</span>
              <Button
                type="button"
                variant={retrievalMode === 'vector' ? 'secondary' : 'ghost'}
                size="sm"
                className="h-6 text-[10px] px-2"
                onClick={() => setRetrievalMode('vector')}
              >
                RAG
              </Button>
              <Button
                type="button"
                variant={retrievalMode === 'graph' ? 'secondary' : 'ghost'}
                size="sm"
                className="h-6 text-[10px] px-2"
                onClick={() => setRetrievalMode('graph')}
              >
                Graph
              </Button>
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              <Badge variant="secondary" className="text-xs">
                {documentType}
              </Badge>
              {pageCount != null ? (
                <Badge variant="outline" className="text-xs">
                  {pageCount} pages
                </Badge>
              ) : null}
              {fileSize ? (
                <Badge variant="outline" className="text-xs">
                  {fileSize}
                </Badge>
              ) : null}
            </div>
          </div>
          <Button type="button" variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={clearChat} title="Clear chat">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {quickActions.map((a) => (
            <Button key={a.id} type="button" variant="outline" size="sm" className="h-7 text-xs" onClick={() => void handleSend(a.userPrompt)}>
              {a.label}
            </Button>
          ))}
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 min-h-0">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-2">
            <MessageCircle className="h-10 w-10 text-primary/30 mb-2" />
            <p className="text-sm text-muted-foreground">Ask questions about this document</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm">Answers use retrieval over this file. Citations can jump the viewer to a page.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                  <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                  {m.role === 'assistant' && m.citations && m.citations.length > 0 ? (
                    <div className="mt-2 pt-2 border-t border-border/50 space-y-1">
                      <p className="text-xs font-medium text-muted-foreground">Sources</p>
                      {m.citations.map((c, i) => (
                        <button
                          key={`${c.chunk_id}-${i}`}
                          type="button"
                          className="block w-full text-left text-xs text-primary hover:underline"
                          onClick={() => {
                            if (c.page != null) {
                              onPageNavigate(c.page, c.text_snippet);
                            }
                          }}
                        >
                          {c.page != null ? `Page ${c.page}` : 'Reference'}
                          {c.text_snippet ? `: ${c.text_snippet.slice(0, 80)}${c.text_snippet.length > 80 ? '…' : ''}` : ''}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
            {isLoading ? (
              <div className="flex justify-start">
                <div className="bg-muted rounded-lg px-3 py-2 flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Thinking…
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>

      {followUpQuestions.length > 0 ? (
        <div className="flex-shrink-0 px-4 py-2 border-t flex flex-wrap gap-1.5">
          {followUpQuestions.slice(0, 4).map((q, i) => (
            <Button key={i} type="button" variant="secondary" size="sm" className="h-7 text-xs" onClick={() => void handleSend(q)}>
              {q.length > 60 ? `${q.slice(0, 60)}…` : q}
            </Button>
          ))}
        </div>
      ) : null}

      <div className="flex-shrink-0 p-3 border-t flex gap-2">
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about this document…"
          className="flex-1"
          disabled={isLoading}
        />
        <Button type="button" onClick={() => void handleSend()} disabled={!inputValue.trim() || isLoading} size="default">
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
