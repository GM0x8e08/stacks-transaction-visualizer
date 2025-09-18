import React from 'react';
import { useError } from '@/contexts/ErrorContext';
import ErrorMessage from './ErrorMessage';

interface ErrorDisplayProps {
  className?: string;
  showGlobalError?: boolean;
  maxDisplayErrors?: number;
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  className = '',
  showGlobalError = true,
  maxDisplayErrors = 5,
}) => {
  const { state, dismissError, retryError } = useError();

  const displayErrors = state.errors
    .filter(error => !error.dismissed)
    .slice(0, maxDisplayErrors);

  const handleRetry = (errorId: string, retryFn: () => void) => {
    retryError(errorId, retryFn);
  };

  const handleDismiss = (errorId: string) => {
    dismissError(errorId);
  };

  if (displayErrors.length === 0 && (!showGlobalError || !state.isGlobalError)) {
    return null;
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Global Error */}
      {showGlobalError && state.isGlobalError && state.globalError && (
        <ErrorMessage
          title="Critical Error"
          message={state.globalError.message}
          severity={state.globalError.severity}
          errorId={state.globalError.id}
          onRetry={state.globalError.retryable ? () => handleRetry(state.globalError!.id, () => {}) : undefined}
          onDismiss={() => handleDismiss(state.globalError!.id)}
          showDetails={process.env.NODE_ENV === 'development'}
          details={state.globalError.details}
        />
      )}

      {/* Regular Errors */}
      {displayErrors.map((error) => (
        <ErrorMessage
          key={error.id}
          title={`${error.source} Error`}
          message={error.message}
          severity={error.severity}
          errorId={error.id}
          onRetry={error.retryable ? () => handleRetry(error.id, () => {}) : undefined}
          onDismiss={() => handleDismiss(error.id)}
          showDetails={process.env.NODE_ENV === 'development'}
          details={error.details}
        />
      ))}

      {/* Show count if there are more errors */}
      {state.errors.length > maxDisplayErrors && (
        <div className="text-sm text-gray-500 dark:text-gray-400 text-center">
          {state.errors.length - maxDisplayErrors} more errors not shown
        </div>
      )}
    </div>
  );
};

export default ErrorDisplay;
