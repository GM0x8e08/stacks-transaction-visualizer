/**
 * Enhanced Error Handling for StacksTxViz
 * 
 * This module provides comprehensive error handling for transaction-related operations
 * including validation, network errors, API errors, and user-friendly recovery suggestions.
 */

import { ErrorSeverity } from '@/components/error/ErrorMessage';
import { ErrorAnalysis, RecoverySuggestion } from '@/utils/errorRecovery';
import { ErrorReport } from '@/utils/errorReporter';

// Enhanced error types specific to transaction operations
export interface TransactionError extends Error {
  code: string;
  context?: {
    transactionId?: string;
    operation?: string;
    retryCount?: number;
    lastAttempt?: number;
    apiEndpoint?: string;
    responseStatus?: number;
    responseData?: unknown;
  };
  severity: ErrorSeverity;
  recoverable: boolean;
  suggestions: RecoverySuggestion[];
}

// Error categories specific to transaction operations
export type TransactionErrorCategory = 
  | 'invalid_transaction_id'
  | 'network_timeout'
  | 'api_rate_limit'
  | 'api_server_error'
  | 'data_corruption'
  | 'validation_failure'
  | 'deserialization_error'
  | 'unknown_error';

// Error context for better debugging
export interface ErrorContext {
  transactionId?: string;
  operation: string;
  timestamp: number;
  userAgent: string;
  url: string;
  retryCount?: number;
  apiEndpoint?: string;
  responseStatus?: number;
  networkStatus?: 'online' | 'offline';
  memoryUsage?: number;
}

/**
 * Enhanced Error Handler for Transaction Operations
 */
export class EnhancedTransactionErrorHandler {
  private static errorCounts: Map<string, number> = new Map();
  private static lastErrorTime: Map<string, number> = new Map();

  /**
   * Create a transaction error with enhanced context
   */
  static createTransactionError(
    message: string,
    code: string,
    category: TransactionErrorCategory,
    context: ErrorContext,
    originalError?: Error
  ): TransactionError {
    const error = new Error(message) as TransactionError;
    error.code = code;
    error.context = {
      transactionId: context.transactionId,
      operation: context.operation,
      retryCount: context.retryCount,
      lastAttempt: context.timestamp,
      apiEndpoint: context.apiEndpoint,
      responseStatus: context.responseStatus
    };
    error.severity = this.getSeverityForCategory(category);
    error.recoverable = this.isRecoverable(category);
    error.suggestions = this.generateSuggestions(category, context, originalError);
    
    return error;
  }

  /**
   * Analyze and categorize transaction errors
   */
  static analyzeTransactionError(error: Error, _context: ErrorContext): ErrorAnalysis {
    // const errorMessage = error.message.toLowerCase();
    // const errorName = error.name.toLowerCase();
    
    // Determine error category
    let category: TransactionErrorCategory = 'unknown_error';
    
    if (this.isInvalidTransactionIdError(error)) {
      category = 'invalid_transaction_id';
    } else if (this.isNetworkTimeoutError(error)) {
      category = 'network_timeout';
    } else if (this.isApiRateLimitError(error)) {
      category = 'api_rate_limit';
    } else if (this.isApiServerError(error)) {
      category = 'api_server_error';
    } else if (this.isDataCorruptionError(error)) {
      category = 'data_corruption';
    } else if (this.isValidationError(error)) {
      category = 'validation_failure';
    } else if (this.isDeserializationError(error)) {
      category = 'deserialization_error';
    }

    return {
      errorType: category,
      category: this.mapToGeneralCategory(category),
      severity: this.getSeverityForCategory(category),
      suggestions: this.generateSuggestions(category, _context, error),
      canAutoRecover: this.isRecoverable(category),
      estimatedRecoveryTime: this.getEstimatedRecoveryTime(category)
    };
  }

