import { useCallback } from 'react';
import { useErrorHandler } from '@/contexts/ErrorContext';
import errorReporter, { getErrorStats, exportErrorReports } from '@/utils/errorReporter';
import { ErrorSeverity } from '@/components/error/ErrorMessage';

export interface UseErrorReporterReturn {
  reportError: (
    error: Error | string,
    source?: string,
    severity?: ErrorSeverity,
    metadata?: Record<string, unknown>
  ) => string;
  reportAndHandleError: (
    error: Error | string,
    source?: string,
    severity?: ErrorSeverity,
    metadata?: Record<string, unknown>,
    retryable?: boolean
  ) => string;
  getErrorStats: () => any;
  exportErrorReports: () => string;
  clearReports: () => void;
  setUserId: (userId: string) => void;
}

export const useErrorReporter = (): UseErrorReporterReturn => {
  const { handleError } = useErrorHandler();

  const reportErrorWithContext = useCallback((
    error: Error | string,
    source: string = 'Unknown',
    severity: ErrorSeverity = 'medium',
    metadata: Record<string, unknown> = {}
  ): string => {
    const errorObj = typeof error === 'string' ? new Error(error) : error;
    return errorReporter.report(errorObj, source, severity, metadata);
  }, []);

  const reportAndHandleError = useCallback((
    error: Error | string,
    source: string = 'Unknown',
    severity: ErrorSeverity = 'medium',
    metadata: Record<string, unknown> = {},
    _retryable: boolean = false
  ): string => {
    // Report the error
    const reportId = reportErrorWithContext(error, source, severity, metadata);
    
    // Add to error context
    // const errorId = handleError(error, severity, source, retryable);
    
    return reportId;
  }, [reportErrorWithContext, handleError]);

  const getErrorStatsWithContext = useCallback(() => {
    return getErrorStats();
  }, []);

  const exportErrorReportsWithContext = useCallback(() => {
    return exportErrorReports();
  }, []);

  const clearReportsWithContext = useCallback(() => {
    errorReporter.clearReports();
  }, []);

  const setUserIdWithContext = useCallback((userId: string) => {
    errorReporter.setUserId(userId);
  }, []);

  return {
    reportError: reportErrorWithContext,
    reportAndHandleError,
    getErrorStats: getErrorStatsWithContext,
    exportErrorReports: exportErrorReportsWithContext,
    clearReports: clearReportsWithContext,
    setUserId: setUserIdWithContext,
  };
};

export default useErrorReporter;
