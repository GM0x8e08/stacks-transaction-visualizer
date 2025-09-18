/**
 * Transaction Service for StacksTxViz
 * 
 * This service provides high-level methods for fetching and processing
 * Stacks transactions using the underlying API service.
 */

import { BaseTransaction, TransactionType, ApiResponse } from '@/types/api';
import apiService from './ApiService';

class TransactionService {
  /**
   * Fetch a single transaction by ID
   * 
   * @param txId - The transaction ID to fetch
   * @param useCache - Whether to use cached data if available
   * @returns Promise resolving to transaction data or error
   */
  async fetchTransaction(txId: string, useCache: boolean = true): Promise<ApiResponse<BaseTransaction>> {
    try {
      // Validate transaction ID format
      if (!this.isValidTransactionId(txId)) {
        return {
          data: null,
          success: false,
          error: 'Invalid transaction ID format. Must be 64 characters long hex string.',
          timestamp: Date.now()
        };
      }

      const response = await apiService.getTransaction(txId, {
        cache: useCache,
        cacheTTL: 300000 // 5 minutes
      });

      return response;
    } catch (error) {
      return {
        data: null,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        timestamp: Date.now()
      };
    }
  }

  /**
   * Fetch multiple transactions by IDs
   * 
   * @param txIds - Array of transaction IDs to fetch
   * @param useCache - Whether to use cached data if available
   * @returns Promise resolving to array of transaction data
   */
  async fetchTransactions(txIds: string[], useCache: boolean = true): Promise<ApiResponse<BaseTransaction[]>> {
    try {
      // Validate all transaction IDs
      const invalidIds = txIds.filter(id => !this.isValidTransactionId(id));
      if (invalidIds.length > 0) {
        return {
          data: null,
          success: false,
          error: `Invalid transaction IDs: ${invalidIds.join(', ')}`,
          timestamp: Date.now()
        };
      }

      const response = await apiService.getTransactions(txIds, {
        cache: useCache,
        cacheTTL: 300000 // 5 minutes
      });

      return response;
    } catch (error) {
      return {
        data: null,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        timestamp: Date.now()
      };
    }
  }

  /**
   * Get transaction type from transaction data
   * 
   * @param transaction - The transaction data
   * @returns The transaction type
   */
  getTransactionType(transaction: BaseTransaction): TransactionType {
    return transaction.tx_type;
  }

  /**
   * Check if transaction is a token transfer
   * 
   * @param transaction - The transaction data
   * @returns True if it's a token transfer
   */
  isTokenTransfer(transaction: BaseTransaction): boolean {
    return transaction.tx_type === 'token_transfer' && !!transaction.token_transfer;
  }

  /**
   * Check if transaction is a smart contract deployment
   * 
   * @param transaction - The transaction data
   * @returns True if it's a smart contract deployment
   */
  isSmartContract(transaction: BaseTransaction): boolean {
    return transaction.tx_type === 'smart_contract' && !!transaction.smart_contract;
  }

  /**
   * Check if transaction is a contract call
   * 
   * @param transaction - The transaction data
   * @returns True if it's a contract call
   */
  isContractCall(transaction: BaseTransaction): boolean {
    return transaction.tx_type === 'contract_call' && !!transaction.contract_call;
  }

  /**
   * Get transaction status with user-friendly message
   * 
   * @param transaction - The transaction data
   * @returns Status message
   */
  getTransactionStatusMessage(transaction: BaseTransaction): string {
    switch (transaction.tx_status) {
      case 'success':
        return 'Transaction completed successfully';
      case 'pending':
        return 'Transaction is pending confirmation';
      case 'failed':
        return 'Transaction failed';
      default:
        return 'Unknown status';
    }
  }

  /**
   * Get transaction summary for display
   * 
   * @param transaction - The transaction data
   * @returns Summary object with key information
   */
  getTransactionSummary(transaction: BaseTransaction) {
    const summary = {
      id: transaction.tx_id,
      type: transaction.tx_type,
      status: transaction.tx_status,
      statusMessage: this.getTransactionStatusMessage(transaction),
      fee: transaction.fee,
      sender: transaction.sender_address,
      blockHeight: transaction.block_height,
      timestamp: transaction.block_time_iso,
      canonical: transaction.canonical
    };

    // Add type-specific information
    if (this.isTokenTransfer(transaction) && transaction.token_transfer) {
      return {
        ...summary,
        recipient: transaction.token_transfer.recipient_address,
        amount: transaction.token_transfer.amount,
        asset: transaction.token_transfer.asset_identifier,
        memo: transaction.token_transfer.memo
      };
    }

    if (this.isSmartContract(transaction) && transaction.smart_contract) {
      return {
        ...summary,
        contractId: transaction.smart_contract.contract_id,
        sourceCode: transaction.smart_contract.source_code,
        clarityVersion: transaction.smart_contract.clarity_version
      };
    }

    if (this.isContractCall(transaction) && transaction.contract_call) {
      return {
        ...summary,
        contractId: transaction.contract_call.contract_id,
        functionName: transaction.contract_call.function_name,
        functionSignature: transaction.contract_call.function_signature,
        args: transaction.contract_call.function_args
      };
    }

    return summary;
  }

  /**
   * Validate transaction ID format
   * 
   * @param txId - The transaction ID to validate
   * @returns True if valid
   */
  private isValidTransactionId(txId: string): boolean {
    // Stacks transaction IDs are typically 64 characters long hex strings
    const hexPattern = /^[0-9a-fA-F]{64}$/;
    return hexPattern.test(txId);
  }

  /**
   * Get network status
   * 
   * @returns Current network status
   */
  getNetworkStatus() {
    return apiService.getNetworkStatus();
  }

  /**
   * Get rate limit information
   * 
   * @returns Current rate limit info
   */
  getRateLimitInfo() {
    return apiService.getRateLimitInfo();
  }

  /**
   * Clear transaction cache
   */
  clearCache() {
    apiService.clearCache();
  }

  /**
   * Get cache statistics
   * 
   * @returns Cache statistics
   */
  getCacheStats() {
    return apiService.getCacheStats();
  }
}

// Export singleton instance
export const transactionService = new TransactionService();
export default transactionService;
