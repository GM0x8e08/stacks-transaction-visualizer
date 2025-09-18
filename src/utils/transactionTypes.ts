/**
 * Transaction Type Utilities for StacksTxViz
 * 
 * This module provides comprehensive support for different Stacks transaction types
 * including validation, parsing, display logic, and type-specific features.
 */

import { BaseTransaction, TransactionType, TokenTransfer, SmartContract, ContractCall } from '@/types/api';

// Transaction type configuration
export interface TransactionTypeConfig {
  id: TransactionType;
  label: string;
  description: string;
  icon: string;
  color: string;
  fields: TransactionField[];
  validationRules: ValidationRule[];
}

// Field configuration for each transaction type
export interface TransactionField {
  key: string;
  label: string;
  description: string;
  type: 'text' | 'address' | 'amount' | 'timestamp' | 'boolean' | 'hex' | 'number' | 'array' | 'object';
  required: boolean;
  copyable: boolean;
  displayOrder: number;
}

// Validation rule configuration
export interface ValidationRule {
  field: string;
  validator: (value: any) => boolean;
  errorMessage: string;
}

// Transaction type configurations
export const TRANSACTION_TYPE_CONFIGS: Record<TransactionType, TransactionTypeConfig> = {
  token_transfer: {
    id: 'token_transfer',
    label: 'Token Transfer',
    description: 'Transfer of STX or other tokens between addresses',
    icon: '💰',
    color: 'green',
    fields: [
      {
        key: 'recipient_address',
        label: 'Recipient Address',
        description: 'Address receiving the tokens',
        type: 'address',
        required: true,
        copyable: true,
        displayOrder: 1
      },
      {
        key: 'amount',
        label: 'Amount',
        description: 'Amount of tokens being transferred',
        type: 'amount',
        required: true,
        copyable: false,
        displayOrder: 2
      },
      {
        key: 'asset_identifier',
        label: 'Asset Identifier',
        description: 'Identifier of the token being transferred',
        type: 'text',
        required: true,
        copyable: true,
        displayOrder: 3
      },
      {
        key: 'memo',
        label: 'Memo',
        description: 'Optional memo attached to the transfer',
        type: 'hex',
        required: false,
        copyable: true,
        displayOrder: 4
      }
    ],
    validationRules: [
      {
        field: 'recipient_address',
        validator: (value: string) => typeof value === 'string' && value.length > 0,
        errorMessage: 'Recipient address is required'
      },
      {
        field: 'amount',
        validator: (value: string) => typeof value === 'string' && !isNaN(Number(value)) && Number(value) > 0,
        errorMessage: 'Amount must be a positive number'
      },
      {
        field: 'asset_identifier',
        validator: (value: string) => typeof value === 'string' && value.length > 0,
        errorMessage: 'Asset identifier is required'
      }
    ]
  },
  
  smart_contract: {
    id: 'smart_contract',
    label: 'Smart Contract',
    description: 'Deployment of a new smart contract',
    icon: '📜',
    color: 'blue',
    fields: [
      {
        key: 'contract_id',
        label: 'Contract ID',
        description: 'Unique identifier for the deployed contract',
        type: 'text',
        required: true,
        copyable: true,
        displayOrder: 1
      },
      {
        key: 'source_code',
        label: 'Source Code',
        description: 'Clarity source code of the contract',
        type: 'text',
        required: true,
        copyable: true,
        displayOrder: 2
      },
      {
        key: 'clarity_version',
        label: 'Clarity Version',
        description: 'Version of Clarity used for this contract',
        type: 'number',
        required: true,
        copyable: false,
        displayOrder: 3
      },
      {
        key: 'contract_abi',
        label: 'Contract ABI',
        description: 'Application Binary Interface of the contract',
        type: 'object',
        required: true,
        copyable: true,
        displayOrder: 4
      }
    ],
    validationRules: [
      {
        field: 'contract_id',
        validator: (value: string) => typeof value === 'string' && value.length > 0,
        errorMessage: 'Contract ID is required'
      },
      {
        field: 'source_code',
        validator: (value: string) => typeof value === 'string' && value.length > 0,
        errorMessage: 'Source code is required'
      },
      {
        field: 'clarity_version',
        validator: (value: number) => typeof value === 'number' && value > 0,
        errorMessage: 'Clarity version must be a positive number'
      }
    ]
  },
  
  contract_call: {
    id: 'contract_call',
    label: 'Contract Call',
    description: 'Execution of a smart contract function',
    icon: '🔧',
    color: 'purple',
    fields: [
      {
        key: 'contract_id',
        label: 'Contract ID',
        description: 'Identifier of the contract being called',
        type: 'text',
        required: true,
        copyable: true,
        displayOrder: 1
      },
      {
        key: 'function_name',
        label: 'Function Name',
        description: 'Name of the function being called',
        type: 'text',
        required: true,
        copyable: false,
        displayOrder: 2
      },
      {
        key: 'function_signature',
        label: 'Function Signature',
        description: 'Signature of the function being called',
        type: 'text',
        required: true,
        copyable: true,
        displayOrder: 3
      },
      {
        key: 'function_args',
        label: 'Function Arguments',
        description: 'Arguments passed to the function',
        type: 'array',
        required: true,
        copyable: true,
        displayOrder: 4
      }
    ],
    validationRules: [
      {
        field: 'contract_id',
        validator: (value: string) => typeof value === 'string' && value.length > 0,
        errorMessage: 'Contract ID is required'
      },
      {
        field: 'function_name',
        validator: (value: string) => typeof value === 'string' && value.length > 0,
        errorMessage: 'Function name is required'
      },
      {
        field: 'function_signature',
        validator: (value: string) => typeof value === 'string' && value.length > 0,
        errorMessage: 'Function signature is required'
      }
    ]
  }
};

