/**
 * Voice Recording Dialog Types
 */

export interface VoiceRecordingDialogProps {
  /**
   * Whether the dialog is open
   */
  open: boolean;

  /**
   * Callback when the dialog open state changes
   */
  onOpenChange: (open: boolean) => void;

  /**
   * Callback when the transcript changes
   * This fires as the user speaks
   */
  onTranscriptChange: (transcript: string) => void;

  /**
   * Optional callback when the reset button is clicked
   */
  onReset?: () => void;
}
