'use client';

import { useState, useEffect, useRef } from 'react';
import { Button, Card } from '@synteraiq/design-system';
import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { cn } from '@synteraiq/design-system/utils';
import { useRouter } from 'next/navigation';

export default function VoiceAssistantPage() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const recognitionRef = useRef<any>(null);
  const router = useRouter();

  useEffect(() => {
    // Check for browser support
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onresult = (event: any) => {
          let finalTranscript = '';
          let interimTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript;
            } else {
              interimTranscript += transcript;
            }
          }

          if (finalTranscript) {
            setTranscript(finalTranscript);
            processCommand(finalTranscript);
          } else {
            setTranscript(interimTranscript);
          }
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error('Speech recognition error', event.error);
          setIsListening(false);
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };
      }
    }
  }, []);

  const processCommand = async (command: string) => {
    setIsProcessing(true);

    // Process voice commands
    const lowerCommand = command.toLowerCase();

    if (lowerCommand.includes('go to capex') || lowerCommand.includes('open capex')) {
      setResponse('Navigating to CapEx module...');
      setTimeout(() => {
        router.push('/finance/capex');
      }, 1000);
    } else if (lowerCommand.includes('show proposals') || lowerCommand.includes('view proposals')) {
      setResponse('Opening proposals...');
      setTimeout(() => {
        router.push('/finance/capex/proposals');
      }, 1000);
    } else if (lowerCommand.includes('upload')) {
      setResponse('Opening upload page...');
      setTimeout(() => {
        router.push('/finance/capex/aop');
      }, 1000);
    } else {
      // Default response for unrecognized commands
      setResponse(`I heard: "${command}". This would be processed by your AI backend in production.`);
    }

    setIsProcessing(false);
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
      setTranscript('');
      setResponse('');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full max-w-2xl mx-auto p-8">
        {/* Voice Assistant Card */}
        <Card className="w-full p-8 text-center">
          <h1 className="text-2xl font-semibold mb-2">Voice Assistant</h1>
          <p className="text-sm text-muted-foreground mb-8">
            Click the microphone and speak your command
          </p>

          {/* Microphone Button */}
          <div className="flex justify-center mb-8">
            <Button
              onClick={toggleListening}
              variant={isListening ? 'destructive' : 'default'}
              size="lg"
              className={cn(
                'h-24 w-24 rounded-full transition-all',
                isListening && 'animate-pulse'
              )}
            >
              {isListening ? (
                <MicOff className="h-10 w-10" />
              ) : (
                <Mic className="h-10 w-10" />
              )}
            </Button>
          </div>

          {/* Voice Visualization */}
          {isListening && (
            <div className="flex justify-center gap-1 mb-6">
              <span className="w-1 h-8 bg-primary rounded-full animate-pulse" />
              <span className="w-1 h-12 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.1s' }} />
              <span className="w-1 h-6 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
              <span className="w-1 h-10 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.3s' }} />
              <span className="w-1 h-8 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
            </div>
          )}

          {/* Status */}
          <div className="mb-6">
            {isListening ? (
              <p className="text-lg font-medium text-primary">Listening...</p>
            ) : isProcessing ? (
              <p className="text-lg font-medium text-muted-foreground">Processing...</p>
            ) : (
              <p className="text-lg font-medium text-muted-foreground">
                Click to start
              </p>
            )}
          </div>

          {/* Transcript */}
          {transcript && (
            <div className="mb-6">
              <p className="text-sm text-muted-foreground mb-2">You said:</p>
              <p className="text-lg italic">&quot;{transcript}&quot;</p>
            </div>
          )}

          {/* Response */}
          {response && (
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm">{response}</p>
            </div>
          )}

          {/* Voice Commands Help */}
          <div className="mt-8 pt-6 border-t">
            <p className="text-xs text-muted-foreground mb-3">Try saying:</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {[
                'Go to CapEx',
                'Show proposals',
                'Open approvals',
                'Upload AOP file',
                'View projects',
              ].map((command) => (
                <span
                  key={command}
                  className="px-3 py-1 bg-muted text-xs rounded-full"
                >
                  &quot;{command}&quot;
                </span>
              ))}
            </div>
          </div>
        </Card>
    </div>
  );
}