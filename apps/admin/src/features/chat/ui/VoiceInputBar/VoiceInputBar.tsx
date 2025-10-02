'use client';

import { Select } from '@synteraiq/design-system';
import { ChevronLeft, X } from 'lucide-react';
import { VoiceInputBarProps } from './voice-input-bar.types';

/**
 * Voice Input Bar Component
 *
 * A compact bar that displays above an input field when voice recording is active.
 * Shows listening status, language selector, and close button.
 */
export function VoiceInputBar({
  isListening,
  language,
  languages,
  onLanguageChange,
  onClose,
}: VoiceInputBarProps) {
  // Don't render if not listening
  if (!isListening) return null;

  return (
    <div className="bg-card border border-border border-b-0 rounded-t-lg px-3 py-2 flex items-center justify-between">
      {/* Left: Back button + Status text + Pulse indicator */}
      <div className="flex items-center gap-2">
        <button
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Stop recording"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <span className="text-sm text-foreground font-medium">Listening...</span>
        <div className="h-2 w-2 bg-destructive rounded-full animate-pulse" />
      </div>

      {/* Right: Language selector + Close button */}
      <div className="flex items-center gap-2">
        <Select
          options={languages}
          value={language}
          onValueChange={onLanguageChange}
          size="sm"
          placeholder="Language"
        />
        <button
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
