"use client"

import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@synteraiq/utils';
// Types
export interface WorkflowStep {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'active' | 'completed' | 'error';
}

// Stepper component
export interface StepperProps {
  steps: WorkflowStep[];
  currentStep: number;
  onStepClick?: (stepIndex: number) => void;
}

export function Stepper({ steps, currentStep, onStepClick }: StepperProps) {
  return (
    <div className="flex items-center justify-between">
      {steps.map((step, index) => (
        <div key={step.id} className="flex items-center">
          {/* Step Circle */}
          <button
            onClick={() => onStepClick?.(index)}
            disabled={!onStepClick}
            className={cn(
              "flex items-center justify-center w-8 h-8 rounded-full border-2 transition-colors",
              step.status === 'active' && "bg-blue-500 border-blue-500 text-white",
              step.status === 'completed' && "bg-green-500 border-green-500 text-white",
              step.status === 'pending' && "bg-gray-200 border-gray-300 text-gray-500",
              step.status === 'error' && "bg-red-500 border-red-500 text-white",
              onStepClick && step.status !== 'active' && "cursor-pointer hover:bg-blue-50 hover:border-blue-300",
              !onStepClick && "cursor-default"
            )}
          >
            {step.status === 'completed' ? (
              <Check className="w-4 h-4" />
            ) : (
              <span className="text-sm font-medium">{index + 1}</span>
            )}
          </button>

          {/* Step Label */}
          <div className="ml-3">
            <h3 className={cn(
              "text-sm font-medium",
              step.status === 'active' && "text-blue-600",
              step.status === 'completed' && "text-green-600",
              step.status === 'pending' && "text-gray-500",
              step.status === 'error' && "text-red-600"
            )}>
              {step.title}
            </h3>
            <p className="text-xs text-gray-500">{step.description}</p>
          </div>

          {/* Connector Line */}
          {index < steps.length - 1 && (
            <div className={cn(
              "flex-1 h-0.5 mx-4",
              step.status === 'completed' ? "bg-green-500" : "bg-gray-300"
            )} />
          )}
        </div>
      ))}
    </div>
  );
}

// Stepper Content component
interface StepperContentProps {
  steps: WorkflowStep[];
  currentStep: number;
  children: React.ReactNode;
}

export function StepperContent({ children }: StepperContentProps) {
  return (
    <div className="mt-8">
      {children}
    </div>
  );
}

// Stepper Navigation component
interface StepperNavigationProps {
  currentStep: number;
  totalSteps: number;
  onNext: () => void;
  onPrevious: () => void;
  onComplete: () => void;
  nextDisabled?: boolean;
  previousDisabled?: boolean;
  nextLabel?: string;
  completeLabel?: string;
}

export function StepperNavigation({
  currentStep,
  totalSteps,
  onNext,
  onPrevious,
  onComplete,
  nextDisabled = false,
  previousDisabled = false,
  nextLabel = 'Next',
  completeLabel = 'Complete'
}: StepperNavigationProps) {
  const isLastStep = currentStep === totalSteps - 1;

  return (
    <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-200">
      <button
        type="button"
        onClick={onPrevious}
        disabled={previousDisabled || currentStep === 0}
        className={cn(
          "px-4 py-2 text-sm font-medium rounded-md transition-colors",
          (previousDisabled || currentStep === 0) && "bg-gray-100 text-gray-400 cursor-not-allowed",
          (!previousDisabled && currentStep > 0) && "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
        )}
      >
        Previous
      </button>

      <button
        type="button"
        onClick={isLastStep ? onComplete : onNext}
        disabled={nextDisabled}
        className={cn(
          "px-6 py-2 text-sm font-medium rounded-md transition-colors",
          nextDisabled && "bg-gray-100 text-gray-400 cursor-not-allowed",
          !nextDisabled && "bg-blue-600 text-white hover:bg-blue-700"
        )}
      >
        {isLastStep ? completeLabel : nextLabel}
      </button>
    </div>
  );
} 