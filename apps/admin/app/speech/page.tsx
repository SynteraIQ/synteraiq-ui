'use client';

import { SpeechToText } from './SpeechToText/SpeechToText';

/**
 * Speech-to-Text Test Page
 *
 * A test page for demonstrating and testing speech-to-text functionality
 * using the Web Speech API via react-speech-recognition.
 */
export default function SpeechPage() {
  return (
    <div className="px-4 py-6 space-y-6 max-w-7xl mx-auto">
      {/* Hero Section */}
      <div className="text-center mb-4">
        <h1 className="text-2xl font-semibold text-foreground mb-2">
          Speech-to-Text Test
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
          Test and experiment with browser-based speech recognition. Convert your voice to text in real-time
          using the Web Speech API.
        </p>
      </div>

      {/* Main Content */}
      <SpeechToText />

      {/* Technical Info */}
      <div className="bg-muted/30 border border-border rounded-lg p-4 max-w-4xl mx-auto">
        <h3 className="text-sm font-semibold text-foreground mb-3">
          Technical Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-muted-foreground">
          <div>
            <p className="font-medium text-foreground mb-1">Technology:</p>
            <p>Web Speech API (SpeechRecognition)</p>
          </div>
          <div>
            <p className="font-medium text-foreground mb-1">Library:</p>
            <p>react-speech-recognition v4.0.1</p>
          </div>
          <div>
            <p className="font-medium text-foreground mb-1">Browser Support:</p>
            <p>Chrome, Edge, Safari (limited)</p>
          </div>
          <div>
            <p className="font-medium text-foreground mb-1">Processing:</p>
            <p>Client-side (no server required)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
