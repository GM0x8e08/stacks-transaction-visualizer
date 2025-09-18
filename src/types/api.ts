/**
 * API Types for StacksTxViz
 * 
 * This file contains TypeScript interfaces for all API responses
 * and request parameters used in the application.
 */

// Base API response structure
export interface ApiResponse<T> {
  data: T | null;
  success: boolean;
  error?: string;
  timestamp: number;
}

// Error response structure
export interface ApiError {
  message: string;
  code: string;
  details?: Record<string, unknown>;
  timestamp: number;
}

// Stacks Transaction Types
export type TransactionType = 'token_transfer' | 'smart_contract' | 'contract_call';

// Base transaction interface
export interface BaseTransaction {
  tx_id: string;
  tx_status: 'success' | 'pending' | 'failed';
  tx_type: TransactionType;
  fee_rate: string;
  sponsored: boolean;
  nonce: number;
  fee: string;
  sender_address: string;
  block_height: number;
  burn_block_time: number;
  parent_burn_block_time: number;
  parent_burn_block_height: number;
  parent_burn_block_hash: string;
  block_hash: string;
  block_time: number;
  block_time_iso: string;
  burn_block_time_iso: string;
  canonical: boolean;
  tx_index: number;
  microblock_canonical: boolean;
  microblock_sequence: number;
  microblock_hash: string;
  parent_index: number;
  is_unanchored: boolean;
  token_transfer?: TokenTransfer;
  smart_contract?: SmartContract;
  contract_call?: ContractCall;
}

// Token Transfer Transaction
export interface TokenTransfer {
  recipient_address: string;
  amount: string;
  memo?: string;
  asset_identifier: string;
}

// Smart Contract Transaction
export interface SmartContract {
  contract_id: string;
  source_code: string;
  clarity_version: number;
  contract_abi: ContractABI;
}

// Contract Call Transaction
export interface ContractCall {
  contract_id: string;
  function_name: string;
  function_signature: string;
  function_args: ContractCallArg[];
}

// Contract ABI (Application Binary Interface)
export interface ContractABI {
  functions: ContractFunction[];
  variables: ContractVariable[];
  maps: ContractMap[];
  fungible_tokens: ContractFungibleToken[];
  non_fungible_tokens: ContractNonFungibleToken[];
}

export interface ContractFunction {
  name: string;
  access: 'public' | 'private' | 'read_only';
  args: ContractFunctionArg[];
  outputs: ContractFunctionOutput;
}

export interface ContractFunctionArg {
  name: string;
  type: string;
}

export interface ContractFunctionOutput {
  type: string;
}

export interface ContractVariable {
  name: string;
  type: string;
  access: 'public' | 'private' | 'constant';
}

export interface ContractMap {
  name: string;
  key: string;
  value: string;
}

export interface ContractFungibleToken {
  name: string;
  symbol: string;
  decimals: number;
}

export interface ContractNonFungibleToken {
  name: string;
  symbol: string;
}

export interface ContractCallArg {
  hex: string;
  repr: string;
  name: string;
  type: string;
}

// API Configuration
export interface ApiConfig {
  baseUrl: string;
  version: string;
  timeout: number;
  retryAttempts: number;
  retryDelay: number;
}

// Request options
export interface RequestOptions {
  timeout?: number;
  retries?: number;
  cache?: boolean;
  cacheTTL?: number;
}

// Cache entry
export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

// Rate limiting information
export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number;
  retryAfter?: number;
}

// API endpoints configuration
export interface ApiEndpoints {
  transaction: string;
  transactions: string;
  block: string;
  blocks: string;
  account: string;
  contract: string;
  contracts: string;
}

// Network status
export interface NetworkStatus {
  status: 'online' | 'offline' | 'degraded';
  latency: number;
  lastChecked: number;
  error?: string;
}
