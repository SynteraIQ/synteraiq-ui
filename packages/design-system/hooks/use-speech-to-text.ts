'use client';

import { useState, useEffect, useCallback } from 'react';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { SPEECH_LANGUAGES } from './use-speech-to-text.constants';

/**
 * Get browser's default language or fallback to en-US
 */
function getBrowserLanguage(): string {
  if (typeof window === 'undefined') return 'en-US';

  const browserLang = navigator.language;
  // Check if browser language matches any supported language
  const isSupported = SPEECH_LANGUAGES.some(lang => lang.value === browserLang);

  return isSupported ? browserLang : 'en-US';
}

export interface UseSpeechToTextOptions {
  /**
   * Initial language for speech recognition
   * @default Browser language or 'en-US'
   */
  initialLanguage?: string;

  /**
   * Whether to start listening continuously
   * @default true
   */
  continuous?: boolean;
}

export interface UseSpeechToTextReturn {
  /**
   * Whether speech recognition is currently active
   */
  isListening: boolean;

  /**
   * Whether microphone is available (undefined until first check)
   */
  isMicrophoneAvailable: boolean | undefined;

  /**
   * Whether browser supports speech recognition
   */
  browserSupportsSpeechRecognition: boolean;

  /**
   * Current transcript text
   */
  transcript: string;

  /**
   * Reset the transcript
   */
  resetTranscript: () => void;

  /**
   * Start listening for speech
   */
  startListening: () => void;

  /**
   * Stop listening for speech
   */
  stopListening: () => void;

  /**
   * Available languages for speech recognition
   */
  languages: typeof SPEECH_LANGUAGES;

  /**
   * Currently selected language
   */
  selectedLanguage: string;

  /**
   * Update the selected language
   * Note: Will automatically restart listening with new language if currently active
   */
  updateLanguage: (language: string) => void;
}

/**
 * Hook for speech-to-text functionality using Web Speech API
 *
 * @example
 * ```tsx
 * const {
 *   isListening,
 *   transcript,
 *   startListening,
 *   stopListening,
 *   selectedLanguage,
 *   updateLanguage,
 * } = useSpeechToText();
 *
 * return (
 *   <div>
 *     <button onClick={isListening ? stopListening : startListening}>
 *       {isListening ? 'Stop' : 'Start'}
 *     </button>
 *     <p>{transcript}</p>
 *   </div>
 * );
 * ```
 */
export function useSpeechToText(options: UseSpeechToTextOptions = {}): UseSpeechToTextReturn {
  const { initialLanguage, continuous = true } = options;

  const [selectedLanguage, setSelectedLanguage] = useState<string>(() =>
    initialLanguage || getBrowserLanguage()
  );

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
    isMicrophoneAvailable
  } = useSpeechRecognition();

  /**
   * Start listening with current language
   */
  const startListening = useCallback(() => {
    SpeechRecognition.startListening({
      continuous,
      language: selectedLanguage
    });
  }, [continuous, selectedLanguage]);

  /**
   * Stop listening
   */
  const stopListening = useCallback(() => {
    SpeechRecognition.stopListening();
  }, []);

  /**
   * Update language and restart listening if active
   */
  const updateLanguage = useCallback((language: string) => {
    const wasListening = listening;

    console.log('[useSpeechToText] updateLanguage called:', {
      newLanguage: language,
      wasListening,
      currentLanguage: selectedLanguage
    });

    // Update the language state first
    setSelectedLanguage(language);

    // If currently listening, stop and restart with new language
    if (wasListening) {
      console.log('[useSpeechToText] Stopping current recognition...');
      SpeechRecognition.stopListening();

      // Longer delay to ensure the stop is fully processed before restarting
      setTimeout(() => {
        console.log('[useSpeechToText] Restarting with new language:', language);
        SpeechRecognition.startListening({
          continuous,
          language: language // Use the new language directly
        });
      }, 250); // Increased from 100ms to 250ms
    }
  }, [listening, continuous, selectedLanguage]);

  return {
    isListening: listening,
    isMicrophoneAvailable,
    browserSupportsSpeechRecognition,
    transcript,
    resetTranscript,
    startListening,
    stopListening,
    languages: SPEECH_LANGUAGES,
    selectedLanguage,
    updateLanguage,
  };
}
