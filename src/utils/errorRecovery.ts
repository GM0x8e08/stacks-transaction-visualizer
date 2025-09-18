import { ErrorSeverity } from '@/components/error/ErrorMessage';

export interface RecoverySuggestion {
  id: string;
  title: string;
  description: string;
  action: string;
  actionType: 'retry' | 'reload' | 'clear' | 'check' | 'contact' | 'custom';
  priority: 'low' | 'medium' | 'high';
  autoExecutable: boolean;
  requiresUserConfirmation: boolean;
}

export interface ErrorAnalysis {
  errorType: string;
  category: 'network' | 'validation' | 'api' | 'permission' | 'data' | 'unknown';
  severity: ErrorSeverity;
  suggestions: RecoverySuggestion[];
  canAutoRecover: boolean;
  estimatedRecoveryTime: number; // in seconds
}

export class ErrorRecoveryAnalyzer {
  private static analyzeError(error: Error, _context?: Record<string, unknown>): ErrorAnalysis {
    // const errorMessage = error.message.toLowerCase();
    // const errorName = error.name.toLowerCase();

    // Network-related errors
    if (this.isNetworkError(error)) {
      return {
        errorType: 'network',
        category: 'network',
        severity: 'medium',
        suggestions: [
          {
            id: 'check_connection',
            title: 'Check Internet Connection',
            description: 'Verify that you have a stable internet connection.',
            action: 'Check your network settings and try again.',
            actionType: 'check',
            priority: 'high',
            autoExecutable: false,
            requiresUserConfirmation: false,
          },
          {
            id: 'retry_request',
            title: 'Retry Request',
            description: 'The network issue might be temporary.',
            action: 'Try the operation again.',
            actionType: 'retry',
            priority: 'medium',
            autoExecutable: true,
            requiresUserConfirmation: false,
          },
          {
            id: 'reload_page',
            title: 'Reload Page',
            description: 'Refresh the page to reset the connection.',
            action: 'Reload the page.',
            actionType: 'reload',
            priority: 'low',
            autoExecutable: true,
            requiresUserConfirmation: true,
          },
        ],
        canAutoRecover: true,
        estimatedRecoveryTime: 30,
      };
    }

    // API-related errors
    if (this.isApiError(error)) {
      return {
        errorType: 'api',
        category: 'api',
        severity: 'high',
        suggestions: [
          {
            id: 'check_api_status',
            title: 'Check API Status',
            description: 'The API might be experiencing issues.',
            action: 'Check if the Stacks API is operational.',
            actionType: 'check',
            priority: 'high',
            autoExecutable: false,
            requiresUserConfirmation: false,
          },
          {
            id: 'retry_with_backoff',
            title: 'Retry with Backoff',
            description: 'Wait a moment and try again with exponential backoff.',
            action: 'Retry the request with a delay.',
            actionType: 'retry',
            priority: 'medium',
            autoExecutable: true,
            requiresUserConfirmation: false,
          },
          {
            id: 'try_alternative_endpoint',
            title: 'Try Alternative Endpoint',
            description: 'Switch to a different API endpoint if available.',
            action: 'Use fallback API endpoint.',
            actionType: 'custom',
            priority: 'low',
            autoExecutable: true,
            requiresUserConfirmation: false,
          },
        ],
        canAutoRecover: true,
        estimatedRecoveryTime: 60,
      };
    }

    // Validation errors
    if (this.isValidationError(error)) {
      return {
        errorType: 'validation',
        category: 'validation',
        severity: 'low',
        suggestions: [
          {
            id: 'check_input_format',
            title: 'Check Input Format',
            description: 'Verify that the transaction ID is in the correct format.',
            action: 'Ensure the transaction ID is a 64-character hex string.',
            actionType: 'check',
            priority: 'high',
            autoExecutable: false,
            requiresUserConfirmation: false,
          },
          {
            id: 'clear_and_retry',
            title: 'Clear and Retry',
            description: 'Clear the input field and try again.',
            action: 'Clear the input and enter a new transaction ID.',
            actionType: 'clear',
            priority: 'medium',
            autoExecutable: true,
            requiresUserConfirmation: false,
          },
        ],
        canAutoRecover: false,
        estimatedRecoveryTime: 10,
      };
    }

    // Permission errors
    if (this.isPermissionError(error)) {
      return {
        errorType: 'permission',
        category: 'permission',
        severity: 'high',
        suggestions: [
          {
            id: 'check_permissions',
            title: 'Check Permissions',
            description: 'Verify that you have the necessary permissions.',
            action: 'Check your account permissions and access rights.',
            actionType: 'check',
            priority: 'high',
            autoExecutable: false,
            requiresUserConfirmation: false,
          },
          {
            id: 'contact_support',
            title: 'Contact Support',
            description: 'If permissions seem correct, contact support.',
            action: 'Reach out to technical support for assistance.',
            actionType: 'contact',
            priority: 'medium',
            autoExecutable: false,
            requiresUserConfirmation: false,
          },
        ],
        canAutoRecover: false,
        estimatedRecoveryTime: 300,
      };
    }

    // Data errors
    if (this.isDataError(error)) {
      return {
        errorType: 'data',
        category: 'data',
        severity: 'medium',
        suggestions: [
          {
            id: 'verify_data_integrity',
            title: 'Verify Data Integrity',
            description: 'Check if the transaction data is valid and complete.',
            action: 'Verify the transaction exists and is accessible.',
            actionType: 'check',
            priority: 'high',
            autoExecutable: false,
            requiresUserConfirmation: false,
          },
          {
            id: 'try_different_transaction',
            title: 'Try Different Transaction',
            description: 'Test with a different transaction ID.',
            action: 'Enter a different transaction ID to test.',
            actionType: 'custom',
            priority: 'medium',
            autoExecutable: true,
            requiresUserConfirmation: false,
          },
        ],
        canAutoRecover: false,
        estimatedRecoveryTime: 30,
      };
    }

    // Unknown errors - generic suggestions
    return {
      errorType: 'unknown',
      category: 'unknown',
      severity: 'medium',
      suggestions: [
        {
          id: 'retry_operation',
          title: 'Retry Operation',
          description: 'Try the operation again as it might be a temporary issue.',
          action: 'Retry the failed operation.',
          actionType: 'retry',
          priority: 'medium',
          autoExecutable: true,
          requiresUserConfirmation: false,
        },
        {
          id: 'reload_application',
          title: 'Reload Application',
          description: 'Refresh the application to reset its state.',
          action: 'Reload the page to reset the application.',
          actionType: 'reload',
          priority: 'low',
          autoExecutable: true,
          requiresUserConfirmation: true,
        },
        {
          id: 'contact_support_generic',
          title: 'Contact Support',
          description: 'If the problem persists, contact technical support.',
          action: 'Reach out to support with error details.',
          actionType: 'contact',
          priority: 'low',
          autoExecutable: false,
          requiresUserConfirmation: false,
        },
      ],
      canAutoRecover: true,
      estimatedRecoveryTime: 60,
    };
  }

