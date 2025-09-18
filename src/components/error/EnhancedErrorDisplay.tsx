'use client';

import { useState, useCallback } from 'react';
import { TransactionError, ErrorContext } from '@/utils/enhancedErrorHandling';
import { RecoverySuggestion } from '@/utils/errorRecovery';
import Button from '@/components/ui/Button';

interface EnhancedErrorDisplayProps {
  error: TransactionError;
  context: ErrorContext;
  onRetry?: () => void;
  onClear?: () => void;
  onSuggestionAction?: (suggestion: RecoverySuggestion) => void;
  className?: string;
}

/**
 * EnhancedErrorDisplay Component
 * 
 * Provides comprehensive error display with recovery suggestions,
 * debugging information, and user-friendly error messages.
 */
export default function EnhancedErrorDisplay({
  error,
  context,
  onRetry,
  onClear,
  onSuggestionAction,
  className = ''
}: EnhancedErrorDisplayProps) {
  const [showDebugInfo, setShowDebugInfo] = useState(false);
  const [expandedSuggestions, setExpandedSuggestions] = useState<Set<string>>(new Set());

  /**
   * Handle suggestion action
   */
  const handleSuggestionAction = useCallback((suggestion: RecoverySuggestion) => {
    if (onSuggestionAction) {
      onSuggestionAction(suggestion);
    } else {
      // Default actions based on suggestion type
      switch (suggestion.actionType) {
        case 'retry':
          if (onRetry) onRetry();
          break;
        case 'reload':
          window.location.reload();
          break;
        case 'clear':
          if (onClear) onClear();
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
    }
  }, [onSuggestionAction, onRetry, onClear]);

  /**
   * Toggle suggestion expansion
   */
  const toggleSuggestion = useCallback((suggestionId: string) => {
    setExpandedSuggestions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(suggestionId)) {
        newSet.delete(suggestionId);
      } else {
        newSet.add(suggestionId);
      }
      return newSet;
    });
  }, []);

  /**
   * Get error icon based on severity
   */
  const getErrorIcon = () => {
    switch (error.severity) {
      case 'low':
        return (
          <svg className="w-6 h-6 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        );
      case 'medium':
        return (
          <svg className="w-6 h-6 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        );
      case 'high':
        return (
          <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'critical':
        return (
          <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
        );
      default:
        return (
          <svg className="w-6 h-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        );
    }
  };

  /**
   * Get severity color classes
   */
  const getSeverityClasses = () => {
    switch (error.severity) {
      case 'low':
        return 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800';
      case 'medium':
        return 'bg-orange-50 border-orange-200 dark:bg-orange-900/20 dark:border-orange-800';
      case 'high':
        return 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800';
      case 'critical':
        return 'bg-red-100 border-red-300 dark:bg-red-900/30 dark:border-red-700';
      default:
        return 'bg-gray-50 border-gray-200 dark:bg-gray-800 dark:border-gray-700';
    }
  };

  return (
    <div className={`rounded-lg border p-6 ${getSeverityClasses()} ${className}`}>
      {/* Error Header */}
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          {getErrorIcon()}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            Transaction Error
          </h3>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            {error.message}
          </p>
          {error.context?.transactionId && (
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-500 font-mono">
              Transaction ID: {error.context.transactionId}
            </p>
          )}
        </div>
        <div className="flex space-x-2">
          {onRetry && error.recoverable && (
            <Button
              onClick={onRetry}
              variant="outline"
              size="sm"
            >
              Retry
            </Button>
          )}
          {onClear && (
            <Button
              onClick={onClear}
              variant="ghost"
              size="sm"
            >
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Recovery Suggestions */}
      {error.suggestions.length > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
            Suggested Actions
          </h4>
          <div className="space-y-2">
            {error.suggestions.map((suggestion) => (
              <div
                key={suggestion.id}
                className="bg-white dark:bg-gray-800 rounded-md border border-gray-200 dark:border-gray-700"
              >
                <button
                  onClick={() => toggleSuggestion(suggestion.id)}
                  className="w-full px-4 py-3 text-left flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <h5 className="text-sm font-medium text-gray-900 dark:text-white">
                        {suggestion.title}
                      </h5>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        suggestion.priority === 'high' 
                          ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-200'
                          : suggestion.priority === 'medium'
                          ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-200'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                      }`}>
                        {suggestion.priority}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {suggestion.description}
                    </p>
                  </div>
                  <div className="ml-2">
                    <svg
                      className={`w-4 h-4 transition-transform duration-200 ${
                        expandedSuggestions.has(suggestion.id) ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </button>
                
                {expandedSuggestions.has(suggestion.id) && (
                  <div className="px-4 pb-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="pt-3">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        {suggestion.action}
                      </p>
                      <div className="flex space-x-2">
                        <Button
                          onClick={() => handleSuggestionAction(suggestion)}
                          variant="primary"
                          size="sm"
                          disabled={suggestion.requiresUserConfirmation}
                        >
                          {suggestion.actionType === 'retry' ? 'Retry' :
                           suggestion.actionType === 'reload' ? 'Reload' :
                           suggestion.actionType === 'clear' ? 'Clear' :
                           suggestion.actionType === 'check' ? 'Check' :
                           suggestion.actionType === 'contact' ? 'Contact Support' :
                           'Execute'}
                        </Button>
                        {suggestion.autoExecutable && (
                          <span className="text-xs text-gray-500 dark:text-gray-400 self-center">
                            Auto-executable
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Debug Information */}
      <div className="mt-4">
        <button
          onClick={() => setShowDebugInfo(!showDebugInfo)}
          className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
        >
          <svg
            className={`w-4 h-4 transition-transform duration-200 ${
              showDebugInfo ? 'rotate-180' : ''
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
          <span>Debug Information</span>
        </button>
        
        {showDebugInfo && (
          <div className="mt-3 bg-gray-900 text-green-400 p-4 rounded-md font-mono text-xs overflow-x-auto">
            <div className="space-y-2">
              <div>
                <span className="text-gray-400">Error Code:</span> {error.code}
              </div>
              <div>
                <span className="text-gray-400">Severity:</span> {error.severity}
              </div>
              <div>
                <span className="text-gray-400">Recoverable:</span> {error.recoverable ? 'Yes' : 'No'}
              </div>
              <div>
                <span className="text-gray-400">Operation:</span> {context.operation}
              </div>
              <div>
                <span className="text-gray-400">Timestamp:</span> {new Date(context.timestamp).toISOString()}
              </div>
              {context.retryCount && (
                <div>
                  <span className="text-gray-400">Retry Count:</span> {context.retryCount}
                </div>
              )}
              {context.apiEndpoint && (
                <div>
                  <span className="text-gray-400">API Endpoint:</span> {context.apiEndpoint}
                </div>
              )}
              {context.responseStatus && (
                <div>
                  <span className="text-gray-400">Response Status:</span> {context.responseStatus}
                </div>
              )}
              {error.stack && (
                <div className="mt-3">
                  <span className="text-gray-400">Stack Trace:</span>
                  <pre className="mt-1 text-xs overflow-x-auto">
                    {error.stack}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
