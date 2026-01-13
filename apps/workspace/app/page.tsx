'use client';

import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';

export default function HomePage() {
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = '52px';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [message]);

  const handleSend = () => {
    if (!message.trim()) return;
    // TODO: Implement chat functionality
    console.log('Sending message:', message);
    setMessage('');
    if (textareaRef.current) {
      textareaRef.current.style.height = '52px';
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 pb-8 overflow-y-auto">
        <div className="w-full max-w-3xl flex flex-col items-center">
          {/* Welcome Message */}
          <div className="text-center mb-12 mt-8">
            <h1 className="text-4xl font-light text-gray-900 mb-3">
              How can I help you today?
            </h1>
          </div>

          {/* Chat Input Container */}
          <div className="w-full max-w-2xl">
            <div className="relative">
              <textarea
                ref={textareaRef}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Message SynteraIQ..."
                className="w-full min-h-[52px] max-h-[200px] px-4 py-3 pr-12 text-base border border-gray-300 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm overflow-y-auto"
                rows={1}
              />
              <button
                onClick={handleSend}
                disabled={!message.trim()}
                className="absolute right-2 bottom-2 p-2 rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                aria-label="Send message"
              >
                <Send className="h-5 w-5 text-gray-600" />
              </button>
            </div>
            
            <p className="text-xs text-gray-500 text-center mt-3">
              SynteraIQ can make mistakes. Check important info.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