  /**
   * Generate user-friendly error messages
   */
  static generateUserFriendlyMessage(error: TransactionError): string {
    const { code, context } = error;
    
    switch (code) {
      case 'INVALID_TX_ID':
        return `The transaction ID "${context?.transactionId}" is not valid. Please check the format and try again.`;
      
      case 'NETWORK_TIMEOUT':
        return 'The request timed out. This might be due to network issues or server overload.';
      
      case 'API_RATE_LIMIT':
        return 'Too many requests. Please wait a moment before trying again.';
      
      case 'API_SERVER_ERROR':
        return 'The server encountered an error. Please try again later.';
      
      case 'DATA_CORRUPTION':
        return 'The transaction data appears to be corrupted. Please try refreshing or contact support.';
      
      case 'VALIDATION_FAILURE':
        return 'The transaction data failed validation. Please check the transaction ID and try again.';
      
      case 'DESERIALIZATION_ERROR':
        return 'Failed to parse the transaction data. The data might be in an unexpected format.';
      
      default:
        return 'An unexpected error occurred. Please try again or contact support if the problem persists.';
    }
  }

  /**
   * Generate recovery suggestions based on error category
   */
  private static generateSuggestions(
    category: TransactionErrorCategory,
    _context: ErrorContext,
    _originalError?: Error
  ): RecoverySuggestion[] {
    const suggestions: RecoverySuggestion[] = [];

    switch (category) {
      case 'invalid_transaction_id':
        suggestions.push(
          {
            id: 'check_tx_id_format',
            title: 'Check Transaction ID Format',
            description: 'Ensure the transaction ID is a 64-character hexadecimal string.',
            action: 'Verify the transaction ID format and try again.',
            actionType: 'check',
            priority: 'high',
            autoExecutable: false,
            requiresUserConfirmation: false
          },
          {
            id: 'try_example_tx',
            title: 'Try Example Transaction',
            description: 'Test with a known working transaction ID.',
            action: 'Use the example transaction ID provided in the form.',
            actionType: 'custom',
            priority: 'medium',
            autoExecutable: false,
            requiresUserConfirmation: false
          }
        );
        break;

      case 'network_timeout':
        suggestions.push(
          {
            id: 'retry_request',
            title: 'Retry Request',
            description: 'Network timeouts are often temporary.',
            action: 'Try the request again.',
            actionType: 'retry',
            priority: 'high',
            autoExecutable: true,
            requiresUserConfirmation: false
          },
          {
            id: 'check_connection',
            title: 'Check Internet Connection',
            description: 'Verify your internet connection is stable.',
            action: 'Check your network settings.',
            actionType: 'check',
            priority: 'medium',
            autoExecutable: false,
            requiresUserConfirmation: false
          }
        );
        break;

      case 'api_rate_limit':
        suggestions.push(
          {
            id: 'wait_and_retry',
            title: 'Wait and Retry',
            description: 'Wait a few seconds before trying again.',
            action: 'The system will automatically retry after a delay.',
            actionType: 'retry',
            priority: 'high',
            autoExecutable: true,
            requiresUserConfirmation: false
          },
          {
            id: 'reduce_frequency',
            title: 'Reduce Request Frequency',
            description: 'Avoid making too many requests in a short time.',
            action: 'Wait longer between requests.',
            actionType: 'custom',
            priority: 'medium',
            autoExecutable: false,
            requiresUserConfirmation: false
          }
        );
        break;

      case 'api_server_error':
        suggestions.push(
          {
            id: 'retry_later',
            title: 'Retry Later',
            description: 'Server errors are often temporary.',
            action: 'Try again in a few minutes.',
            actionType: 'retry',
            priority: 'medium',
            autoExecutable: false,
            requiresUserConfirmation: false
          },
          {
            id: 'check_status',
            title: 'Check Service Status',
            description: 'Check if the API service is experiencing issues.',
            action: 'Visit the service status page.',
            actionType: 'check',
            priority: 'low',
            autoExecutable: false,
            requiresUserConfirmation: false
          }
        );
        break;

      case 'data_corruption':
        suggestions.push(
          {
            id: 'refresh_data',
            title: 'Refresh Data',
            description: 'Try fetching the transaction data again.',
            action: 'Refresh the page or retry the request.',
            actionType: 'reload',
            priority: 'high',
            autoExecutable: true,
            requiresUserConfirmation: false
          },
          {
            id: 'contact_support',
            title: 'Contact Support',
            description: 'If the problem persists, contact support.',
            action: 'Report the issue with transaction ID and error details.',
            actionType: 'contact',
            priority: 'low',
            autoExecutable: false,
            requiresUserConfirmation: true
          }
        );
        break;

      case 'validation_failure':
        suggestions.push(
          {
            id: 'check_tx_id',
            title: 'Check Transaction ID',
            description: 'Verify the transaction ID is correct and exists.',
            action: 'Double-check the transaction ID.',
            actionType: 'check',
            priority: 'high',
            autoExecutable: false,
            requiresUserConfirmation: false
          },
          {
            id: 'try_different_tx',
            title: 'Try Different Transaction',
            description: 'Test with a different transaction ID.',
            action: 'Use a known working transaction ID.',
            actionType: 'custom',
            priority: 'medium',
            autoExecutable: false,
            requiresUserConfirmation: false
          }
        );
        break;

      case 'deserialization_error':
        suggestions.push(
          {
            id: 'retry_request',
            title: 'Retry Request',
            description: 'The data format might have been corrupted during transmission.',
            action: 'Try fetching the data again.',
            actionType: 'retry',
            priority: 'high',
            autoExecutable: true,
            requiresUserConfirmation: false
          },
          {
            id: 'check_api_version',
            title: 'Check API Version',
            description: 'The API might have changed its response format.',
            action: 'Verify you are using the correct API version.',
            actionType: 'check',
            priority: 'medium',
            autoExecutable: false,
            requiresUserConfirmation: false
          }
        );
        break;

      default:
        suggestions.push(
          {
            id: 'retry_operation',
            title: 'Retry Operation',
            description: 'Try the operation again.',
            action: 'Retry the failed operation.',
            actionType: 'retry',
            priority: 'medium',
            autoExecutable: true,
            requiresUserConfirmation: false
          },
          {
            id: 'contact_support',
            title: 'Contact Support',
            description: 'If the problem persists, contact support.',
            action: 'Report the issue with error details.',
            actionType: 'contact',
            priority: 'low',
            autoExecutable: false,
            requiresUserConfirmation: true
          }
        );
    }

    return suggestions;
  }

