'use client';

import React, { Component, ReactNode } from 'react';
import { NavError } from './NavError';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

/**
 * Error boundary for LeftNav component
 * Catches rendering errors and shows fallback UI
 */
export class LeftNavErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log error to console for debugging
    console.error('LeftNav Error:', error, errorInfo);
    
    // TODO: Send to error reporting service
    // reportError(error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided, otherwise use default NavError
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="p-2">
          <NavError
            message={this.state.error?.message || 'Something went wrong'}
            onRetry={this.handleReset}
          />
        </div>
      );
    }

    return this.props.children;
  }
}

