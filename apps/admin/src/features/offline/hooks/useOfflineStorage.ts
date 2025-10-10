/**
 * Hook for managing offline storage and chat caching
 */

import { useState, useEffect, useCallback } from 'react';
import { indexedDBService, ChatHistory, ChatMessage, CachedResponse } from '../utils/indexed-db-service';

interface UseOfflineStorageReturn {
  // Chat History
  chatHistories: ChatHistory[];
  saveChatHistory: (chat: ChatHistory) => Promise<void>;
  getChatHistory: (id: string) => Promise<ChatHistory | null>;
  deleteChatHistory: (id: string) => Promise<void>;

  // Cached Responses
  saveCachedResponse: (question: string, answer: string, documentIds?: string[], topics?: string[]) => Promise<void>;
  getCachedResponse: (question: string) => Promise<CachedResponse | null>;
  searchCachedResponses: (searchTerm: string) => Promise<CachedResponse[]>;

  // Connection Status
  isOnline: boolean;
  connectionQuality: 'good' | 'slow' | 'offline';

  // Storage Management
  clearOldData: () => Promise<void>;
  storageSize: number;

  // Loading State
  isLoading: boolean;
  error: Error | null;
}

export function useOfflineStorage(): UseOfflineStorageReturn {
  const [chatHistories, setChatHistories] = useState<ChatHistory[]>([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [connectionQuality, setConnectionQuality] = useState<'good' | 'slow' | 'offline'>('good');
  const [storageSize, setStorageSize] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Initialize IndexedDB and load chat histories
  useEffect(() => {
    const initializeStorage = async () => {
      try {
        setIsLoading(true);
        await indexedDBService.init();
        const histories = await indexedDBService.getAllChatHistories();
        setChatHistories(histories);
        const size = await indexedDBService.getStorageSize();
        setStorageSize(size);
      } catch (err) {
        console.error('Failed to initialize offline storage:', err);
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeStorage();
  }, []);

  // Monitor connection status
  useEffect(() => {
    const updateOnlineStatus = () => {
      setIsOnline(navigator.onLine);
      if (!navigator.onLine) {
        setConnectionQuality('offline');
      } else {
        // Test connection speed with a small request
        testConnectionQuality();
      }
    };

    const testConnectionQuality = async () => {
      if (!navigator.onLine) {
        setConnectionQuality('offline');
        return;
      }

      try {
        const start = Date.now();
        const response = await fetch('/api/health', {
          method: 'HEAD',
          cache: 'no-cache'
        }).catch(() => null);

        const duration = Date.now() - start;

        if (!response) {
          setConnectionQuality('offline');
        } else if (duration < 1000) {
          setConnectionQuality('good');
        } else {
          setConnectionQuality('slow');
        }
      } catch {
        setConnectionQuality('slow');
      }
    };

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    // Test connection quality on mount
    testConnectionQuality();

    // Periodically test connection quality
    const interval = setInterval(testConnectionQuality, 30000); // Every 30 seconds

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
      clearInterval(interval);
    };
  }, []);

  // Save chat history
  const saveChatHistory = useCallback(async (chat: ChatHistory) => {
    try {
      await indexedDBService.saveChatHistory(chat);
      const histories = await indexedDBService.getAllChatHistories();
      setChatHistories(histories);
    } catch (err) {
      console.error('Failed to save chat history:', err);
      throw err;
    }
  }, []);

  // Get specific chat history
  const getChatHistory = useCallback(async (id: string) => {
    try {
      return await indexedDBService.getChatHistory(id);
    } catch (err) {
      console.error('Failed to get chat history:', err);
      return null;
    }
  }, []);

  // Delete chat history
  const deleteChatHistory = useCallback(async (id: string) => {
    try {
      await indexedDBService.deleteChatHistory(id);
      const histories = await indexedDBService.getAllChatHistories();
      setChatHistories(histories);
    } catch (err) {
      console.error('Failed to delete chat history:', err);
      throw err;
    }
  }, []);

  // Save cached response
  const saveCachedResponse = useCallback(async (
    question: string,
    answer: string,
    documentIds?: string[],
    topics?: string[]
  ) => {
    try {
      const response: CachedResponse = {
        question,
        answer,
        timestamp: new Date().toISOString(),
        documentIds,
        topics
      };
      await indexedDBService.saveCachedResponse(response);
    } catch (err) {
      console.error('Failed to save cached response:', err);
    }
  }, []);

  // Get cached response
  const getCachedResponse = useCallback(async (question: string) => {
    try {
      // First try exact match
      let response = await indexedDBService.getCachedResponse(question);

      // If no exact match and offline, try fuzzy search
      if (!response && !isOnline) {
        const searchResults = await indexedDBService.searchCachedResponses(question);
        if (searchResults.length > 0) {
          // Return the most recent matching result
          response = searchResults[0];
        }
      }

      return response;
    } catch (err) {
      console.error('Failed to get cached response:', err);
      return null;
    }
  }, [isOnline]);

  // Search cached responses
  const searchCachedResponses = useCallback(async (searchTerm: string) => {
    try {
      return await indexedDBService.searchCachedResponses(searchTerm);
    } catch (err) {
      console.error('Failed to search cached responses:', err);
      return [];
    }
  }, []);

  // Clear old data
  const clearOldData = useCallback(async () => {
    try {
      await indexedDBService.clearOldData(30); // Keep last 30 days
      const histories = await indexedDBService.getAllChatHistories();
      setChatHistories(histories);
      const size = await indexedDBService.getStorageSize();
      setStorageSize(size);
    } catch (err) {
      console.error('Failed to clear old data:', err);
    }
  }, []);

  return {
    // Chat History
    chatHistories,
    saveChatHistory,
    getChatHistory,
    deleteChatHistory,

    // Cached Responses
    saveCachedResponse,
    getCachedResponse,
    searchCachedResponses,

    // Connection Status
    isOnline,
    connectionQuality,

    // Storage Management
    clearOldData,
    storageSize,

    // Loading State
    isLoading,
    error
  };
}