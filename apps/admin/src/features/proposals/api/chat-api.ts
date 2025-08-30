/**
 * API functions for CapEx Chat System
 * Extracted from useCapexChat.ts for better separation of concerns
 */

import { CHAT_CONFIG } from './chat-types';

export const chatAPI = {
  /**
   * Submit user message to chat backend
   */
  async submitMessage(args: {
    message: string;
    state?: { [key: string]: any };
    user_context?: {
      user_id?: string;
      department?: string;
      role?: string;
      name?: string;
    };
  }): Promise<any> {
    if (CHAT_CONFIG.USE_MOCK) {
      // Mock response for development
      await new Promise(resolve => setTimeout(resolve, 500));
      return {
        success: true,
        message: 'Message received',
        data: args
      };
    }

    const response = await fetch(`${CHAT_CONFIG.API_BASE}/capex/chat/turn`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(args),
    });

    if (!response.ok) {
      throw new Error(`Chat API error: ${response.status}`);
    }

    return response.json();
  },

  /**
   * Execute chat action (button clicks, form submissions, etc.)
   */
  async executeAction(args: {
    action: string;
    data?: { [key: string]: any };
    state?: { [key: string]: any };
    user_context?: {
      user_id?: string;
      department?: string;
      role?: string;
      name?: string;
    };
  }): Promise<any> {
    if (CHAT_CONFIG.USE_MOCK) {
      // Mock response for development
      await new Promise(resolve => setTimeout(resolve, 300));
      return {
        success: true,
        action: args.action,
        data: args.data
      };
    }

    const response = await fetch(`${CHAT_CONFIG.API_BASE}/capex/chat/action`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(args),
    });

    if (!response.ok) {
      throw new Error(`Chat Action API error: ${response.status}`);
    }

    return response.json();
  },

  /**
   * Upload file for processing
   */
  async uploadFile(file: File, context?: { [key: string]: any }): Promise<any> {
    if (CHAT_CONFIG.USE_MOCK) {
      // Mock file upload for development
      await new Promise(resolve => setTimeout(resolve, 1000));
      return {
        success: true,
        filename: file.name,
        size: file.size,
        processed: true
      };
    }

    const formData = new FormData();
    formData.append('file', file);
    if (context) {
      formData.append('context', JSON.stringify(context));
    }

    const response = await fetch(`${CHAT_CONFIG.API_BASE}/capex/chat/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`File upload error: ${response.status}`);
    }

    return response.json();
  },

  /**
   * Get chat session history
   */
  async getSessionHistory(sessionId: string): Promise<any> {
    if (CHAT_CONFIG.USE_MOCK) {
      // Mock session history for development
      return {
        sessionId,
        messages: [],
        state: {}
      };
    }

    const response = await fetch(`${CHAT_CONFIG.API_BASE}/capex/chat/session/${sessionId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Session history error: ${response.status}`);
    }

    return response.json();
  }
};