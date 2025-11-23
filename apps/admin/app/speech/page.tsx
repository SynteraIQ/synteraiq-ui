'use client';

import { useState, useEffect } from 'react';
import { SpeechToText } from './SpeechToText/SpeechToText';
import { VoiceRecordingDialog } from '@/src/features/platform/chat/ui/VoiceRecordingDialog';
import { VoiceInputBar } from '@/src/features/platform/chat/ui/VoiceInputBar';
import { Button, useSpeechToText } from '@synteraiq/design-system';
import { Mic, MicOff, Send, Copy, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@synteraiq/design-system';

/**
 * Speech-to-Text Test Page
 *
 * A test page for demonstrating and testing speech-to-text functionality
 * using the Web Speech API via react-speech-recognition.
 */
export default function SpeechPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogTranscript, setDialogTranscript] = useState('');

  // Voice Input Bar Demo state
  const [isListening, setIsListening] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<string[]>([]);

  // Speech-to-text hook for voice input bar
  const {
    transcript,
    startListening,
    stopListening,
    selectedLanguage,
    updateLanguage,
    languages,
    resetTranscript,
  } = useSpeechToText();

  // Auto-update message from transcript
  useEffect(() => {
    if (transcript && isListening) {
      setMessage(transcript);
    }
  }, [transcript, isListening]);

  // Handle mic button click
  const handleMicClick = () => {
    if (isListening) {
      stopListening();
      setIsListening(false);
    } else {
      startListening();
      setIsListening(true);
    }
  };

  // Handle send message
  const handleSend = () => {
    if (message.trim()) {
      setMessages([...messages, message]);
      setMessage('');
      resetTranscript();
      if (isListening) {
        stopListening();
        setIsListening(false);
      }
    }
  };

  // Handle copy transcript to clipboard
  const handleCopyDialogTranscript = async () => {
    if (!dialogTranscript) {
      toast.error('No transcript to copy');
      return;
    }

    try {
      await navigator.clipboard.writeText(dialogTranscript);
      toast.success('Transcript copied to clipboard');
    } catch (error) {
      toast.error('Failed to copy transcript');
    }
  };

  // Handle clear transcript
  const handleClearDialogTranscript = () => {
    setDialogTranscript('');
    toast.success('Transcript cleared');
  };

  return (
    <div className="px-4 py-6 space-y-6 max-w-7xl mx-auto">


      {/* Section 2: Compact Dialog Demo */}
      <div className="space-y-3 max-w-4xl mx-auto">
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-1">
            Compact Voice Dialog
          </h2>
          <p className="text-xs text-muted-foreground mb-3">
            A movable, compact dialog for quick voice recording. Ideal for chat interfaces and forms.
            Draggable on desktop, fixed bottom sheet on mobile.
          </p>
        </div>

        {/* Demo Card */}
        <div className="bg-card border border-border rounded-lg p-4 space-y-4">
          {/* Trigger Button */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground mb-0.5">
                Open Voice Dialog
              </p>
              <p className="text-xs text-muted-foreground">
                Click to open the compact recording dialog
              </p>
            </div>
            <Button
              onClick={() => setDialogOpen(true)}
              variant="default"
              size="sm"
              className="gap-2"
            >
              <Mic className="h-4 w-4" />
              Record
            </Button>
          </div>

          {/* Transcript Display */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">Dialog Transcript</h3>
              <div className="flex items-center gap-2">
                <Button
                  onClick={handleCopyDialogTranscript}
                  variant="ghost"
                  size="sm"
                  disabled={!dialogTranscript}
                  className="gap-2 h-8"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </Button>
                <Button
                  onClick={handleClearDialogTranscript}
                  variant="ghost"
                  size="sm"
                  disabled={!dialogTranscript}
                  className="gap-2 h-8"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear
                </Button>
              </div>
            </div>

            <div className="min-h-[120px] max-h-[200px] overflow-y-auto bg-muted/30 rounded-lg p-4">
              {dialogTranscript ? (
                <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                  {dialogTranscript}
                </p>
              ) : (
                <div className="flex items-center justify-center h-[120px]">
                  <p className="text-sm text-muted-foreground text-center">
                    No transcript yet...
                    <br />
                    <span className="text-xs">Click "Record" to begin</span>
                  </p>
                </div>
              )}
            </div>

            {/* Character count */}
            {dialogTranscript && (
              <div className="text-xs text-muted-foreground text-right">
                {dialogTranscript.length} characters
              </div>
            )}
          </div>

          {/* Info */}
          <div className="bg-accent/50 border border-accent rounded-lg p-3">
            <p className="text-xs text-accent-foreground">
              <strong>Note:</strong> The dialog is draggable on desktop (≥768px) and appears as a fixed bottom sheet on mobile.
              Your selected language is automatically saved to localStorage for future sessions.
            </p>
          </div>
        </div>
      </div>

      {/* Voice Recording Dialog */}
      <VoiceRecordingDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onTranscriptChange={setDialogTranscript}
        onReset={handleClearDialogTranscript}
      />

      {/* Divider */}
      <div className="max-w-4xl mx-auto">
        <div className="border-t border-border" />
      </div>

      {/* Section 3: Voice Input Bar Demo */}
      <div className="space-y-3 max-w-4xl mx-auto">
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-1">
            Voice Input Bar Demo
          </h2>
          <p className="text-xs text-muted-foreground mb-3">
            A compact voice input bar that appears above the input field when recording.
            Click the mic button to start voice input, and it will update the message in real-time.
          </p>
        </div>

        {/* Chat Demo Card */}
        <div className="bg-card border border-border rounded-lg p-4 space-y-4">
          {/* Messages Display */}
          <div className="min-h-[200px] max-h-[300px] overflow-y-auto space-y-2">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-[200px]">
                <p className="text-sm text-muted-foreground text-center">
                  No messages yet...
                  <br />
                  <span className="text-xs">Try sending a message using voice or text!</span>
                </p>
              </div>
            ) : (
              messages.map((msg, i) => (
                <div key={i} className="bg-muted/30 rounded-lg p-3">
                  <p className="text-sm text-foreground">{msg}</p>
                </div>
              ))
            )}
          </div>

          {/* Input Area with Voice Bar */}
          <div className="relative">
            {/* Voice Input Bar - shows when listening */}
            <VoiceInputBar
              isListening={isListening}
              language={selectedLanguage}
              languages={languages}
              onLanguageChange={updateLanguage}
              onClose={() => {
                stopListening();
                setIsListening(false);
              }}
            />

            {/* Input Field */}
            <div
              className={cn(
                'flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-2',
                isListening && 'rounded-t-none border-t-0'
              )}
            >
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Type a message..."
                className="flex-1 bg-transparent outline-none text-sm"
              />
              <button
                onClick={handleMicClick}
                className={cn(
                  'p-1.5 rounded-md transition-colors',
                  isListening
                    ? 'bg-destructive text-destructive-foreground'
                    : 'hover:bg-muted'
                )}
                aria-label={isListening ? 'Stop recording' : 'Start recording'}
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
              <button
                onClick={handleSend}
                disabled={!message.trim()}
                className="p-1.5 rounded-md hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Clear Messages Button */}
          {messages.length > 0 && (
            <div className="flex justify-end">
              <Button
                onClick={() => setMessages([])}
                variant="ghost"
                size="sm"
                className="gap-2 h-8"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear Messages
              </Button>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="bg-accent/50 border border-accent rounded-lg p-3">
          <p className="text-xs text-accent-foreground">
            <strong>How it works:</strong> Click the microphone button to start voice input.
            The voice bar appears above the input field showing the listening status and language selector.
            Your speech is transcribed in real-time into the input field.
            Click stop or send to complete the message.
          </p>
        </div>
      </div>
    </div>
  );
}
