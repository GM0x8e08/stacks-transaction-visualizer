/**
 * API Utilities for StacksTxViz
 * 
 * This file contains utility functions for handling API responses,
 * errors, and loading states.
 */

import { ApiResponse, NetworkStatus } from '@/types/api';

/**
 * Check if an API response is successful
 */
export function isApiSuccess<T>(response: ApiResponse<T>): response is ApiResponse<T> & { success: true } {
  return response.success === true;
}

/**
 * Check if an API response has an error
 */
export function isApiError<T>(response: ApiResponse<T>): response is ApiResponse<T> & { error: string } {
  return response.success === false && !!response.error;
}

/**
 * Get user-friendly error message from API response
 */
export function getErrorMessage(response: ApiResponse<unknown>): string {
  if (isApiError(response)) {
    return response.error;
  }
  return 'An unknown error occurred';
}

/**
 * Check if error is a network error
 */
export function isNetworkError(error: unknown): boolean {
  if (error instanceof Error) {
    return error.message.includes('fetch') || 
           error.message.includes('network') || 
           error.message.includes('timeout') ||
           error.name === 'TypeError';
  }
  return false;
}

/**
 * Check if error is a rate limit error
 */
export function isRateLimitError(error: unknown): boolean {
  if (error instanceof Error) {
    return error.message.includes('rate limit') || 
           error.message.includes('429') ||
           error.message.includes('too many requests');
  }
  return false;
}

/**
 * Check if error is a timeout error
 */
export function isTimeoutError(error: unknown): boolean {
  if (error instanceof Error) {
    return error.message.includes('timeout') || 
           error.name === 'AbortError';
  }
  return false;
}

/**
 * Get retry delay based on error type
 */
export function getRetryDelay(error: unknown, attempt: number): number {
  const baseDelay = 1000; // 1 second
  
  if (isRateLimitError(error)) {
    return baseDelay * Math.pow(2, attempt); // Exponential backoff for rate limits
  }
  
  if (isTimeoutError(error)) {
    return baseDelay * attempt; // Linear backoff for timeouts
  }
  
  return baseDelay * Math.pow(1.5, attempt); // Moderate exponential backoff for other errors
}

/**
 * Check if error should trigger a retry
 */
export function shouldRetry(error: unknown, attempt: number, maxAttempts: number): boolean {
  if (attempt >= maxAttempts) {
    return false;
  }
  
  // Don't retry client errors (4xx) except rate limits
  if (error instanceof Error && error.message.includes('HTTP 4') && !isRateLimitError(error)) {
    return false;
  }
  
  // Retry network errors, timeouts, and rate limits
  return isNetworkError(error) || isTimeoutError(error) || isRateLimitError(error);
}

/**
 * Format error message for display to user
 */
export function formatUserError(error: unknown): string {
  if (isNetworkError(error)) {
    return 'Network connection failed. Please check your internet connection and try again.';
  }
  
  if (isRateLimitError(error)) {
    return 'Too many requests. Please wait a moment and try again.';
  }
  
  if (isTimeoutError(error)) {
    return 'Request timed out. The server may be slow. Please try again.';
  }
  
  if (error instanceof Error) {
    return error.message;
  }
  
  return 'An unexpected error occurred. Please try again.';
}

/**
 * Get loading state message based on attempt
 */
export function getLoadingMessage(attempt: number, maxAttempts: number): string {
  if (attempt === 1) {
    return 'Loading transaction...';
  }
  
  if (attempt <= maxAttempts) {
    return `Retrying... (${attempt}/${maxAttempts})`;
  }
  
  return 'Loading transaction...';
}

/**
 * Check if network status indicates connectivity issues
 */
export function hasConnectivityIssues(status: NetworkStatus): boolean {
  return status.status === 'offline' || 
         (status.status === 'degraded' && status.latency > 5000);
}

/**
 * Get network status message for display
 */
export function getNetworkStatusMessage(status: NetworkStatus): string {
  switch (status.status) {
    case 'online':
      return `Connected (${status.latency}ms)`;
    case 'degraded':
      return `Slow connection (${status.latency}ms)`;
    case 'offline':
      return 'Offline';
    default:
      return 'Unknown status';
  }
}

/**
 * Debounce function for API calls
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Throttle function for API calls
 */
export function throttle<T extends (...args: unknown[]) => unknown>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Create a cache key for API requests
 */
export function createCacheKey(endpoint: string, params: Record<string, unknown> = {}): string {
  const sortedParams = Object.keys(params)
    .sort()
    .map(key => `${key}=${params[key]}`)
    .join('&');
  
  return `${endpoint}${sortedParams ? `?${sortedParams}` : ''}`;
}

/**
 * Check if cache entry is expired
 */
export function isCacheExpired(timestamp: number, ttl: number): boolean {
  return Date.now() - timestamp > ttl;
}

/**
 * Format transaction ID for display
 */
export function formatTransactionId(txId: string, maxLength: number = 16): string {
  if (txId.length <= maxLength) {
    return txId;
  }
  
  const start = txId.substring(0, maxLength / 2);
  const end = txId.substring(txId.length - maxLength / 2);
  
  return `${start}...${end}`;
}

/**
 * Validate transaction ID format
 */
export function validateTransactionId(txId: string): { isValid: boolean; error?: string } {
  if (!txId || typeof txId !== 'string') {
    return { isValid: false, error: 'Transaction ID is required' };
  }
  
  if (txId.length !== 64) {
    return { isValid: false, error: 'Transaction ID must be 64 characters long' };
  }
  
  const hexPattern = /^[0-9a-fA-F]+$/;
  if (!hexPattern.test(txId)) {
    return { isValid: false, error: 'Transaction ID must contain only hexadecimal characters' };
  }
  
  return { isValid: true };
}
