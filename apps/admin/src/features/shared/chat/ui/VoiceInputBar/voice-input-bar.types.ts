/**
 * Voice Input Bar Types
 */

export interface VoiceInputBarProps {
  /**
   * Whether the user is currently listening/recording
   */
  isListening: boolean;

  /**
   * Currently selected language code
   */
  language: string;

  /**
   * Available languages for speech recognition
   */
  languages: ReadonlyArray<{ readonly value: string; readonly label: string }>;

  /**
   * Callback when language is changed
   */
  onLanguageChange: (language: string) => void;

  /**
   * Callback when close/stop button is clicked
   */
  onClose: () => void;
}
