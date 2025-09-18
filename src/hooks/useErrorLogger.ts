import { useCallback } from 'react';
import { useErrorHandler } from '@/contexts/ErrorContext';
import errorLogger from '@/utils/errorLogger';
import { ErrorSeverity } from '@/components/error/ErrorMessage';

export interface UseErrorLoggerReturn {
  logError: (error: Error | string, source?: string, details?: Record<string, unknown>) => string;
  logWarning: (message: string, source?: string, details?: Record<string, unknown>) => string;
  logInfo: (message: string, source?: string, details?: Record<string, unknown>) => string;
  logCritical: (message: string, source?: string, details?: Record<string, unknown>) => string;
  handleAndLogError: (
    error: Error | string,
    severity?: ErrorSeverity,
    source?: string,
    details?: Record<string, unknown>,
    retryable?: boolean
  ) => string;
  getLogs: (level?: ErrorSeverity, source?: string) => any[];
  clearLogs: () => void;
  exportLogs: () => string;
}

export const useErrorLogger = (): UseErrorLoggerReturn => {
  const { handleError } = useErrorHandler();

  const handleAndLogError = useCallback((
    error: Error | string,
    severity: ErrorSeverity = 'medium',
    source: string = 'Unknown',
    details?: Record<string, unknown>,
    retryable: boolean = false
  ): string => {
    // Log the error
    // const logId = typeof error === 'string' 
    //   ? errorLogger.log(error, severity, source, details)
    //   : errorLogger.logError(error, source, details);

    // Add to error context
    const errorId = handleError(error, severity, source, retryable);

    return errorId;
  }, [handleError]);

  const logErrorWithContext = useCallback((
    error: Error | string,
    source?: string,
    details?: Record<string, unknown>
  ): string => {
    return typeof error === 'string' 
      ? errorLogger.log(error, 'high', source, details)
      : errorLogger.logError(error, source, details);
  }, []);

  const logWarningWithContext = useCallback((
    message: string,
    source?: string,
    details?: Record<string, unknown>
  ): string => {
    return errorLogger.log(message, 'low', source, details);
  }, []);

  const logInfoWithContext = useCallback((
    message: string,
    source?: string,
    details?: Record<string, unknown>
  ): string => {
    return errorLogger.log(message, 'medium', source, details);
  }, []);

  const logCriticalWithContext = useCallback((
    message: string,
    source?: string,
    details?: Record<string, unknown>
  ): string => {
    return errorLogger.log(message, 'critical', source, details);
  }, []);

  const getLogs = useCallback((level?: ErrorSeverity, source?: string) => {
    return errorLogger.getLogs(level, source);
  }, []);

  const clearLogs = useCallback(() => {
    errorLogger.clearLogs();
  }, []);

  const exportLogs = useCallback(() => {
    return errorLogger.exportLogs();
  }, []);

  return {
    logError: logErrorWithContext,
    logWarning: logWarningWithContext,
    logInfo: logInfoWithContext,
    logCritical: logCriticalWithContext,
    handleAndLogError,
    getLogs,
    clearLogs,
    exportLogs,
  };
};

export default useErrorLogger;
