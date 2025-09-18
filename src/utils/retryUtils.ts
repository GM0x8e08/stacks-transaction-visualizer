export interface RetryConfig {
  maxAttempts: number;
  baseDelay: number; // in milliseconds
  maxDelay: number; // in milliseconds
  backoffMultiplier: number;
  jitter: boolean; // adds randomness to prevent thundering herd
  retryCondition?: (error: Error) => boolean;
}

export interface RetryResult<T> {
  success: boolean;
  data?: T;
  error?: Error;
  attempts: number;
  totalTime: number;
}

const defaultConfig: RetryConfig = {
  maxAttempts: 3,
  baseDelay: 1000,
  maxDelay: 10000,
  backoffMultiplier: 2,
  jitter: true,
  retryCondition: (error: Error) => {
    // Default retry condition: retry on network errors, timeouts, and 5xx errors
    const retryableErrors = [
      'NetworkError',
      'TimeoutError',
      'AbortError',
      'TypeError', // Often network-related
    ];
    
    const retryableMessages = [
      'fetch',
      'network',
      'timeout',
      'connection',
      'unreachable',
      'refused',
    ];

    return retryableErrors.some(errorType => error.name.includes(errorType)) ||
           retryableMessages.some(msg => error.message.toLowerCase().includes(msg));
  },
};

export class RetryManager {
  private config: RetryConfig;

  constructor(config: Partial<RetryConfig> = {}) {
    this.config = { ...defaultConfig, ...config };
  }

  private calculateDelay(attempt: number): number {
    const exponentialDelay = this.config.baseDelay * Math.pow(this.config.backoffMultiplier, attempt - 1);
    const cappedDelay = Math.min(exponentialDelay, this.config.maxDelay);
    
    if (this.config.jitter) {
      // Add jitter: ±25% randomness
      const jitterRange = cappedDelay * 0.25;
      const jitter = (Math.random() - 0.5) * 2 * jitterRange;
      return Math.max(0, cappedDelay + jitter);
    }
    
    return cappedDelay;
  }

  private async sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async execute<T>(
    operation: () => Promise<T>,
    customConfig?: Partial<RetryConfig>
  ): Promise<RetryResult<T>> {
    const config = { ...this.config, ...customConfig };
    const startTime = Date.now();
    let lastError: Error | undefined;

    for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
      try {
        const data = await operation();
        return {
          success: true,
          data,
          attempts: attempt,
          totalTime: Date.now() - startTime,
        };
      } catch (error) {
        lastError = error as Error;
        
        // Check if we should retry
        if (attempt === config.maxAttempts || !config.retryCondition!(lastError)) {
          break;
        }

        // Calculate delay and wait
        const delay = this.calculateDelay(attempt);
        await this.sleep(delay);
      }
    }

    return {
      success: false,
      error: lastError,
      attempts: config.maxAttempts,
      totalTime: Date.now() - startTime,
    };
  }
}

// Convenience function for simple retry operations
export async function withRetry<T>(
  operation: () => Promise<T>,
  config?: Partial<RetryConfig>
): Promise<T> {
  const retryManager = new RetryManager(config);
  const result = await retryManager.execute(operation);
  
  if (result.success) {
    return result.data!;
  }
  
  throw result.error;
}

// Specialized retry configurations for different scenarios
export const retryConfigs = {
  // For API calls
  api: {
    maxAttempts: 3,
    baseDelay: 1000,
    maxDelay: 5000,
    backoffMultiplier: 2,
    jitter: true,
    retryCondition: (error: Error) => {
      // const retryableStatusCodes = [408, 429, 500, 502, 503, 504];
      const isNetworkError = error.name === 'TypeError' && error.message.includes('fetch');
      const isTimeoutError = error.message.toLowerCase().includes('timeout');
      const isAbortError = error.name === 'AbortError';
      
      return isNetworkError || isTimeoutError || isAbortError;
    },
  } as RetryConfig,

  // For file operations
  file: {
    maxAttempts: 2,
    baseDelay: 500,
    maxDelay: 2000,
    backoffMultiplier: 1.5,
    jitter: false,
    retryCondition: (error: Error) => {
      return error.message.toLowerCase().includes('busy') ||
             error.message.toLowerCase().includes('locked');
    },
  } as RetryConfig,

  // For critical operations
  critical: {
    maxAttempts: 5,
    baseDelay: 2000,
    maxDelay: 30000,
    backoffMultiplier: 2,
    jitter: true,
    retryCondition: (error: Error) => {
      // Retry on almost any error for critical operations
      return !error.message.toLowerCase().includes('unauthorized') &&
             !error.message.toLowerCase().includes('forbidden');
    },
  } as RetryConfig,

  // For user-initiated actions
  userAction: {
    maxAttempts: 2,
    baseDelay: 500,
    maxDelay: 2000,
    backoffMultiplier: 1.5,
    jitter: false,
    retryCondition: (error: Error) => {
      return error.name === 'TypeError' || 
             error.message.toLowerCase().includes('network');
    },
  } as RetryConfig,
};

// Hook for React components
export function useRetry() {
  const createRetryManager = (config?: Partial<RetryConfig>) => {
    return new RetryManager(config);
  };

  const retryWithConfig = async <T>(
    operation: () => Promise<T>,
    configName: keyof typeof retryConfigs
  ): Promise<RetryResult<T>> => {
    const retryManager = new RetryManager(retryConfigs[configName]);
    return retryManager.execute(operation);
  };

  return {
    createRetryManager,
    retryWithConfig,
    retryConfigs,
  };
}

export default RetryManager;
