'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { Button, Select } from '@synteraiq/design-system';
import { Mic, MicOff, Copy, Trash2, AlertCircle, Languages } from 'lucide-react';
import { toast } from 'sonner';

// Available languages for speech recognition
const LANGUAGES = [
  { value: 'en-US', label: 'English (US)' },
  { value: 'en-GB', label: 'English (UK)' },
  { value: 'en-IN', label: 'English (India)' },
  { value: 'pt-BR', label: 'Portuguese (Brazil)' },
  { value: 'pt-PT', label: 'Portuguese (Portugal)' },
  { value: 'es-ES', label: 'Spanish (Spain)' },
  { value: 'es-MX', label: 'Spanish (Mexico)' },
  { value: 'fr-FR', label: 'French (France)' },
  { value: 'de-DE', label: 'German (Germany)' },
  { value: 'it-IT', label: 'Italian (Italy)' },
  { value: 'ja-JP', label: 'Japanese (Japan)' },
  { value: 'ko-KR', label: 'Korean (Korea)' },
  { value: 'zh-CN', label: 'Chinese (Simplified)' },
  { value: 'zh-TW', label: 'Chinese (Traditional)' },
  { value: 'hi-IN', label: 'Hindi (India)' },
  { value: 'ar-SA', label: 'Arabic (Saudi Arabia)' },
  { value: 'ru-RU', label: 'Russian (Russia)' },
  { value: 'nl-NL', label: 'Dutch (Netherlands)' },
];

/**
 * SpeechToText Component
 *
 * Provides speech-to-text functionality using the Web Speech API
 * through the react-speech-recognition library.
 *
 * Supports language selection via dropdown or URL query parameter: ?lang=en-US
 * Default language: en-US
 */
