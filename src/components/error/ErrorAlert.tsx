import React from 'react';
import ErrorMessage, { ErrorSeverity } from './ErrorMessage';

export interface ErrorAlertProps {
  error: Error | string;
  severity?: ErrorSeverity;
  onRetry?: () => void;
  onDismiss?: () => void;
  showDetails?: boolean;
  className?: string;
}

const ErrorAlert: React.FC<ErrorAlertProps> = ({
  error,
  severity = 'medium',
  onRetry,
  onDismiss,
  showDetails = false,
  className = '',
}) => {
  const errorMessage = typeof error === 'string' ? error : error.message;
  const errorStack = typeof error === 'string' ? undefined : error.stack;
  const errorName = typeof error === 'string' ? 'Error' : error.name;

  // Generate a simple error ID for tracking
  const errorId = `alert_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;

  return (
    <ErrorMessage
      title={`${errorName} occurred`}
      message={errorMessage}
      severity={severity}
      errorId={errorId}
      onRetry={onRetry}
      onDismiss={onDismiss}
      showDetails={showDetails}
      details={errorStack}
      className={className}
    />
  );
};

export default ErrorAlert;
