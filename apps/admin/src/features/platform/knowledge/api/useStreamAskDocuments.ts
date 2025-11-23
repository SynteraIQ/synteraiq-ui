import { useState, useCallback } from 'react';
import { getErrorMessage } from '@synteraiq/design-system';
import * as authUtils from '@/src/features/platform/auth/utils/auth-utils';
import { env } from '@/src/features/platform/common/config/env';

interface AskDocumentsStreamRequest {
  question: string;
  document_ids: string[];
  manual_ids?: string[];
  context?: Record<string, any>;
  max_results?: number;
  chat_session_id?: string | null;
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

interface StreamChunk {
  type: 'token' | 'citations' | 'metadata' | 'done' | 'error' | 'session_id';
  content?: string;
  citations?: Citation[];
  data?: {
    confidence?: number;
    context_chunks_used?: number;
    total_chunks_retrieved?: number;
    follow_up_questions?: string[];
  };
  message?: string;
  session_id?: string;
}

interface UseStreamAskDocumentsResult {
  streamAsk: (
    request: AskDocumentsStreamRequest,
    onToken: (token: string) => void,
    onComplete: (data: {
      answer: string;
      citations: Citation[];
      metadata: any;
      session_id?: string;
    }) => void,
    onError: (error: string) => void
  ) => Promise<void>;
  isStreaming: boolean;
  abort: () => void;
}

export function useStreamAskDocuments(): UseStreamAskDocumentsResult {
  const [isStreaming, setIsStreaming] = useState(false);
  const [abortController, setAbortController] = useState<AbortController | null>(null);

  const abort = useCallback(() => {
    if (abortController) {
      abortController.abort();
      setAbortController(null);
      setIsStreaming(false);
    }
  }, [abortController]);

  const streamAsk = useCallback(
    async (
      request: AskDocumentsStreamRequest,
      onToken: (token: string) => void,
      onComplete: (data: {
        answer: string;
        citations: Citation[];
        metadata: any;
        session_id?: string;
      }) => void,
      onError: (error: string) => void
    ) => {
      const controller = new AbortController();
      setAbortController(controller);
      setIsStreaming(true);

      let fullAnswer = '';
      let citations: Citation[] = [];
      let metadata: any = {};
      let sessionId: string | undefined;

      try {
        // Get authentication token
        let token = authUtils.getAccessToken();
        
        if (!token) {
          throw new Error('Authentication required. Please log in.');
        }
        
        const response = await fetch(`${env.API_URL}/knowledge/qa/ask-documents-stream`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            'Accept': 'text/event-stream',
            'Cache-Control': 'no-cache',
          },
          body: JSON.stringify({
            question: request.question,
            document_ids: request.document_ids,
            manual_ids: request.manual_ids || [],
            context: request.context || {},
            max_results: request.max_results || 5,
            chat_session_id: request.chat_session_id ?? null,
          }),
          signal: controller.signal,
          // @ts-ignore - This ensures no buffering in fetch
          cache: 'no-store',
        });

        if (!response.ok) {
          // Handle 401 Unauthorized - try refreshing token
          if (response.status === 401) {
            const user = await authUtils.refreshAuth();
            if (user) {
              token = authUtils.getAccessToken();
              // Retry the request with new token
              const retryResponse = await fetch(`${env.API_URL}/knowledge/qa/ask-documents-stream`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                  question: request.question,
                  document_ids: request.document_ids,
                  manual_ids: request.manual_ids || [],
                  context: request.context || {},
                  max_results: request.max_results || 5,
                  chat_session_id: request.chat_session_id ?? null,
                }),
                signal: controller.signal,
              });
              
              if (!retryResponse.ok) {
                throw new Error(`HTTP ${retryResponse.status}: ${retryResponse.statusText}`);
              }
              
              // Continue with retry response
              if (!retryResponse.body) {
                throw new Error('Response body is null');
              }
              
              // Process the retry response body
              const reader = retryResponse.body.getReader();
              const decoder = new TextDecoder();
              let buffer = '';

              while (true) {
                const { done, value } = await reader.read();
                
                if (done) {
                  break;
                }

                // Decode the chunk
                buffer += decoder.decode(value, { stream: true });

                // Process complete SSE messages
                const lines = buffer.split('\n');
                buffer = lines.pop() || ''; // Keep incomplete line in buffer

                for (const line of lines) {
                  if (line.startsWith('data: ')) {
                    const dataStr = line.slice(6); // Remove 'data: ' prefix
                    
                    try {
                      const chunk: StreamChunk = JSON.parse(dataStr);

                      switch (chunk.type) {
                        case 'session_id':
                          if (chunk.session_id) {
                            sessionId = chunk.session_id;
                          }
                          break;

                        case 'token':
                          if (chunk.content) {
                            fullAnswer += chunk.content;
                            onToken(chunk.content);
                          }
                          break;

                        case 'citations':
                          if (chunk.citations) {
                            citations = chunk.citations;
                          }
                          break;

                        case 'metadata':
                          if (chunk.data) {
                            metadata = chunk.data;
                          }
                          break;

                        case 'done':
                          if (chunk.session_id) {
                            sessionId = chunk.session_id;
                          }
                          break;

                        case 'error':
                          throw new Error(chunk.message || 'Unknown error occurred');
                      }
                    } catch (e) {
                      console.error('Error parsing SSE chunk:', e, 'Line:', dataStr);
                    }
                  }
                }
              }

              // Stream complete
              setIsStreaming(false);
              setAbortController(null);
              
              onComplete({
                answer: fullAnswer,
                citations,
                metadata,
                session_id: sessionId,
              });
              
              return;
            } else {
              throw new Error('Authentication required. Please log in again.');
            }
          }
          
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        if (!response.body) {
          throw new Error('Response body is null');
        }