export function SpeechToText() {
  const [isClient, setIsClient] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  // Get language from query param, default to en-US
  const language = searchParams.get('lang') || 'en-US';

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
    isMicrophoneAvailable
  } = useSpeechRecognition();

  // Ensure component only renders on client to avoid SSR issues
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Handle start listening
  const handleStartListening = () => {
    SpeechRecognition.startListening({ continuous: true, language });
  };

  // Handle stop listening
  const handleStopListening = () => {
    SpeechRecognition.stopListening();
  };

  // Handle copy transcript to clipboard
  const handleCopyTranscript = async () => {
    if (!transcript) {
      toast.error('No transcript to copy');
      return;
    }

    try {
      await navigator.clipboard.writeText(transcript);
      toast.success('Transcript copied to clipboard');
    } catch (error) {
      toast.error('Failed to copy transcript');
    }
  };

  // Handle clear transcript
  const handleClearTranscript = () => {
    resetTranscript();
    toast.success('Transcript cleared');
  };

  // Handle language change
  const handleLanguageChange = (newLanguage: string) => {
    // Stop listening if currently active
    if (listening) {
      SpeechRecognition.stopListening();
    }

    // Update URL with new language
    const params = new URLSearchParams(searchParams);
    params.set('lang', newLanguage);
    router.push(`/speech?${params.toString()}`);

    toast.success(`Language changed to ${LANGUAGES.find(l => l.value === newLanguage)?.label}`);
  };

  // Show loading state during SSR
  if (!isClient) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  // Show error if browser doesn't support speech recognition
  if (!browserSupportsSpeechRecognition) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6 flex items-start gap-4">
          <AlertCircle className="h-6 w-6 text-destructive flex-shrink-0 mt-1" />
          <div>
            <h3 className="text-lg font-semibold text-destructive mb-2">
              Browser Not Supported
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Your browser doesn't support speech recognition. Please use a modern browser like:
            </p>
            <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
              <li>Google Chrome (recommended)</li>
              <li>Microsoft Edge</li>
              <li>Safari (iOS/macOS)</li>
            </ul>
            <p className="text-xs text-muted-foreground mt-4">
              Note: Speech recognition requires HTTPS in production environments.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Show microphone permission warning
  if (isMicrophoneAvailable === false) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="bg-warning/10 border border-warning/20 rounded-lg p-6 flex items-start gap-4">
          <AlertCircle className="h-6 w-6 text-warning flex-shrink-0 mt-1" />
          <div>
            <h3 className="text-lg font-semibold text-warning mb-2">
              Microphone Access Required
            </h3>
            <p className="text-sm text-muted-foreground">
              Please grant microphone permission to use speech-to-text functionality.
              You may need to refresh the page after granting permission.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Language Selector Card */}
      <div className="bg-card border border-border rounded-lg p-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Languages className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium">Language</p>
              <p className="text-xs text-muted-foreground">
                Select the language for speech recognition
              </p>
            </div>
          </div>
          <div className="w-64">
            <Select
              options={LANGUAGES}
              value={language}
              onValueChange={handleLanguageChange}
              placeholder="Select language"
              size="sm"
              disabled={listening}
            />
          </div>
        </div>
      </div>

      {/* Status Card */}
      <div className="bg-card border border-border rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${listening ? 'bg-destructive/10' : 'bg-muted'}`}>
              {listening ? (
                <Mic className="h-5 w-5 text-destructive animate-pulse" />
              ) : (
                <MicOff className="h-5 w-5 text-muted-foreground" />
              )}
            </div>
            <div>
              <p className="text-sm font-medium">
                {listening ? 'Listening...' : 'Not Listening'}
              </p>
              <p className="text-xs text-muted-foreground">
                {listening
                  ? 'Speak now to capture your voice'
                  : 'Click the microphone button to start'}
              </p>
            </div>
          </div>

          {/* Control Buttons */}
          <div className="flex items-center gap-2">
            {!listening ? (
              <Button
                onClick={handleStartListening}
                variant="default"
                size="sm"
                className="gap-2"
              >
                <Mic className="h-4 w-4" />
                Start Recording
              </Button>
            ) : (
              <Button
                onClick={handleStopListening}
                variant="destructive"
                size="sm"
                className="gap-2"
              >
                <MicOff className="h-4 w-4" />
                Stop Recording
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Transcript Display */}
      <div className="bg-card border border-border rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold">Transcript</h3>
          <div className="flex items-center gap-2">
            <Button
              onClick={handleCopyTranscript}
              variant="ghost"
              size="sm"
              disabled={!transcript}
              className="gap-2 h-8"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy
            </Button>
            <Button
              onClick={handleClearTranscript}
              variant="ghost"
              size="sm"
              disabled={!transcript}
              className="gap-2 h-8"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </Button>
          </div>
        </div>

        <div className="min-h-[300px] max-h-[500px] overflow-y-auto bg-muted/30 rounded-lg p-4">
          {transcript ? (
            <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
              {transcript}
            </p>
          ) : (
            <div className="flex items-center justify-center h-[300px]">
              <p className="text-sm text-muted-foreground text-center">
                Your transcript will appear here...
                <br />
                <span className="text-xs">Start recording to begin</span>
              </p>
            </div>
          )}
        </div>

        {/* Character count */}
        {transcript && (
          <div className="mt-2 text-xs text-muted-foreground text-right">
            {transcript.length} characters
          </div>
        )}
      </div>

      {/* Info Card */}
      <div className="bg-accent/50 border border-accent rounded-lg p-4">
        <h4 className="text-xs font-semibold text-accent-foreground mb-2">
          Tips for better accuracy:
        </h4>
        <ul className="text-xs text-accent-foreground/80 space-y-1">
          <li>• Speak clearly and at a moderate pace</li>
          <li>• Minimize background noise</li>
          <li>• Use a quality microphone if available</li>
          <li>• Punctuation may not be automatically added</li>
          <li>• Language selector is disabled while recording</li>
        </ul>
      </div>
    </div>
  );
}
