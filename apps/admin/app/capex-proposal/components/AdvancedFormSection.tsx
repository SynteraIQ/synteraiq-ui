/**
 * Advanced Form Section Component
 * 
 * Enhances the existing CapEx proposal form with advanced agent capabilities
 * while maintaining compatibility with the existing design system.
 */

'use client';

import React, { useState } from 'react';
import { Button } from "@synteraiq/design-system";
import { Attachment } from "@synteraiq/design-system";
import { Zap, Activity, Settings, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { useAdvancedAutoFill } from '../useAdvancedAutoFill.hook';
import { env } from '@/config/env';

interface AdvancedFormSectionProps {
  attachments: Attachment[];
  autofillContext: string;
  updateFormData: (data: any) => void;
  isFormDisabled?: boolean;
}

export const AdvancedFormSection: React.FC<AdvancedFormSectionProps> = ({
  attachments,
  autofillContext,
  updateFormData,
  isFormDisabled = false
}) => {
  const [selectedMode, setSelectedMode] = useState<'standard' | 'streaming' | 'custom'>('standard');
  
  const {
    handleSmartAutoFill,
    handleStreamingAutoFill,
    handleEnhancedAutoFill,
    isLoadingAutoFill,
    isStreaming,
    streamingProgress,
    currentStep,
    confidence,
    canStream,
    canUseAgents
  } = useAdvancedAutoFill(attachments, autofillContext, updateFormData, {
    enableStreaming: env.ENABLE_STREAMING_AUTOFILL,
    enableAgentSystem: env.ENABLE_ADVANCED_AGENTS,
    fallbackToLegacy: true
  });

  const handleModeChange = (mode: 'standard' | 'streaming' | 'custom') => {
    setSelectedMode(mode);
  };

  const handleProcess = async () => {
    if (!autofillContext.trim()) {
      toast.error('Please provide some context for the autofill');
      return;
    }

    switch (selectedMode) {
      case 'streaming':
        if (canStream) {
          handleStreamingAutoFill();
        } else {
          toast.warning('Streaming not available, using standard mode');
          handleSmartAutoFill();
        }
        break;
      case 'custom':
        // Could integrate with custom workflow builder here
        toast.info('Custom workflows coming soon!');
        handleEnhancedAutoFill();
        break;
      default:
        handleSmartAutoFill();
    }
  };

  const isProcessing = isLoadingAutoFill || isStreaming;

  return (
    <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-6 border border-orange-200">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full flex items-center justify-center">
          <Zap className="h-5 w-5 text-white" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">AI-Powered AutoFill</h3>
          <p className="text-sm text-gray-600">Let our AI agents help complete your proposal</p>
        </div>
      </div>

      {/* Processing Mode Selection */}
      {canUseAgents && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Processing Mode
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => handleModeChange('standard')}
              className={`flex-1 p-3 text-sm rounded-lg border transition-all ${
                selectedMode === 'standard'
                  ? 'bg-orange-100 border-orange-300 text-orange-700'
                  : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
              disabled={isProcessing}
            >
              <CheckCircle className="h-4 w-4 mx-auto mb-1" />
              Standard
            </button>
            <button
              onClick={() => handleModeChange('streaming')}
              className={`flex-1 p-3 text-sm rounded-lg border transition-all ${
                selectedMode === 'streaming'
                  ? 'bg-orange-100 border-orange-300 text-orange-700'
                  : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
              disabled={isProcessing || !canStream}
            >
              <Activity className="h-4 w-4 mx-auto mb-1" />
              Real-time
              {!canStream && <span className="block text-xs text-gray-400">(Unavailable)</span>}
            </button>
            <button
              onClick={() => handleModeChange('custom')}
              className={`flex-1 p-3 text-sm rounded-lg border transition-all ${
                selectedMode === 'custom'
                  ? 'bg-orange-100 border-orange-300 text-orange-700'
                  : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
              disabled={isProcessing}
            >
              <Settings className="h-4 w-4 mx-auto mb-1" />
              Custom
            </button>
          </div>
        </div>
      )}

      {/* Streaming Progress */}
      {isStreaming && (
        <div className="mb-4 p-3 bg-white rounded-lg border border-orange-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Processing...</span>
            <span className="text-sm text-orange-600">{Math.round(streamingProgress * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
            <div 
              className="bg-gradient-to-r from-orange-500 to-orange-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${streamingProgress * 100}%` }}
            />
          </div>
          {currentStep && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Clock className="h-3 w-3" />
              {currentStep}
            </div>
          )}
        </div>
      )}

      {/* Confidence Score */}
      {confidence > 0 && (
        <div className="mb-4 p-3 bg-white rounded-lg border border-orange-200">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Confidence Score</span>
            <div className="flex items-center gap-2">
              <div className="w-16 bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${
                    confidence > 0.8 ? 'bg-green-500' : 
                    confidence > 0.6 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${confidence * 100}%` }}
                />
              </div>
              <span className="text-sm font-medium text-gray-900">
                {(confidence * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Action Button */}
      <Button
        onClick={handleProcess}
        disabled={isProcessing || isFormDisabled || !autofillContext.trim()}
        className="w-full bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white"
      >
        {isProcessing ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            {isStreaming ? 'Processing with AI...' : 'Loading...'}
          </>
        ) : (
          <>
            <Zap className="h-4 w-4 mr-2" />
            {selectedMode === 'streaming' ? 'Start Real-time Processing' : 
             selectedMode === 'custom' ? 'Run Custom Workflow' : 
             'Auto-Fill with AI'}
          </>
        )}
      </Button>

      {/* Feature Status */}
      {canUseAgents && (
        <div className="mt-3 text-xs text-gray-500 text-center">
          <div className="flex items-center justify-center gap-4">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              Advanced Agents
            </div>
            {canStream && (
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                Real-time Streaming
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedFormSection;