'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { TransactionError, ErrorContext, EnhancedTransactionErrorHandler } from '@/utils/enhancedErrorHandling';
import EnhancedErrorDisplay from './EnhancedErrorDisplay';

interface EnhancedErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: TransactionError, context: ErrorContext) => void;
  resetOnPropsChange?: boolean;
  resetKeys?: Array<string | number>;
}

interface EnhancedErrorBoundaryState {
  hasError: boolean;
  error: TransactionError | null;
  context: ErrorContext | null;
  errorId: string | null;
}

/**
 * EnhancedErrorBoundary Component
 * 
 * Provides comprehensive error boundary functionality with enhanced error handling,
 * recovery suggestions, and debugging information for transaction-related operations.
 */
export default class EnhancedErrorBoundary extends Component<
  EnhancedErrorBoundaryProps,
  EnhancedErrorBoundaryState
> {
  private resetTimeoutId: number | null = null;

  constructor(props: EnhancedErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      context: null,
      errorId: null
    };
  }

  static getDerivedStateFromError(error: Error): Partial<EnhancedErrorBoundaryState> {
    // Create a transaction error from the caught error
    const context: ErrorContext = {
      operation: 'component_render',
      timestamp: Date.now(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      networkStatus: navigator.onLine ? 'online' : 'offline',
      memoryUsage: (performance as any).memory?.usedJSHeapSize
    };

    const transactionError = EnhancedTransactionErrorHandler.createTransactionError(
      error.message,
      'COMPONENT_ERROR',
      'unknown_error',
      context,
      error
    );

    return {
      hasError: true,
      error: transactionError,
      context,
      errorId: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Track the error
    if (this.state.error) {
      EnhancedTransactionErrorHandler.trackError(this.state.error);
    }

    // Call the onError callback if provided
    if (this.props.onError && this.state.error && this.state.context) {
      this.props.onError(this.state.error, this.state.context);
    }

    // Log error details for debugging
    console.error('EnhancedErrorBoundary caught an error:', {
      error,
      errorInfo,
      componentStack: errorInfo.componentStack,
      errorBoundary: this.constructor.name
    });
  }

  componentDidUpdate(prevProps: EnhancedErrorBoundaryProps) {
    const { resetKeys, resetOnPropsChange } = this.props;
    const { hasError } = this.state;

    // Reset error boundary if resetKeys have changed
    if (hasError && resetKeys && prevProps.resetKeys) {
      const hasResetKeyChanged = resetKeys.some((key, index) => 
        key !== prevProps.resetKeys?.[index]
      );

      if (hasResetKeyChanged) {
        this.resetErrorBoundary();
      }
    }

    // Reset error boundary if resetOnPropsChange is true and props have changed
    if (hasError && resetOnPropsChange && prevProps !== this.props) {
      this.resetErrorBoundary();
    }
  }

  componentWillUnmount() {
    if (this.resetTimeoutId) {
      clearTimeout(this.resetTimeoutId);
    }
  }

  /**
   * Reset the error boundary
   */
  resetErrorBoundary = () => {
    if (this.resetTimeoutId) {
      clearTimeout(this.resetTimeoutId);
    }

    this.setState({
      hasError: false,
      error: null,
      context: null,
      errorId: null
    });
  };

  /**
   * Handle retry action
   */
  handleRetry = () => {
    this.resetErrorBoundary();
  };

  /**
   * Handle clear action
   */
  handleClear = () => {
    this.resetErrorBoundary();
  };

  /**
   * Handle suggestion actions
   */
  handleSuggestionAction = (suggestion: any) => {
    switch (suggestion.actionType) {
      case 'retry':
        this.handleRetry();
        break;
      case 'reload':
        window.location.reload();
        break;
      case 'clear':
        this.handleClear();
        break;
      case 'check':
        // Open help or status page
        window.open('https://status.hiro.so/', '_blank');
        break;
      case 'contact':
        // Open support or create issue
        window.open('https://github.com/hirosystems/stacks-transaction-visualizer/issues', '_blank');
        break;
      default:
        console.log('Custom action:', suggestion.action);
    }
  };

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Use enhanced error display if we have error and context
      if (this.state.error && this.state.context) {
        return (
          <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
            <div className="max-w-2xl w-full">
              <EnhancedErrorDisplay
                error={this.state.error}
                context={this.state.context}
                onRetry={this.handleRetry}
                onClear={this.handleClear}
                onSuggestionAction={this.handleSuggestionAction}
              />
            </div>
          </div>
        );
      }

      // Fallback error display
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
          <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <div className="flex items-center space-x-3 mb-4">
              <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Something went wrong
              </h2>
            </div>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              An unexpected error occurred while rendering the component. Please try refreshing the page.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={this.handleRetry}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200"
              >
                Try Again
              </button>
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 transition-colors duration-200"
              >
                Refresh Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Hook for using error boundary functionality in functional components
 */
export function useErrorBoundary() {
  const [error, setError] = React.useState<TransactionError | null>(null);

  const resetError = React.useCallback(() => {
    setError(null);
  }, []);

  const captureError = React.useCallback((error: Error, context: Partial<ErrorContext> = {}) => {
    const errorContext: ErrorContext = {
      operation: 'manual_capture',
      timestamp: Date.now(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      networkStatus: navigator.onLine ? 'online' : 'offline',
      memoryUsage: (performance as any).memory?.usedJSHeapSize,
      ...context
    };

    const transactionError = EnhancedTransactionErrorHandler.createTransactionError(
      error.message,
      'MANUAL_CAPTURE',
      'unknown_error',
      errorContext,
      error
    );

    setError(transactionError);
  }, []);

  return { error, resetError, captureError };
}