  private static isNetworkError(error: Error): boolean {
    const networkIndicators = [
      'network', 'connection', 'timeout', 'unreachable', 'refused',
      'fetch', 'aborted', 'cors', 'dns'
    ];
    
    return networkIndicators.some(indicator => 
      error.message.toLowerCase().includes(indicator) ||
      error.name.toLowerCase().includes(indicator)
    );
  }

  private static isApiError(error: Error): boolean {
    const apiIndicators = [
      'api', 'endpoint', 'server', 'http', 'status', 'response',
      '500', '502', '503', '504', 'rate limit', 'quota'
    ];
    
    return apiIndicators.some(indicator => 
      error.message.toLowerCase().includes(indicator)
    );
  }

  private static isValidationError(error: Error): boolean {
    const validationIndicators = [
      'validation', 'invalid', 'format', 'required', 'missing',
      'malformed', 'syntax', 'parse', 'decode'
    ];
    
    return validationIndicators.some(indicator => 
      error.message.toLowerCase().includes(indicator)
    );
  }

  private static isPermissionError(error: Error): boolean {
    const permissionIndicators = [
      'permission', 'unauthorized', 'forbidden', 'access denied',
      '403', '401', 'auth', 'authentication'
    ];
    
    return permissionIndicators.some(indicator => 
      error.message.toLowerCase().includes(indicator)
    );
  }

  private static isDataError(error: Error): boolean {
    const dataIndicators = [
      'data', 'not found', '404', 'empty', 'null', 'undefined',
      'corrupt', 'invalid data', 'malformed data'
    ];
    
    return dataIndicators.some(indicator => 
      error.message.toLowerCase().includes(indicator)
    );
  }

  public static analyze(error: Error, context?: Record<string, unknown>): ErrorAnalysis {
    return this.analyzeError(error, context);
  }

  public static getQuickRecoveryAction(error: Error): RecoverySuggestion | null {
    const analysis = this.analyze(error);
    
    // Return the highest priority auto-executable suggestion
    const autoExecutable = analysis.suggestions
      .filter(s => s.autoExecutable)
      .sort((a, b) => {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      });

    return autoExecutable[0] || null;
  }

  public static getRecoveryInstructions(error: Error): string[] {
    const analysis = this.analyze(error);
    return analysis.suggestions.map(s => `${s.title}: ${s.description}`);
  }
}

export default ErrorRecoveryAnalyzer;
