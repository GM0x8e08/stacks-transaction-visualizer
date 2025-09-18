/**
 * useTransactionApi Hook
 * 
 * This React hook provides a clean interface for fetching transaction data
 * with loading states, error handling, and caching.
 */

import { useState, useCallback, useRef } from 'react';
import { BaseTransaction, ApiResponse } from '@/types/api';
import transactionService from '@/services/api/TransactionService';
import { 
  isApiSuccess, 
  isApiError, 
  formatUserError, 
  validateTransactionId 
} from '@/utils/apiUtils';
import { 
  EnhancedTransactionErrorHandler, 
  TransactionError, 
  ErrorContext 
} from '@/utils/enhancedErrorHandling';

interface UseTransactionApiState {
  data: BaseTransaction | null;
  loading: boolean;
  error: string | null;
  transactionError: TransactionError | null;
  errorContext: ErrorContext | null;
  retryCount: number;
  networkStatus: 'online' | 'offline' | 'degraded';
}

interface UseTransactionApiReturn extends UseTransactionApiState {
  fetchTransaction: (txId: string, useCache?: boolean) => Promise<void>;
  clearError: () => void;
  clearData: () => void;
  retry: () => Promise<void>;
  isValidating: boolean;
  handleRetry: () => void;
  handleSuggestionAction: (suggestion: any) => void;
}

/**
 * Hook for managing transaction API calls
 * 
 * @param options - Configuration options
 * @returns API state and methods
 */
