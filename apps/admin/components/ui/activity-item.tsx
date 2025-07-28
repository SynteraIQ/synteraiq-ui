import React from "react";
import { cn } from "@/lib/utils";

export interface ActivityItemProps {
  title: string;
  timestamp: string;
  status: "success" | "warning" | "error" | "info" | "neutral";
  statusIcon?: React.ReactNode;
  details?: string;
  onClick?: () => void;
  className?: string;
}

export function ActivityItem({ 
  title,
  timestamp,
  status = "neutral",
  statusIcon,
  details,
  onClick,
  className 
}: ActivityItemProps) {
  const statusColors = {
    success: "bg-green-50 hover:bg-green-100",
    warning: "bg-orange-50 hover:bg-orange-100", 
    error: "bg-red-50 hover:bg-red-100",
    info: "bg-blue-50 hover:bg-blue-100",
    neutral: "bg-gray-50 hover:bg-gray-100"
  };

  const dotColors = {
    success: "bg-green-500",
    warning: "bg-orange-500",
    error: "bg-red-500",
    info: "bg-blue-500", 
    neutral: "bg-gray-400"
  };

  const iconColors = {
    success: "text-green-500",
    warning: "text-orange-500",
    error: "text-red-500",
    info: "text-blue-500",
    neutral: "text-gray-400"
  };

  const isClickable = !!onClick;

  return (
    <div
      className={cn(
        "flex items-center space-x-3 p-3 rounded-lg transition-colors",
        statusColors[status],
        {
          "cursor-pointer hover:shadow-sm": isClickable
        },
        className
      )}
      onClick={onClick}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={isClickable ? (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && onClick) {
          e.preventDefault();
          onClick();
        }
      } : undefined}
    >
      {/* Status Indicator */}
      <div className={cn("w-3 h-3 rounded-full flex-shrink-0", dotColors[status])} />
      
      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">
          {title}
        </p>
        {details && (
          <p className="text-xs text-gray-600 mt-0.5">
            {details}
          </p>
        )}
        <p className="text-xs text-gray-500 mt-1">
          {timestamp}
        </p>
      </div>

      {/* Status Icon */}
      {statusIcon && (
        <div className={cn("w-5 h-5 flex-shrink-0", iconColors[status])}>
          {statusIcon}
        </div>
      )}
    </div>
  );
}