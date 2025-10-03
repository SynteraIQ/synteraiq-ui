'use client';

import { useEffect } from 'react';
import { useSpeechToText } from '@synteraiq/design-system';

const STORAGE_KEY = 'voice-recording-language';

/**
 * Custom hook for managing voice recording dialog state
 * Wraps useSpeechToText and adds localStorage persistence for language
 */
export function useVoiceRecordingDialog() {
  // Get saved language from localStorage or use browser default
  const getSavedLanguage = (): string | undefined => {
    if (typeof window === 'undefined') return undefined;

    try {
      return localStorage.getItem(STORAGE_KEY) || undefined;
    } catch (error) {
      console.warn('Failed to read language from localStorage:', error);
      return undefined;
    }
  };

  // Initialize the speech-to-text hook with saved language
  const speechToText = useSpeechToText({
    initialLanguage: getSavedLanguage(),
  });

  // Save language to localStorage whenever it changes
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(STORAGE_KEY, speechToText.selectedLanguage);
    } catch (error) {
      console.warn('Failed to save language to localStorage:', error);
    }
  }, [speechToText.selectedLanguage]);

  return speechToText;
}