  /**
   * Check if error is recoverable
   */
  private static isRecoverable(category: TransactionErrorCategory): boolean {
    const recoverableCategories: TransactionErrorCategory[] = [
      'network_timeout',
      'api_rate_limit',
      'api_server_error',
      'data_corruption',
      'deserialization_error'
    ];
    return recoverableCategories.includes(category);
  }

  /**
   * Get severity level for error category
   */
  private static getSeverityForCategory(category: TransactionErrorCategory): ErrorSeverity {
    const severityMap: Record<TransactionErrorCategory, ErrorSeverity> = {
      'invalid_transaction_id': 'medium',
      'network_timeout': 'medium',
      'api_rate_limit': 'low',
      'api_server_error': 'high',
      'data_corruption': 'high',
      'validation_failure': 'medium',
      'deserialization_error': 'medium',
      'unknown_error': 'high'
    };
    return severityMap[category] || 'high';
  }

  /**
   * Get estimated recovery time in seconds
   */
  private static getEstimatedRecoveryTime(category: TransactionErrorCategory): number {
    const timeMap: Record<TransactionErrorCategory, number> = {
      'invalid_transaction_id': 0, // User action required
      'network_timeout': 5, // Quick retry
      'api_rate_limit': 30, // Wait for rate limit reset
      'api_server_error': 60, // Server recovery time
      'data_corruption': 10, // Quick retry
      'validation_failure': 0, // User action required
      'deserialization_error': 5, // Quick retry
      'unknown_error': 30 // Conservative estimate
    };
    return timeMap[category] || 30;
  }

  /**
   * Map transaction error category to general category
   */
  private static mapToGeneralCategory(category: TransactionErrorCategory): 'network' | 'validation' | 'api' | 'permission' | 'data' | 'unknown' {
    const categoryMap: Record<TransactionErrorCategory, 'network' | 'validation' | 'api' | 'permission' | 'data' | 'unknown'> = {
      'invalid_transaction_id': 'validation',
      'network_timeout': 'network',
      'api_rate_limit': 'api',
      'api_server_error': 'api',
      'data_corruption': 'data',
      'validation_failure': 'validation',
      'deserialization_error': 'data',
      'unknown_error': 'unknown'
    };
    return categoryMap[category] || 'unknown';
  }