/**
 * Get transaction type configuration
 */
export function getTransactionTypeConfig(type: TransactionType): TransactionTypeConfig {
  return TRANSACTION_TYPE_CONFIGS[type];
}

/**
 * Get all supported transaction types
 */
export function getSupportedTransactionTypes(): TransactionType[] {
  return Object.keys(TRANSACTION_TYPE_CONFIGS) as TransactionType[];
}

/**
 * Validate transaction data against type-specific rules
 */
export function validateTransaction(transaction: BaseTransaction): { isValid: boolean; errors: string[] } {
  const config = getTransactionTypeConfig(transaction.tx_type);
  const errors: string[] = [];
  
  // Get type-specific data
  const typeSpecificData = getTypeSpecificData(transaction);
  if (!typeSpecificData) {
    errors.push(`Missing ${transaction.tx_type} data`);
    return { isValid: false, errors };
  }
  
  // Validate against type-specific rules
  for (const rule of config.validationRules) {
    const value = (typeSpecificData as any)[rule.field];
    if (!rule.validator(value)) {
      errors.push(rule.errorMessage);
    }
  }
  
  return { isValid: errors.length === 0, errors };
}

/**
 * Get type-specific data from transaction
 */
export function getTypeSpecificData(transaction: BaseTransaction): TokenTransfer | SmartContract | ContractCall | null {
  switch (transaction.tx_type) {
    case 'token_transfer':
      return transaction.token_transfer || null;
    case 'smart_contract':
      return transaction.smart_contract || null;
    case 'contract_call':
      return transaction.contract_call || null;
    default:
      return null;
  }
}

/**
 * Get transaction type icon
 */
export function getTransactionTypeIcon(type: TransactionType): string {
  return getTransactionTypeConfig(type).icon;
}

/**
 * Get transaction type color
 */
export function getTransactionTypeColor(type: TransactionType): string {
  return getTransactionTypeConfig(type).color;
}

/**
 * Get transaction type label
 */
export function getTransactionTypeLabel(type: TransactionType): string {
  return getTransactionTypeConfig(type).label;
}

/**
 * Get transaction type description
 */
export function getTransactionTypeDescription(type: TransactionType): string {
  return getTransactionTypeConfig(type).description;
}

/**
 * Check if transaction type is supported
 */
export function isTransactionTypeSupported(type: string): type is TransactionType {
  return type in TRANSACTION_TYPE_CONFIGS;
}

/**
 * Get fields for a specific transaction type
 */
export function getTransactionTypeFields(type: TransactionType): TransactionField[] {
  return getTransactionTypeConfig(type).fields;
}

/**
 * Get field configuration for a specific field
 */
export function getFieldConfig(type: TransactionType, fieldKey: string): TransactionField | null {
  const fields = getTransactionTypeFields(type);
  return fields.find(field => field.key === fieldKey) || null;
}

/**
 * Format field value based on field type
 */
export function formatFieldValue(value: any, fieldType: string): string {
  if (value === null || value === undefined) return 'N/A';
  
  switch (fieldType) {
    case 'address':
      return String(value);
    case 'amount':
      return `${value} microSTX`;
    case 'timestamp':
      return new Date(value).toLocaleString();
    case 'boolean':
      return value ? 'Yes' : 'No';
    case 'hex':
      return String(value);
    case 'number':
      return String(value);
    case 'array':
      return Array.isArray(value) ? `[${value.length} items]` : 'N/A';
    case 'object':
      return typeof value === 'object' ? '[Object]' : 'N/A';
    default:
      return String(value);
  }
}

/**
 * Get transaction type statistics
 */
export function getTransactionTypeStats(transactions: BaseTransaction[]): Record<TransactionType, number> {
  const stats: Record<TransactionType, number> = {
    token_transfer: 0,
    smart_contract: 0,
    contract_call: 0
  };
  
  transactions.forEach(tx => {
    if (isTransactionTypeSupported(tx.tx_type)) {
      stats[tx.tx_type]++;
    }
  });
  
  return stats;
}

/**
 * Filter transactions by type
 */
export function filterTransactionsByType(transactions: BaseTransaction[], type: TransactionType): BaseTransaction[] {
  return transactions.filter(tx => tx.tx_type === type);
}

/**
 * Get transaction type priority for sorting
 */
export function getTransactionTypePriority(type: TransactionType): number {
  const priorities: Record<TransactionType, number> = {
    token_transfer: 1,
    smart_contract: 2,
    contract_call: 3
  };
  
  return priorities[type] || 999;
}

/**
 * Sort transactions by type
 */
export function sortTransactionsByType(transactions: BaseTransaction[]): BaseTransaction[] {
  return [...transactions].sort((a, b) => 
    getTransactionTypePriority(a.tx_type) - getTransactionTypePriority(b.tx_type)
  );
}

/**
 * Get transaction type summary
 */
export function getTransactionTypeSummary(transaction: BaseTransaction): string {
  const config = getTransactionTypeConfig(transaction.tx_type);
  const typeSpecificData = getTypeSpecificData(transaction);
  
  if (!typeSpecificData) {
    return `${config.label} - No data available`;
  }
  
  switch (transaction.tx_type) {
    case 'token_transfer':
      const transfer = typeSpecificData as TokenTransfer;
      return `${config.label} - ${transfer.amount} ${transfer.asset_identifier} to ${transfer.recipient_address}`;
    
    case 'smart_contract':
      const contract = typeSpecificData as SmartContract;
      return `${config.label} - ${contract.contract_id}`;
    
    case 'contract_call':
      const call = typeSpecificData as ContractCall;
      return `${config.label} - ${call.function_name} on ${call.contract_id}`;
    
    default:
      return config.label;
  }
}
