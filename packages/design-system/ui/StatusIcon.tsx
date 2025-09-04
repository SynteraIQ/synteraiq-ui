/**
 * Status Icon component that renders the appropriate icon for a semantic status
 */

import React from 'react';
import { CheckCircle, XCircle, AlertCircle, Clock, FileSpreadsheet } from 'lucide-react';
import { getStatusIconType, getStatusIconColor, type SemanticStatus } from '../utils/status';

interface StatusIconProps {
  semantic: SemanticStatus;
  className?: string;
}

export function StatusIcon({ semantic, className = 'h-4 w-4' }: StatusIconProps) {
  const iconType = getStatusIconType(semantic);
  const colorClass = getStatusIconColor(semantic);
  const iconClass = `${className} ${colorClass}`;

  switch (iconType) {
    case 'CheckCircle':
      return <CheckCircle className={iconClass} />;
    case 'XCircle':
      return <XCircle className={iconClass} />;
    case 'AlertCircle':
      return <AlertCircle className={iconClass} />;
    case 'Clock':
      return <Clock className={iconClass} />;
    case 'FileSpreadsheet':
    default:
      return <FileSpreadsheet className={iconClass} />;
  }
}