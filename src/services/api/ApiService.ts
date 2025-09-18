/**
 * API Service for StacksTxViz
 * 
 * This service handles all API communications with the Hiro API
 * and provides retry logic, caching, and error handling.
 */

import { 
  ApiResponse, 
  ApiError, 
  BaseTransaction, 
  ApiConfig, 
  RequestOptions, 
  CacheEntry, 
  RateLimitInfo,
  NetworkStatus 
} from '@/types/api';

class ApiService {
  private config: ApiConfig;
  private cache: Map<string, CacheEntry<unknown>> = new Map();
  private rateLimitInfo: RateLimitInfo | null = null;
  private networkStatus: NetworkStatus = {
    status: 'online',
    latency: 0,
    lastChecked: Date.now()
  };

  constructor() {
    this.config = {
      baseUrl: process.env.NEXT_PUBLIC_HIRO_API_URL || 'https://api.hiro.so/extended/v1',
      version: process.env.NEXT_PUBLIC_HIRO_API_VERSION || '',
      timeout: 10000, // 10 seconds
      retryAttempts: 3,
      retryDelay: 1000 // 1 second
    };
  }

  /**
   * Get the full API URL for an endpoint
   */
  private getApiUrl(endpoint: string): string {
    if (this.config.version) {
      return `${this.config.baseUrl}/${this.config.version}/${endpoint}`;
    }
    return `${this.config.baseUrl}/${endpoint}`;
  }

  /**
   * Check if a cached response is still valid
   */
  private isCacheValid<T>(entry: CacheEntry<T>): boolean {
    return Date.now() - entry.timestamp < entry.ttl;
  }

  /**
   * Get cached data if available and valid
   */
  private getCachedData<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (entry && this.isCacheValid(entry)) {
      return entry.data as T;
    }
    if (entry) {
      this.cache.delete(key); // Remove expired cache
    }
    return null;
  }

  /**
   * Cache data with TTL
   */
  private setCachedData<T>(key: string, data: T, ttl: number = 300000): void { // 5 minutes default
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  /**
   * Check rate limiting headers and update rate limit info
   */
  private updateRateLimitInfo(headers: Headers): void {
    const limit = headers.get('x-ratelimit-limit');
    const remaining = headers.get('x-ratelimit-remaining');
    const reset = headers.get('x-ratelimit-reset');
    const retryAfter = headers.get('retry-after');

    if (limit && remaining && reset) {
      this.rateLimitInfo = {
        limit: parseInt(limit, 10),
        remaining: parseInt(remaining, 10),
        reset: parseInt(reset, 10),
        retryAfter: retryAfter ? parseInt(retryAfter, 10) : undefined
      };
    }
  }

  /**
   * Check if we're being rate limited
   */
  private isRateLimited(): boolean {
    if (!this.rateLimitInfo) return false;
    return this.rateLimitInfo.remaining <= 0;
  }

  /**
   * Get delay for retry based on rate limiting
   */
  private getRetryDelay(attempt: number): number {
    if (this.rateLimitInfo?.retryAfter) {
      return this.rateLimitInfo.retryAfter * 1000; // Convert to milliseconds
    }
    return this.config.retryDelay * Math.pow(2, attempt - 1); // Exponential backoff
  }

  /**
   * Make HTTP request with retry logic
   */
  private async makeRequest<T>(
    url: string, 
    options: RequestOptions = {}
  ): Promise<ApiResponse<T>> {
    const {
      timeout = this.config.timeout,
      retries = this.config.retryAttempts,
      cache = true,
      cacheTTL = 300000
    } = options;

    const cacheKey = `api:${url}`;
    
    // Check cache first
    if (cache) {
      const cachedData = this.getCachedData<T>(cacheKey);
      if (cachedData) {
        return {
          data: cachedData,
          success: true,
          timestamp: Date.now()
        };
      }
    }

    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        // Check rate limiting
        if (this.isRateLimited()) {
          const delay = this.getRetryDelay(attempt);
          console.warn(`Rate limited. Waiting ${delay}ms before retry ${attempt}/${retries}`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }

        const startTime = Date.now();
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        // Update network status
        this.networkStatus = {
          status: 'online',
          latency: Date.now() - startTime,
          lastChecked: Date.now()
        };

        // Update rate limit info
        this.updateRateLimitInfo(response.headers);

        if (!response.ok) {
          if (response.status === 429) {
            // Rate limited
            const retryAfter = response.headers.get('retry-after');
            if (retryAfter) {
              this.rateLimitInfo = {
                ...this.rateLimitInfo!,
                retryAfter: parseInt(retryAfter, 10)
              };
            }
            throw new Error(`Rate limited. Status: ${response.status}`);
          }
          
          if (response.status >= 500) {
            // Server error - retry
            throw new Error(`Server error. Status: ${response.status}`);
          }
          
          // Client error - don't retry
          const errorData: ApiError = await response.json().catch(() => ({
            message: `HTTP ${response.status}: ${response.statusText}`,
            code: 'HTTP_ERROR',
            timestamp: Date.now()
          }));
          
          return {
            data: null as T,
            success: false,
            error: errorData.message,
            timestamp: Date.now()
          };
        }

        const data: T = await response.json();
        
        // Cache successful response
        if (cache) {
          this.setCachedData(cacheKey, data, cacheTTL);
        }

        return {
          data,
          success: true,
          timestamp: Date.now()
        };

      } catch (error) {
        lastError = error as Error;
        
        // Don't retry on certain errors
        if (error instanceof Error) {
          if (error.name === 'AbortError') {
            throw new Error('Request timeout');
          }
          if (error.message.includes('HTTP 4')) {
            // Client errors - don't retry
            break;
          }
        }

        // Wait before retry
        if (attempt < retries) {
          const delay = this.getRetryDelay(attempt);
          console.warn(`Request failed (attempt ${attempt}/${retries}). Retrying in ${delay}ms:`, error);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    // Update network status to offline
    this.networkStatus = {
      status: 'offline',
      latency: 0,
      lastChecked: Date.now(),
      error: lastError?.message
    };

    throw lastError || new Error('Request failed after all retries');
  }

  /**
   * Fetch transaction by ID
   */
  async getTransaction(txId: string, options?: RequestOptions): Promise<ApiResponse<BaseTransaction>> {
    const url = this.getApiUrl(`tx/${txId}`);
    return this.makeRequest<BaseTransaction>(url, options);
  }

  /**
   * Fetch multiple transactions
   */
  async getTransactions(txIds: string[], options?: RequestOptions): Promise<ApiResponse<BaseTransaction[]>> {
    const url = this.getApiUrl('transactions');
    const params = new URLSearchParams();
    txIds.forEach(id => params.append('txId', id));
    
    return this.makeRequest<BaseTransaction[]>(`${url}?${params.toString()}`, options);
  }

  /**
   * Get current network status
   */
  getNetworkStatus(): NetworkStatus {
    return { ...this.networkStatus };
  }

  /**
   * Get current rate limit info
   */
  getRateLimitInfo(): RateLimitInfo | null {
    return this.rateLimitInfo ? { ...this.rateLimitInfo } : null;
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }
}

// Export singleton instance
export const apiService = new ApiService();
export default apiService;
