'use client';

import { Button } from '@synteraiq/design-system';
import { Plus } from 'lucide-react';

interface NewChatButtonProps {
  onClick: () => void;
  collapsed?: boolean;
}

export function NewChatButton({ onClick, collapsed = false }: NewChatButtonProps) {
  if (collapsed) {
    return (
      <Button
        variant="ghost"
        size="icon"
        onClick={onClick}
        className="h-9 w-9 rounded-lg border border-gray-700 hover:bg-gray-800 text-gray-300 hover:text-white"
        title="New Chat"
      >
        <Plus className="h-4 w-4" />
      </Button>
    );
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={onClick}
      className="w-full justify-start h-9 border-gray-700 hover:bg-gray-800 text-gray-300 hover:text-white bg-transparent"
    >
      <Plus className="h-4 w-4 mr-2" />
      New chat
    </Button>
  );
}

