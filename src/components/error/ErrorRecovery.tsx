import React, { useState } from 'react';
import ErrorRecoveryAnalyzer, { RecoverySuggestion, ErrorAnalysis } from '@/utils/errorRecovery';

interface ErrorRecoveryProps {
  error: Error;
  onRecoveryAction?: (suggestion: RecoverySuggestion) => void;
  onRetry?: () => void;
  onReload?: () => void;
  onClear?: () => void;
  className?: string;
}

const ErrorRecovery: React.FC<ErrorRecoveryProps> = ({
  error,
  onRecoveryAction,
  onRetry,
  onReload,
  onClear,
  className = '',
}) => {
  const [analysis] = useState<ErrorAnalysis>(() => ErrorRecoveryAnalyzer.analyze(error));
  // const [_expandedSuggestion, _setExpandedSuggestion] = useState<string | null>(null);

  const handleSuggestionClick = (suggestion: RecoverySuggestion) => {
    if (suggestion.requiresUserConfirmation) {
      const confirmed = window.confirm(
        `${suggestion.title}\n\n${suggestion.description}\n\nDo you want to proceed?`
      );
      if (!confirmed) return;
    }

    // Execute the appropriate action
    switch (suggestion.actionType) {
      case 'retry':
        if (onRetry) onRetry();
        break;
      case 'reload':
        if (onReload) onReload();
        else window.location.reload();
        break;
      case 'clear':
        if (onClear) onClear();
        break;
      case 'check':
        // For check actions, we just show the information
        alert(`${suggestion.title}\n\n${suggestion.description}`);
        break;
      case 'contact':
        // For contact actions, we could open a support form or email
        alert(`${suggestion.title}\n\n${suggestion.description}\n\nPlease contact support with the error details.`);
        break;
      case 'custom':
        // For custom actions, call the provided handler
        if (onRecoveryAction) onRecoveryAction(suggestion);
        break;
    }
  };

  const getPriorityColor = (priority: 'low' | 'medium' | 'high') => {
    switch (priority) {
      case 'high':
        return 'text-red-600 dark:text-red-400';
      case 'medium':
        return 'text-orange-600 dark:text-orange-400';
      case 'low':
        return 'text-blue-600 dark:text-blue-400';
      default:
        return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getPriorityIcon = (priority: 'low' | 'medium' | 'high') => {
    switch (priority) {
      case 'high':
        return (
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        );
      case 'medium':
        return (
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'low':
        return (
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      default:
        return null;
    }
  };

  if (analysis.suggestions.length === 0) {
    return null;
  }

  return (
    <div className={`bg-gray-50 dark:bg-gray-800 rounded-lg p-4 ${className}`}>
      <div className="flex items-center mb-3">
        <svg className="h-5 w-5 text-blue-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
        <h3 className="text-sm font-medium text-gray-900 dark:text-white">
          Recovery Suggestions
        </h3>
        {analysis.canAutoRecover && (
          <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
            Auto-recoverable
          </span>
        )}
      </div>

      <div className="space-y-2">
        {analysis.suggestions.map((suggestion) => (
          <div
            key={suggestion.id}
            className="border border-gray-200 dark:border-gray-700 rounded-md p-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center">
                  <div className={`mr-2 ${getPriorityColor(suggestion.priority)}`}>
                    {getPriorityIcon(suggestion.priority)}
                  </div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                    {suggestion.title}
                  </h4>
                  {suggestion.autoExecutable && (
                    <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                      Auto
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  {suggestion.description}
                </p>
                {suggestion.requiresUserConfirmation && (
                  <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                    Requires confirmation
                  </p>
                )}
              </div>
              <button
                onClick={() => handleSuggestionClick(suggestion)}
                className="ml-3 inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:bg-blue-900 dark:text-blue-200 dark:hover:bg-blue-800 transition-colors"
              >
                {suggestion.action}
              </button>
            </div>
          </div>
        ))}
      </div>

      {analysis.estimatedRecoveryTime > 0 && (
        <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">
          Estimated recovery time: {analysis.estimatedRecoveryTime} seconds
        </div>
      )}
    </div>
  );
};

export default ErrorRecovery;
