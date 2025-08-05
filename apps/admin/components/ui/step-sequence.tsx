import { cn } from "@/lib/utils";
import { Button } from "@synteraiq/design-system";
import { Card, CardContent } from "@synteraiq/design-system";
import React from "react";

export interface Step {
  id: string;
  number: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  buttonText: string;
  status: "pending" | "active" | "completed" | "error";
  onClick?: () => void;
  loading?: boolean;
}

interface StepCardProps {
  step: Step;
  loading?: boolean;
}

function StepCard({ step, loading = false }: StepCardProps) {
  const statusColors = {
    active: "border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100/50",
    completed: "border-green-500 bg-gradient-to-br from-green-50 to-green-100/50", 
    pending: "border-gray-300 bg-gradient-to-br from-gray-50 to-gray-100/50",
    error: "border-red-500 bg-gradient-to-br from-red-50 to-red-100/50"
  };

  const buttonColors = {
    active: "bg-blue-600 hover:bg-blue-700",
    completed: "bg-green-600 hover:bg-green-700",
    pending: "bg-gray-600 hover:bg-gray-700", 
    error: "bg-red-600 hover:bg-red-700"
  };

  const stepNumberColors = {
    active: "bg-blue-500",
    completed: "bg-green-500",
    pending: "bg-gray-400",
    error: "bg-red-500"
  };

  return (
    <div className="relative group">
      <Card className={cn(
        "h-full border-2 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer",
        statusColors[step.status]
      )}>
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="p-2 bg-white/50 backdrop-blur-sm rounded-md">
              <div className="w-4 h-4 text-current">
                {step.icon}
              </div>
            </div>
            <div className={cn(
              "w-6 h-6 rounded-full flex items-center justify-center text-white text-sm font-bold",
              stepNumberColors[step.status]
            )}>
              {step.status === 'completed' ? (
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              ) : (
                step.number
              )}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-gray-900 text-sm leading-tight">
              {step.title}
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              {step.description}
            </p>
          </div>

          <Button
            onClick={step.onClick}
            disabled={loading || step.status === 'completed'}
            className={cn(
              "w-full text-xs h-8",
              step.status === 'completed' 
                ? "bg-gray-500" 
                : buttonColors[step.status]
            )}
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
                Loading...
              </>
            ) : (
              step.status === 'completed' ? 'Completed' : step.buttonText
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export interface StepSequenceProps {
  title?: string;
  description?: string;
  steps: Step[];
  showConnectors?: boolean;
  className?: string;
}

export function StepSequence({ 
  title, 
  description, 
  steps, 
  showConnectors = true, 
  className 
}: StepSequenceProps) {
  return (
    <div className={cn("space-y-6", className)}>
      {(title || description) && (
        <div>
          {title && (
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              {title}
            </h2>
          )}
          {description && (
            <p className="text-sm text-gray-600">
              {description}
            </p>
          )}
        </div>
      )}

      <div className="relative">
        {showConnectors && steps.length > 1 && (
          <div className="hidden lg:block absolute top-1/2 left-0 w-full h-0.5 bg-gray-200 transform -translate-y-1/2 -z-10">
            <div 
              className="h-full bg-blue-500 transition-all duration-500"
              style={{ 
                width: `${(steps.filter(s => s.status === 'completed').length / (steps.length - 1)) * 100}%` 
              }}
            />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {steps.map((step) => (
            <div key={step.id} className="relative">
              <StepCard step={step} loading={step.loading} />
              
              <div className="absolute -top-2 -left-2 z-20">
                <div className={cn(
                  "w-6 h-6 rounded-full border-2 border-white text-xs font-bold flex items-center justify-center",
                  {
                    "bg-blue-500 text-white": step.status === "active",
                    "bg-green-500 text-white": step.status === "completed", 
                    "bg-gray-300 text-gray-600": step.status === "pending",
                    "bg-red-500 text-white": step.status === "error"
                  }
                )}>
                  {step.status === "completed" ? (
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    step.number
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-gray-600 pt-4 border-t">
        <div>
          Steps completed: {steps.filter(s => s.status === 'completed').length} of {steps.length}
        </div>
        <div className="flex space-x-4">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-gray-300 rounded-full" />
            <span className="text-xs">Pending</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-blue-500 rounded-full" />
            <span className="text-xs">Active</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full" />
            <span className="text-xs">Completed</span>
          </div>
        </div>
      </div>
    </div>
  );
}