export function useTransactionApi(): UseTransactionApiReturn {
  const [state, setState] = useState<UseTransactionApiState>({
    data: null,
    loading: false,
    error: null,
    transactionError: null,
    errorContext: null,
    retryCount: 0,
    networkStatus: 'online'
  });

  const lastTxIdRef = useRef<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  /**
   * Update state with a partial update
   */
  const updateState = useCallback((updates: Partial<UseTransactionApiState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  /**
   * Clear error state
   */
  const clearError = useCallback(() => {
    updateState({ 
      error: null, 
      transactionError: null, 
      errorContext: null, 
      retryCount: 0 
    });
  }, [updateState]);

  /**
   * Clear data state
   */
  const clearData = useCallback(() => {
    updateState({ 
      data: null, 
      error: null, 
      transactionError: null, 
      errorContext: null, 
      retryCount: 0 
    });
  }, [updateState]);

  /**
   * Fetch transaction data
   */
  const fetchTransaction = useCallback(async (txId: string, useCache: boolean = true) => {
    // Cancel any ongoing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Validate transaction ID
    const validation = validateTransactionId(txId);
    if (!validation.isValid) {
      const errorContext: ErrorContext = {
        transactionId: txId,
        operation: 'validate_transaction_id',
        timestamp: Date.now(),
        userAgent: navigator.userAgent,
        url: window.location.href,
        networkStatus: navigator.onLine ? 'online' : 'offline'
      };

      const transactionError = EnhancedTransactionErrorHandler.createTransactionError(
        validation.error || 'Invalid transaction ID',
        'INVALID_TX_ID',
        'invalid_transaction_id',
        errorContext
      );

      updateState({
        data: null,
        loading: false,
        error: validation.error || 'Invalid transaction ID',
        transactionError,
        errorContext,
        retryCount: 0
      });
      return;
    }

    // Store the transaction ID for retry
    lastTxIdRef.current = txId;

    // Update loading state
    updateState({
      loading: true,
      error: null,
      retryCount: 0
    });

    try {
      const response: ApiResponse<BaseTransaction> = await transactionService.fetchTransaction(txId, useCache);

      if (isApiSuccess(response)) {
        updateState({
          data: response.data,
          loading: false,
          error: null,
          retryCount: 0,
          networkStatus: 'online'
        });
      } else if (isApiError(response)) {
        updateState({
          data: null,
          loading: false,
          error: response.error,
          retryCount: 0
        });
      } else {
        updateState({
          data: null,
          loading: false,
          error: 'Unknown error occurred',
          retryCount: 0
        });
      }
    } catch (error) {
      const errorContext: ErrorContext = {
        transactionId: txId,
        operation: 'fetch_transaction',
        timestamp: Date.now(),
        userAgent: navigator.userAgent,
        url: window.location.href,
        networkStatus: navigator.onLine ? 'online' : 'offline',
        retryCount: state.retryCount
      };

      // Determine error category based on error type
      let errorCategory: 'network_timeout' | 'api_rate_limit' | 'api_server_error' | 'unknown_error' = 'unknown_error';
      
      if (error instanceof Error) {
        const errorMessage = error.message.toLowerCase();
        if (errorMessage.includes('timeout') || errorMessage.includes('network')) {
          errorCategory = 'network_timeout';
        } else if (errorMessage.includes('rate limit') || errorMessage.includes('429')) {
          errorCategory = 'api_rate_limit';
        } else if (errorMessage.includes('server error') || errorMessage.includes('5')) {
          errorCategory = 'api_server_error';
        }
      }

      const transactionError = EnhancedTransactionErrorHandler.createTransactionError(
        formatUserError(error),
        errorCategory.toUpperCase(),
        errorCategory,
        errorContext,
        error instanceof Error ? error : new Error(String(error))
      );

      // Track the error
      EnhancedTransactionErrorHandler.trackError(transactionError);

      updateState({
        data: null,
        loading: false,
        error: formatUserError(error),
        transactionError,
        errorContext,
        retryCount: 0,
        networkStatus: 'offline'
      });
    }
  }, [updateState]);

  /**
   * Retry the last transaction fetch
   */
  const retry = useCallback(async () => {
    if (lastTxIdRef.current) {
      await fetchTransaction(lastTxIdRef.current, false); // Don't use cache for retry
    }
  }, [fetchTransaction]);

  /**
   * Check if currently validating (loading with retry)
   */
  const isValidating = state.loading && state.retryCount > 0;

  /**
   * Handle retry action
   */
  const handleRetry = useCallback(() => {
    if (lastTxIdRef.current) {
      fetchTransaction(lastTxIdRef.current, false);
    }
  }, [fetchTransaction]);

  /**
   * Handle suggestion actions
   */
  const handleSuggestionAction = useCallback((suggestion: any) => {
    switch (suggestion.actionType) {
      case 'retry':
        handleRetry();
        break;
      case 'reload':
        window.location.reload();
        break;
      case 'clear':
        clearError();
        break;
      case 'check':
        window.open('https://status.hiro.so/', '_blank');
        break;
      case 'contact':
        window.open('https://github.com/hirosystems/stacks-transaction-visualizer/issues', '_blank');
        break;
      default:
        console.log('Custom action:', suggestion.action);
    }
  }, [handleRetry, clearError]);

  return {
    ...state,
    fetchTransaction,
    clearError,
    clearData,
    retry,
    isValidating,
    handleRetry,
    handleSuggestionAction
  };
}

/**
 * Hook for managing multiple transactions
 */
export function useTransactionsApi() {
  const [state, setState] = useState<{
    data: BaseTransaction[];
    loading: boolean;
    error: string | null;
  }>({
    data: [],
    loading: false,
    error: null
  });

  const fetchTransactions = useCallback(async (txIds: string[], useCache: boolean = true) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const response = await transactionService.fetchTransactions(txIds, useCache);

      if (isApiSuccess(response)) {
        setState({
          data: response.data || [],
          loading: false,
          error: null
        });
      } else if (isApiError(response)) {
        setState({
          data: [],
          loading: false,
          error: response.error
        });
      } else {
        setState({
          data: [],
          loading: false,
          error: 'Unknown error occurred'
        });
      }
    } catch (error) {
      setState({
        data: [],
        loading: false,
        error: formatUserError(error)
      });
    }
  }, []);

  const clearData = useCallback(() => {
    setState({ data: [], loading: false, error: null });
  }, []);

  return {
    ...state,
    fetchTransactions,
    clearData
  };
}

export default useTransactionApi;