        // Create a reader for the SSE stream
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          
          if (done) {
            break;
          }

          // Decode the chunk
          buffer += decoder.decode(value, { stream: true });

          // Process complete SSE messages
          const lines = buffer.split('\n');
          buffer = lines.pop() || ''; // Keep incomplete line in buffer

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const dataStr = line.slice(6); // Remove 'data: ' prefix
              
              try {
                const chunk: StreamChunk = JSON.parse(dataStr);

                switch (chunk.type) {
                  case 'session_id':
                    if (chunk.session_id) {
                      sessionId = chunk.session_id;
                    }
                    break;

                  case 'token':
                    if (chunk.content) {
                      fullAnswer += chunk.content;
                      onToken(chunk.content);
                    }
                    break;

                  case 'citations':
                    if (chunk.citations) {
                      citations = chunk.citations;
                    }
                    break;

                  case 'metadata':
                    if (chunk.data) {
                      metadata = chunk.data;
                    }
                    break;

                  case 'done':
                    if (chunk.session_id) {
                      sessionId = chunk.session_id;
                    }
                    break;

                  case 'error':
                    throw new Error(chunk.message || 'Unknown error occurred');
                }
              } catch (e) {
                console.error('Error parsing SSE chunk:', e, 'Line:', dataStr);
              }
            }
          }
        }

        // Stream complete
        setIsStreaming(false);
        setAbortController(null);
        
        onComplete({
          answer: fullAnswer,
          citations,
          metadata,
          session_id: sessionId,
        });

      } catch (error: any) {
        setIsStreaming(false);
        setAbortController(null);

        if (error.name === 'AbortError') {
          onError('Request was cancelled');
        } else {
          const errorMessage = getErrorMessage(
            error,
            'Sorry, I encountered an error. Please try again.'
          );
          onError(errorMessage);
        }
      }
    },
    []
  );

  return {
    streamAsk,
    isStreaming,
    abort,
  };
}

