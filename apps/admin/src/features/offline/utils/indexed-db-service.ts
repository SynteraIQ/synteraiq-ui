/**
 * IndexedDB service for managing offline chat storage
 */

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citations?: any[];
  follow_up_questions?: string[];
}

export interface ChatHistory {
  id: string;
  title: string;
  messages: ChatMessage[];
  timestamp: string;
  topics?: string[];
  lastModified: string;
}

export interface CachedResponse {
  question: string;
  answer: string;
  timestamp: string;
  documentIds?: string[];
  topics?: string[];
}

class IndexedDBService {
  private dbName = 'SegsOfflineDB';
  private version = 1;
  private db: IDBDatabase | null = null;

  // Store names
  private readonly CHAT_STORE = 'chatHistories';
  private readonly RESPONSE_STORE = 'cachedResponses';
  private readonly SETTINGS_STORE = 'settings';

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => {
        console.error('Failed to open IndexedDB:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create chat histories store
        if (!db.objectStoreNames.contains(this.CHAT_STORE)) {
          const chatStore = db.createObjectStore(this.CHAT_STORE, { keyPath: 'id' });
          chatStore.createIndex('timestamp', 'timestamp');
          chatStore.createIndex('lastModified', 'lastModified');
        }

        // Create cached responses store
        if (!db.objectStoreNames.contains(this.RESPONSE_STORE)) {
          const responseStore = db.createObjectStore(this.RESPONSE_STORE, {
            keyPath: 'question'
          });
          responseStore.createIndex('timestamp', 'timestamp');
          responseStore.createIndex('topics', 'topics', { multiEntry: true });
        }

        // Create settings store
        if (!db.objectStoreNames.contains(this.SETTINGS_STORE)) {
          db.createObjectStore(this.SETTINGS_STORE, { keyPath: 'key' });
        }
      };
    });
  }

  // Chat History Methods
  async saveChatHistory(chat: ChatHistory): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.CHAT_STORE], 'readwrite');
      const store = transaction.objectStore(this.CHAT_STORE);

      chat.lastModified = new Date().toISOString();
      const request = store.put(chat);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getChatHistory(id: string): Promise<ChatHistory | null> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.CHAT_STORE], 'readonly');
      const store = transaction.objectStore(this.CHAT_STORE);
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async getAllChatHistories(): Promise<ChatHistory[]> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.CHAT_STORE], 'readonly');
      const store = transaction.objectStore(this.CHAT_STORE);
      const index = store.index('lastModified');
      const request = index.openCursor(null, 'prev'); // Sort by most recent

      const histories: ChatHistory[] = [];

      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result;
        if (cursor) {
          histories.push(cursor.value);
          cursor.continue();
        } else {
          resolve(histories);
        }
      };

      request.onerror = () => reject(request.error);
    });
  }

  async deleteChatHistory(id: string): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.CHAT_STORE], 'readwrite');
      const store = transaction.objectStore(this.CHAT_STORE);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // Cached Response Methods
  async saveCachedResponse(response: CachedResponse): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.RESPONSE_STORE], 'readwrite');
      const store = transaction.objectStore(this.RESPONSE_STORE);
      const request = store.put(response);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getCachedResponse(question: string): Promise<CachedResponse | null> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.RESPONSE_STORE], 'readonly');
      const store = transaction.objectStore(this.RESPONSE_STORE);
      const request = store.get(question);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async searchCachedResponses(searchTerm: string): Promise<CachedResponse[]> {
    if (!this.db) await this.init();

    const allResponses = await this.getAllCachedResponses();
    const searchLower = searchTerm.toLowerCase();

    return allResponses.filter(response =>
      response.question.toLowerCase().includes(searchLower) ||
      response.answer.toLowerCase().includes(searchLower)
    );
  }

  async getAllCachedResponses(): Promise<CachedResponse[]> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.RESPONSE_STORE], 'readonly');
      const store = transaction.objectStore(this.RESPONSE_STORE);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  // Storage Management
  async getStorageSize(): Promise<number> {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      const estimate = await navigator.storage.estimate();
      return estimate.usage || 0;
    }
    return 0;
  }

  async clearOldData(daysToKeep: number = 30): Promise<void> {
    if (!this.db) await this.init();

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
    const cutoffISO = cutoffDate.toISOString();

    // Clear old chat histories
    const histories = await this.getAllChatHistories();
    for (const history of histories) {
      if (history.lastModified < cutoffISO) {
        await this.deleteChatHistory(history.id);
      }
    }

    // Clear old cached responses
    const responses = await this.getAllCachedResponses();
    for (const response of responses) {
      if (response.timestamp < cutoffISO) {
        await this.deleteCachedResponse(response.question);
      }
    }
  }

  async deleteCachedResponse(question: string): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.RESPONSE_STORE], 'readwrite');
      const store = transaction.objectStore(this.RESPONSE_STORE);
      const request = store.delete(question);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // Settings Methods
  async saveSetting(key: string, value: any): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.SETTINGS_STORE], 'readwrite');
      const store = transaction.objectStore(this.SETTINGS_STORE);
      const request = store.put({ key, value });

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getSetting(key: string): Promise<any> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.SETTINGS_STORE], 'readonly');
      const store = transaction.objectStore(this.SETTINGS_STORE);
      const request = store.get(key);

      request.onsuccess = () => resolve(request.result?.value || null);
      request.onerror = () => reject(request.error);
    });
  }

  async clearAllData(): Promise<void> {
    if (!this.db) await this.init();

    const transaction = this.db!.transaction(
      [this.CHAT_STORE, this.RESPONSE_STORE, this.SETTINGS_STORE],
      'readwrite'
    );

    await Promise.all([
      transaction.objectStore(this.CHAT_STORE).clear(),
      transaction.objectStore(this.RESPONSE_STORE).clear(),
      transaction.objectStore(this.SETTINGS_STORE).clear()
    ]);
  }
}

// Export singleton instance
export const indexedDBService = new IndexedDBService();