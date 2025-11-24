'use client';

import { Badge, Button, Checkbox } from '@synteraiq/design-system';
import { Check, X, RotateCcw, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import React, { useState } from 'react';

interface SuggestionFieldProps {
  fieldName: string;
  fieldLabel: string;
  value: string | number | null | undefined;
  confidence: number; // 0-1
  source?: string;
  onAccept: () => void;
  onReject: () => void;
  onRetry?: () => void;
  disabled?: boolean;
  isLongText?: boolean;
  type?: string;
  group?: string;
  selectable?: boolean;
  selected?: boolean;
  onToggleSelect?: () => void;
}

export function SuggestionField({
  fieldName,
  fieldLabel,
  value,
  confidence,
  source,
  onAccept,
  onReject,
  onRetry,
  disabled = false,
  isLongText = false,
  type,
  group,
  selectable = false,
  selected = false,
  onToggleSelect,
}: SuggestionFieldProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const confidencePercent = Math.round((confidence ?? 0) * 100);

  const getConfidenceColor = () => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getConfidenceBgColor = () => {
    if (confidence >= 0.8) return 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900';
    if (confidence >= 0.6) return 'bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-900';
    return 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900';
  };

  const getConfidenceIcon = () => {
    if (confidence >= 0.8) return <Check className="h-4 w-4 text-green-600" />;
    if (confidence >= 0.6) return <AlertCircle className="h-4 w-4 text-yellow-600" />;
    return <AlertCircle className="h-4 w-4 text-red-600" />;
  };

  const formatSource = (src: string | undefined) => {
    if (!src) return null;

    // Format "filename.pdf:page_1" → "filename.pdf, page 1"
    const [filename, location] = src.split(':');
    if (!location) return filename;

    const cleanLocation = location.replace('_', ' ');
    return `${filename}, ${cleanLocation}`;
  };

  const formatGroupLabel = (label?: string) => {
    if (!label) return null;
    return label
      .split('_')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  };

  const shouldTruncate = isLongText && !isExpanded && typeof value === 'string' && value.length > 150;
  const displayValue = shouldTruncate ? `${String(value).substring(0, 150)}...` : value;

  return (
    <div className={`border rounded-lg p-3 ${getConfidenceBgColor()}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {selectable && (
            <Checkbox
              checked={selected}
              onCheckedChange={() => onToggleSelect?.()}
              disabled={disabled}
              className="mt-0.5"
            />
          )}
          {getConfidenceIcon()}
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-medium text-foreground">
              {fieldLabel}
            </h4>
            <div className="flex flex-wrap gap-1 mt-1">
              <Badge
                variant="outline"
                className={`text-[10px] font-medium ${getConfidenceColor().replace('text-', 'border-')}`}
              >
                {confidencePercent}% confidence
              </Badge>
              {group && (
                <Badge variant="secondary" className="text-[10px] capitalize">
                  {formatGroupLabel(group)}
                </Badge>
              )}
              {type && (
                <Badge variant="secondary" className="text-[10px] capitalize">
                  {type.replace('-', ' ')}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Value */}
      <div className="mb-2">
        <p className="text-sm text-foreground whitespace-pre-wrap break-words">
          {displayValue || <span className="text-muted-foreground italic">No value extracted</span>}
        </p>

        {/* Show More/Less button for long text */}
        {isLongText && typeof value === 'string' && value.length > 150 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="h-auto p-0 mt-1 text-xs text-primary hover:text-primary/80"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="h-3 w-3 mr-1" />
                Show Less
              </>
            ) : (
              <>
                <ChevronDown className="h-3 w-3 mr-1" />
                Show More
              </>
            )}
          </Button>
        )}
      </div>

      {/* Source */}
      {source && (
        <p className="text-xs text-muted-foreground mb-3">
          Source: {formatSource(source)}
        </p>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2">
        <Button
          variant="default"
          size="sm"
          onClick={onAccept}
          disabled={disabled}
          className="h-7 text-xs"
        >
          <Check className="h-3 w-3 mr-1" />
          Accept
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={onReject}
          disabled={disabled}
          className="h-7 text-xs"
        >
          <X className="h-3 w-3 mr-1" />
          Reject
        </Button>

        {onRetry && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onRetry}
            disabled={disabled}
            className="h-7 text-xs"
          >
            <RotateCcw className="h-3 w-3 mr-1" />
            Retry
          </Button>
        )}

        {confidence < 0.6 && (
          <span className="text-xs text-muted-foreground ml-auto">
            Consider reviewing manually
          </span>
        )}
      </div>
    </div>
  );
}
