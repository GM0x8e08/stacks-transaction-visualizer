'use client';

import { useState, useMemo, useCallback } from 'react';
import { BaseTransaction } from '@/types/api';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import TransactionTypeIndicator from '@/components/ui/TransactionTypeIndicator';
import { 
  getTransactionTypeConfig, 
  getTypeSpecificData, 
  validateTransaction
} from '@/utils/transactionTypes';

interface ReadableViewProps {
  transaction: BaseTransaction | null;
  loading?: boolean;
  error?: string | null;
}

interface CollapsibleSectionProps {
  title: string;
  children: React.ReactNode;
  defaultExpanded?: boolean;
  description?: string;
  level?: number;
}

/**
 * CollapsibleSection - Reusable collapsible section component
 */
function CollapsibleSection({ 
  title, 
  children, 
  defaultExpanded = true, 
  description,
  level = 0 
}: CollapsibleSectionProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  
  const paddingLeft = level * 16;
  
  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`w-full px-4 py-3 text-left flex items-center justify-between transition-colors duration-200 ${
          isExpanded 
            ? 'bg-blue-50 dark:bg-blue-900/20 border-b border-gray-200 dark:border-gray-700' 
            : 'bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'
        }`}
        style={{ paddingLeft: `${paddingLeft}px` }}
      >
        <div className="flex-1">
          <h4 className="font-medium text-gray-900 dark:text-white text-sm">
            {title}
          </h4>
          {description && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {description}
            </p>
          )}
        </div>
        <div className="ml-2">
          <svg
            className={`w-4 h-4 transition-transform duration-200 ${
              isExpanded ? 'rotate-180' : ''
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>
      {isExpanded && (
        <div className="p-4 bg-white dark:bg-gray-800">
          {children}
        </div>
      )}
    </div>
  );
}

/**
 * FieldDisplay - Component for displaying individual fields with labels and tooltips
 */
interface FieldDisplayProps {
  label: string;
  value: string | number | boolean | null | undefined;
  description?: string;
  type?: 'text' | 'address' | 'amount' | 'timestamp' | 'boolean' | 'hex' | 'number' | 'array' | 'object';
  copyable?: boolean;
}

function FieldDisplay({ 
  label, 
  value, 
  description, 
  type = 'text',
  copyable = false 
}: FieldDisplayProps) {
  const [copied, setCopied] = useState(false);
  
  const formatValue = (val: string | number | boolean | null | undefined) => {
    if (val === null || val === undefined) return 'N/A';
    
    switch (type) {
      case 'address':
        return typeof val === 'string' ? val : String(val);
      case 'amount':
        return typeof val === 'string' ? `${val} microSTX` : `${val} microSTX`;
      case 'timestamp':
        return typeof val === 'string' ? new Date(val).toLocaleString() : String(val);
      case 'boolean':
        return val ? 'Yes' : 'No';
      case 'hex':
        return typeof val === 'string' ? val : String(val);
      default:
        return String(val);
    }
  };
  
  const handleCopy = async () => {
    if (!copyable || !value) return;
    
    try {
      await navigator.clipboard.writeText(String(value));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };
  
  const displayValue = formatValue(value);
  
  return (
    <div className="py-2 border-b border-gray-100 dark:border-gray-700 last:border-b-0">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 min-w-0 flex-shrink-0">
              {label}:
            </label>
            {description && (
              <div className="group relative">
                <svg className="w-4 h-4 text-gray-400 cursor-help" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                </svg>
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                  {description}
                </div>
              </div>
            )}
          </div>
          <div className="mt-1">
            <span className={`text-sm ${
              type === 'address' ? 'font-mono' : 
              type === 'hex' ? 'font-mono text-blue-600 dark:text-blue-400' :
              type === 'amount' ? 'font-semibold text-green-600 dark:text-green-400' :
              type === 'boolean' ? (value ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400') :
              'text-gray-900 dark:text-white'
            }`}>
              {displayValue}
            </span>
          </div>
        </div>
        {copyable && value && (
          <button
            onClick={handleCopy}
            className="ml-2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
            title="Copy to clipboard"
          >
            {copied ? (
              <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * ReadableView Component
 * 
 * Displays transaction data in a structured, readable format with:
 * - Collapsible sections for different data categories
 * - Field labels and descriptions with tooltips
 * - Search functionality within the data
 * - Copy-to-clipboard for important fields
 * - Export functionality
 * - Syntax highlighting for JSON
 */
export default function ReadableView({ transaction, loading = false, error = null }: ReadableViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedSections] = useState<Set<string>>(new Set(['basic', 'block']));
  const [copied, setCopied] = useState(false);

  /**
   * Get transaction type-specific data
   */
  const typeSpecificData = useMemo(() => {
    if (!transaction) return null;
    return getTypeSpecificData(transaction);
  }, [transaction]);

  /**
   * Get transaction validation results
   */
  const validationResults = useMemo(() => {
    if (!transaction) return { isValid: true, errors: [] };
    return validateTransaction(transaction);
  }, [transaction]);

  /**
   * Filter data based on search term
   */
  const filteredData = useMemo(() => {
    if (!transaction || !searchTerm) return transaction;
    
    const term = searchTerm.toLowerCase();
    const searchInObject = (obj: unknown, path = ''): boolean => {
      if (typeof obj === 'string') {
        return obj.toLowerCase().includes(term);
      }
      if (typeof obj === 'number' || typeof obj === 'boolean') {
        return String(obj).toLowerCase().includes(term);
      }
      if (Array.isArray(obj)) {
        return obj.some((item, index) => searchInObject(item, `${path}[${index}]`));
      }
      if (obj && typeof obj === 'object') {
        return Object.entries(obj).some(([key, value]) => 
          key.toLowerCase().includes(term) || searchInObject(value, `${path}.${key}`)
        );
      }
      return false;
    };
    
    return searchInObject(transaction) ? transaction : null;
  }, [transaction, searchTerm]);

  /**
   * Copy all data to clipboard
   */
  const copyToClipboard = useCallback(async () => {
    if (!transaction) return;
    
    try {
      await navigator.clipboard.writeText(JSON.stringify(transaction, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  }, [transaction]);

  /**
   * Export data as JSON file
   */
  const exportAsJsonFile = useCallback(() => {
    if (!transaction) return;
    
    const blob = new Blob([JSON.stringify(transaction, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transaction-${transaction.tx_id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [transaction]);

  /**
   * Clear search
   */
  const clearSearch = useCallback(() => {
    setSearchTerm('');
  }, []);

  // Section expansion is handled by CollapsibleSection component

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-32 mb-4"></div>
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-48"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="text-center py-8">
          <div className="text-red-500 dark:text-red-400 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Error loading transaction data
          </h3>
          <p className="text-gray-500 dark:text-gray-400">{error}</p>
        </div>
      </div>
    );
  }

  if (!transaction) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="text-center py-8">
          <div className="text-gray-400 dark:text-gray-600 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No transaction loaded
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            Enter a transaction ID to view readable data
          </p>
        </div>
      </div>
    );
  }

  if (filteredData === null) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="text-center py-8">
          <div className="text-gray-400 dark:text-gray-600 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No data found
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            No data matches your search criteria
          </p>
          <Button onClick={clearSearch} variant="outline" className="mt-4">
            Clear Search
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-3">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Readable View
              </h3>
              {transaction && (
                <TransactionTypeIndicator
                  type={transaction.tx_type}
                  size="sm"
                  showLabel={true}
                  showDescription={false}
                />
              )}
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Structured transaction data with descriptions
            </p>
            {!validationResults.isValid && (
              <div className="mt-2 text-sm text-red-600 dark:text-red-400">
                ⚠️ Validation errors: {validationResults.errors.join(', ')}
              </div>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <Button
              onClick={copyToClipboard}
              variant="outline"
              size="sm"
              disabled={!transaction}
            >
              {copied ? '✓ Copied' : '📋 Copy'}
            </Button>
            <Button
              onClick={exportAsJsonFile}
              variant="outline"
              size="sm"
              disabled={!transaction}
            >
              💾 Export
            </Button>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <Input
              type="text"
              placeholder="Search transaction data..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          {searchTerm && (
            <Button onClick={clearSearch} variant="outline" size="sm">
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-4">
        {/* Basic Information */}
        <CollapsibleSection
          title="Basic Information"
          description="Core transaction details"
          defaultExpanded={expandedSections.has('basic')}
        >
          <div className="space-y-2">
            <FieldDisplay
              label="Transaction ID"
              value={transaction.tx_id}
              description="Unique identifier for this transaction"
              type="hex"
              copyable
            />
            <FieldDisplay
              label="Type"
              value={transaction.tx_type}
              description="Type of transaction (token_transfer, smart_contract, contract_call)"
            />
            <FieldDisplay
              label="Status"
              value={transaction.tx_status}
              description="Current status of the transaction"
              type="boolean"
            />
            <FieldDisplay
              label="Sender Address"
              value={transaction.sender_address}
              description="Address of the transaction sender"
              type="address"
              copyable
            />
            <FieldDisplay
              label="Fee"
              value={transaction.fee}
              description="Transaction fee in microSTX"
              type="amount"
            />
            <FieldDisplay
              label="Nonce"
              value={transaction.nonce}
              description="Transaction nonce for ordering"
            />
            <FieldDisplay
              label="Sponsored"
              value={transaction.sponsored}
              description="Whether this transaction is sponsored"
              type="boolean"
            />
          </div>
        </CollapsibleSection>

        {/* Block Information */}
        <CollapsibleSection
          title="Block Information"
          description="Blockchain block details"
          defaultExpanded={expandedSections.has('block')}
        >
          <div className="space-y-2">
            <FieldDisplay
              label="Block Height"
              value={transaction.block_height}
              description="Height of the block containing this transaction"
            />
            <FieldDisplay
              label="Block Hash"
              value={transaction.block_hash}
              description="Hash of the block containing this transaction"
              type="hex"
              copyable
            />
            <FieldDisplay
              label="Block Time"
              value={transaction.block_time_iso}
              description="Timestamp when the block was mined"
              type="timestamp"
            />
            <FieldDisplay
              label="Burn Block Time"
              value={transaction.burn_block_time_iso}
              description="Bitcoin block time when this Stacks block was mined"
              type="timestamp"
            />
            <FieldDisplay
              label="Canonical"
              value={transaction.canonical}
              description="Whether this transaction is in the canonical chain"
              type="boolean"
            />
            <FieldDisplay
              label="Transaction Index"
              value={transaction.tx_index}
              description="Index of this transaction within the block"
            />
          </div>
        </CollapsibleSection>

        {/* Type-Specific Information */}
        {typeSpecificData && transaction && (
          <CollapsibleSection
            title={`${getTransactionTypeConfig(transaction.tx_type).label} Details`}
            description={getTransactionTypeConfig(transaction.tx_type).description}
            defaultExpanded={expandedSections.has('type-specific')}
          >
            <div className="space-y-2">
              {getTransactionTypeConfig(transaction.tx_type).fields.map(field => {
                const value = (typeSpecificData as unknown as Record<string, unknown>)[field.key];
                return (
                  <FieldDisplay
                    key={field.key}
                    label={field.label}
                    value={value as string | number | boolean | null | undefined}
                    description={field.description}
                    type={field.type}
                    copyable={field.copyable}
                  />
                );
              })}
            </div>
          </CollapsibleSection>
        )}

        {/* Raw JSON */}
        <CollapsibleSection
          title="Raw JSON Data"
          description="Complete transaction data in JSON format"
          defaultExpanded={expandedSections.has('raw-json')}
        >
          <div className="bg-gray-900 text-green-400 p-4 rounded-md font-mono text-sm overflow-x-auto">
            <pre>{JSON.stringify(transaction, null, 2)}</pre>
          </div>
        </CollapsibleSection>
      </div>
    </div>
  );
}
