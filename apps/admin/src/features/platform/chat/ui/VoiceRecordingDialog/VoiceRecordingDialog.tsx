'use client';

import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogPortal,
  DialogOverlay,
  Button,
  Select,
} from '@synteraiq/design-system';
import {
  Mic,
  MicOff,
  RotateCcw,
  GripVertical,
  Languages,
  AlertCircle,
} from 'lucide-react';
import { useVoiceRecordingDialog } from './use-voice-recording-dialog';
import { useDraggable } from './use-draggable';
import { VoiceRecordingDialogProps } from './voice-recording-dialog.types';

/**
 * Voice Recording Dialog Component
 *
 * A compact, draggable dialog for voice-to-text recording.
 * Features:
 * - Draggable everywhere (mobile and desktop)
 * - Language selection with localStorage persistence
 * - Play/pause recording controls
 * - Reset transcript
 * - Compact design without transcript preview
 */
export function VoiceRecordingDialog({
  open,
  onOpenChange,
  onTranscriptChange,
  onReset,
}: VoiceRecordingDialogProps) {
  const [isClient, setIsClient] = useState(false);

  const {
    isListening,
    isMicrophoneAvailable,
    browserSupportsSpeechRecognition,
    transcript,
    resetTranscript,
    startListening,
    stopListening,
    languages,
    selectedLanguage,
    updateLanguage,
  } = useVoiceRecordingDialog();

  // Draggable functionality - enabled everywhere
  const {
    elementRef,
    position,
    handleMouseDown,
    handleTouchStart,
  } = useDraggable({
    disabled: false,
    initialPosition: { x: 0, y: 0 },
  });

  // Detect client-side
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Sync transcript to parent
  useEffect(() => {
    if (transcript) {
      onTranscriptChange(transcript);
    }
  }, [transcript, onTranscriptChange]);

  // Handle reset
  const handleReset = () => {
    resetTranscript();
    onReset?.();
  };

  // Don't render until client-side
  if (!isClient) return null;

  // Show error if browser doesn't support speech recognition
  if (!browserSupportsSpeechRecognition) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogPortal>
          <div
            ref={elementRef}
            className="fixed z-50 w-[320px]"
            style={{
              top: '20%',
              left: '50%',
              transform: `translate(calc(-50% + ${position.x}px), ${position.y}px)`,
            }}
          >
            <div className="bg-card border border-border rounded-lg shadow-xl p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-destructive mb-1">
                    Browser Not Supported
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Your browser doesn't support speech recognition. Please use Chrome, Edge, or Safari.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </DialogPortal>
      </Dialog>
    );
  }

  // Show microphone permission warning
  if (isMicrophoneAvailable === false) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogPortal>
          <div
            ref={elementRef}
            className="fixed z-50 w-[320px]"
            style={{
              top: '20%',
              left: '50%',
              transform: `translate(calc(-50% + ${position.x}px), ${position.y}px)`,
            }}
          >
            <div className="bg-card border border-border rounded-lg shadow-xl p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-warning mb-1">
                    Microphone Access Required
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Please grant microphone permission to use voice recording.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </DialogPortal>
      </Dialog>
    );
  }

  const dialogContent = (
    <div className="bg-card border border-border rounded-lg shadow-xl overflow-hidden">
      {/* Draggable Header */}
      <div
        className="bg-muted/50 border-b border-border px-3 py-2 cursor-move flex items-center justify-between"
        data-drag-handle
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
      >
        <div className="flex items-center gap-2">
          <GripVertical className="h-4 w-4 text-muted-foreground" />
          <span className="text-xs font-medium text-foreground">Voice Recording</span>
        </div>
        <button
          onClick={() => onOpenChange(false)}
          className="text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Close"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Content */}
      <div className="p-3 space-y-3">
        {/* Language Selector */}
        <div className="flex items-center gap-2">
          <Languages className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          <Select
            options={languages}
            value={selectedLanguage}
            onValueChange={updateLanguage}
            placeholder="Select language"
            size="sm"
            disabled={isListening}
          />
        </div>

        {/* Recording Controls */}
        <div className="flex items-center justify-center gap-2">
          {!isListening ? (
            <Button
              onClick={startListening}
              variant="default"
              size="sm"
              className="gap-2 flex-1"
            >
              <Mic className="h-4 w-4" />
              Start
            </Button>
          ) : (
            <Button
              onClick={stopListening}
              variant="destructive"
              size="sm"
              className="gap-2 flex-1"
            >
              <MicOff className="h-4 w-4" />
              Stop
            </Button>
          )}
          <Button
            onClick={handleReset}
            variant="outline"
            size="sm"
            disabled={!transcript}
            className="gap-1"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Simple message */}
        <div className="text-center">
          <p className="text-xs text-muted-foreground">
            Click Start to begin recording
          </p>
        </div>
      </div>
    </div>
  );

  // Draggable everywhere - no background overlay
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <div
          ref={elementRef}
          className="fixed z-50 w-[320px]"
          style={{
            top: '20%',
            left: '50%',
            transform: `translate(calc(-50% + ${position.x}px), ${position.y}px)`,
          }}
        >
          {dialogContent}
        </div>
      </DialogPortal>
    </Dialog>
  );
}
