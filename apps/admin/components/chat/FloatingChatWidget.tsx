'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import ChatInterface from './ChatInterface';
import { MessageSquare, X } from 'lucide-react';

export default function FloatingChatWidget() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  
  // Hide chat widget on authentication pages
  const isAuthPage = pathname?.startsWith('/auth/') || pathname === '/logout';
  
  if (isAuthPage) {
    return null;
  }

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setOpen(true)}
        className="fixed z-50 bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg p-4 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-blue-400"
        style={{ display: open ? 'none' : 'flex' }}
        aria-label="Open Chat"
      >
        <MessageSquare className="h-6 w-6" />
      </button>

      {/* Floating Chat Panel */}
      {open && (
        <div className="fixed z-50 bottom-6 right-6 w-full max-w-md bg-white border border-gray-200 rounded-xl shadow-2xl flex flex-col h-[70vh]">
          <div className="flex items-center justify-between p-3 border-b border-gray-100 bg-gray-50 rounded-t-xl">
            <span className="font-semibold text-gray-900">AI Assistant</span>
            <button
              onClick={() => setOpen(false)}
              className="text-gray-400 hover:text-gray-700 p-1 rounded focus:outline-none"
              aria-label="Close Chat"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 min-h-0">
            <ChatInterface className="h-full" />
          </div>
        </div>
      )}
    </>
  );
} 