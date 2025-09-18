import { useState, useCallback } from 'react';
import { useErrorLogger } from './useErrorLogger';
import { RetryManager, RetryConfig, RetryResult } from '@/utils/retryUtils';
import { ErrorSeverity } from '@/components/error/ErrorMessage';

export interface UseRetryWithErrorReturn {
  isRetrying: boolean;
  retryCount: number;
  executeWithRetry: <T>(
    operation: () => Promise<T>,
    config?: Partial<RetryConfig>,
    source?: string
  ) => Promise<T | null>;
  executeWithRetryAndLog: <T>(
    operation: () => Promise<T>,
    config?: Partial<RetryConfig>,
    source?: string,
    severity?: ErrorSeverity
  ) => Promise<T | null>;
  reset: () => void;
}

export const useRetryWithError = (): UseRetryWithErrorReturn => {
  const [isRetrying, setIsRetrying] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const { handleAndLogError } = useErrorLogger();

  const executeWithRetry = useCallback(async <T>(
    operation: () => Promise<T>,
    config?: Partial<RetryConfig>,
    source: string = 'Unknown'
  ): Promise<T | null> => {
    setIsRetrying(true);
    setRetryCount(0);

    try {
      const retryManager = new RetryManager(config);
      const result: RetryResult<T> = await retryManager.execute(operation);

      setRetryCount(result.attempts);

      if (result.success) {
        return result.data!;
      } else {
        // Log the final error
        handleAndLogError(
          result.error!,
          'high',
          source,
          {
            attempts: result.attempts,
            totalTime: result.totalTime,
            retryConfig: config,
          }
        );
        return null;
      }
    } catch (error) {
      // This shouldn't happen, but just in case
      handleAndLogError(
        error as Error,
        'critical',
        source,
        { retryConfig: config }
      );
      return null;
    } finally {
      setIsRetrying(false);
    }
  }, [handleAndLogError]);

  const executeWithRetryAndLog = useCallback(async <T>(
    operation: () => Promise<T>,
    config?: Partial<RetryConfig>,
    source: string = 'Unknown',
    severity: ErrorSeverity = 'medium'
  ): Promise<T | null> => {
    setIsRetrying(true);
    setRetryCount(0);

    try {
      const retryManager = new RetryManager(config);
      const result: RetryResult<T> = await retryManager.execute(operation);

      setRetryCount(result.attempts);

      if (result.success) {
        // Log successful retry if it took multiple attempts
        if (result.attempts > 1) {
          handleAndLogError(
            `Operation succeeded after ${result.attempts} attempts`,
            'low',
            source,
            {
              attempts: result.attempts,
              totalTime: result.totalTime,
              retryConfig: config,
            }
          );
        }
        return result.data!;
      } else {
        // Log the final error with specified severity
        handleAndLogError(
          result.error!,
          severity,
          source,
          {
            attempts: result.attempts,
            totalTime: result.totalTime,
            retryConfig: config,
          }
        );
        return null;
      }
    } catch (error) {
      // This shouldn't happen, but just in case
      handleAndLogError(
        error as Error,
        'critical',
        source,
        { retryConfig: config }
      );
      return null;
    } finally {
      setIsRetrying(false);
    }
  }, [handleAndLogError]);

  const reset = useCallback(() => {
    setIsRetrying(false);
    setRetryCount(0);
  }, []);

  return {
    isRetrying,
    retryCount,
    executeWithRetry,
    executeWithRetryAndLog,
    reset,
  };
};

export default useRetryWithError;