  /**
   * Error detection methods
   */
  private static isInvalidTransactionIdError(error: Error): boolean {
    const message = error.message.toLowerCase();
    return message.includes('invalid transaction') || 
           message.includes('transaction not found') ||
           message.includes('invalid tx id') ||
           message.includes('malformed transaction');
  }

  private static isNetworkTimeoutError(error: Error): boolean {
    const message = error.message.toLowerCase();
    const name = error.name.toLowerCase();
    return name.includes('timeout') || 
           message.includes('timeout') ||
           message.includes('network error') ||
           message.includes('connection timeout');
  }

  private static isApiRateLimitError(error: Error): boolean {
    const message = error.message.toLowerCase();
    return message.includes('rate limit') || 
           message.includes('too many requests') ||
           message.includes('429') ||
           message.includes('quota exceeded');
  }

  private static isApiServerError(error: Error): boolean {
    const message = error.message.toLowerCase();
    return message.includes('server error') || 
           message.includes('500') ||
           message.includes('502') ||
           message.includes('503') ||
           message.includes('504');
  }

  private static isDataCorruptionError(error: Error): boolean {
    const message = error.message.toLowerCase();
    return message.includes('corrupted') || 
           message.includes('invalid data') ||
           message.includes('malformed response') ||
           message.includes('parse error');
  }

  private static isValidationError(error: Error): boolean {
    const message = error.message.toLowerCase();
    return message.includes('validation') || 
           message.includes('invalid format') ||
           message.includes('schema error') ||
           message.includes('type error');
  }

  private static isDeserializationError(error: Error): boolean {
    const message = error.message.toLowerCase();
    return message.includes('deserialization') || 
           message.includes('parse error') ||
           message.includes('json error') ||
           message.includes('unexpected token');
  }

  /**
   * Track error frequency for better suggestions
   */
  static trackError(error: TransactionError): void {
    const key = `${error.code}_${error.context?.transactionId || 'unknown'}`;
    const count = this.errorCounts.get(key) || 0;
    this.errorCounts.set(key, count + 1);
    this.lastErrorTime.set(key, Date.now());
  }

  /**
   * Get error frequency for a specific error
   */
  static getErrorFrequency(error: TransactionError): number {
    const key = `${error.code}_${error.context?.transactionId || 'unknown'}`;
    return this.errorCounts.get(key) || 0;
  }

  /**
   * Check if error is happening too frequently
   */
  static isErrorTooFrequent(error: TransactionError, threshold: number = 3): boolean {
    return this.getErrorFrequency(error) >= threshold;
  }

  /**
   * Generate enhanced error report
   */
  static generateErrorReport(error: TransactionError, context: ErrorContext): ErrorReport {
    return {
      id: `tx_error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack
      },
      context: {
        url: context.url,
        userAgent: context.userAgent,
        viewport: {
          width: window.innerWidth,
          height: window.innerHeight
        },
        sessionId: this.generateSessionId(),
        userId: undefined // Not implemented yet
      },
      severity: error.severity,
      source: 'transaction_operation',
      metadata: {
        componentStack: error.stack,
        props: {
          transactionId: context.transactionId,
          operation: context.operation
        },
        state: {
          retryCount: context.retryCount,
          networkStatus: context.networkStatus
        },
        networkStatus: context.networkStatus,
        memoryUsage: context.memoryUsage,
        performanceMetrics: {
          loadTime: Date.now() - context.timestamp,
          renderTime: 0 // Not applicable for errors
        }
      },
      tags: ['transaction', error.code, context.operation],
      fingerprint: this.generateFingerprint(error, context)
    };
  }

  /**
   * Generate session ID for error tracking
   */
  private static generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Generate fingerprint for error grouping
   */
  private static generateFingerprint(error: TransactionError, context: ErrorContext): string {
    const key = `${error.code}_${context.operation}_${context.transactionId || 'unknown'}`;
    return btoa(key).replace(/[^a-zA-Z0-9]/g, '').substr(0, 16);
  }
}
