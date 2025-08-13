import * as React from 'react';
import { cn } from "../../utils";
import { Textarea } from "../../shadcn/textarea";
import { Input } from "../../shadcn/input";
import { Button } from "../../shadcn/button";
import { Badge } from "../../shadcn/badge";
import { RefreshCw, Check, Sparkles } from 'lucide-react';

export interface ProposalFormFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  confidence?: number;
  isAutoFilling?: boolean;
  multiline?: boolean;
  placeholder?: string;
  className?: string;
  showActions?: boolean;
  onTryAnother?: () => void;
  onKeep?: () => void;
}

export const ProposalFormField = React.forwardRef<
  HTMLDivElement,
  ProposalFormFieldProps
>(({
  label,
  value,
  onChange,
  confidence,
  isAutoFilling,
  multiline = false,
  placeholder,
  className,
  showActions = true,
  onTryAnother,
  onKeep
}, ref) => {
  const hasConfidence = confidence !== undefined && confidence > 0;
  const isHighConfidence = confidence && confidence >= 90;

  return (
    <div ref={ref} className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700">
          {label}
        </label>
        <div className="flex items-center gap-2">
          {hasConfidence && (
            <Badge 
              variant={isHighConfidence ? "default" : "secondary"}
              className="text-xs"
            >
              <Sparkles className="h-3 w-3 mr-1" />
              {confidence}% confidence
            </Badge>
          )}
          {showActions && hasConfidence && (
            <>
              <Button
                size="sm"
                variant="ghost"
                onClick={onTryAnother}
                className="text-xs h-7"
              >
                <RefreshCw className="h-3 w-3 mr-1" />
                Try another
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={onKeep}
                className="text-xs h-7 text-green-600 hover:text-green-700"
              >
                <Check className="h-3 w-3 mr-1" />
                Keep this
              </Button>
            </>
          )}
        </div>
      </div>
      
      {multiline ? (
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn(
            "min-h-[100px] transition-all duration-300",
            isAutoFilling && "animate-pulse bg-blue-50",
            hasConfidence && "border-green-500 bg-green-50/30"
          )}
        />
      ) : (
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn(
            "transition-all duration-300",
            isAutoFilling && "animate-pulse bg-blue-50",
            hasConfidence && "border-green-500 bg-green-50/30"
          )}
        />
      )}
    </div>
  );
});

ProposalFormField.displayName = 'ProposalFormField';