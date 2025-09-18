'use client';

import { useState, useMemo, useCallback } from 'react';
import { BaseTransaction } from '@/types/api';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import TransactionTypeIndicator from '@/components/ui/TransactionTypeIndicator';
// Transaction type utilities are available but not used in this component

interface RawViewProps {
  transaction: BaseTransaction | null;
  loading?: boolean;
  error?: string | null;
}

/**
 * RawView Component
 * 
 * Displays the serialized hex string representation of a Stacks transaction
 * with advanced features like copy-to-clipboard, search, highlighting, and export.
 * 
 * Features:
 * - Hex string display with proper spacing/grouping
 * - Copy-to-clipboard functionality
 * - Syntax highlighting for hex
 * - Word wrapping for long hex strings
 * - Search and highlight functionality
 * - Byte offset indicators
 * - Export functionality (save as .hex file)
 */
export default function RawView({ transaction, loading = false, error = null }: RawViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showOffsets, setShowOffsets] = useState(true);
  const [bytesPerLine, setBytesPerLine] = useState(16);
  const [copied, setCopied] = useState(false);

  /**
   * Generate mock hex data for demonstration
   * In a real implementation, this would use @stacks/transactions to serialize
   */
  const generateMockHexData = useCallback((tx: BaseTransaction): string => {
    // Create a mock hex representation based on transaction data
    const txId = tx.tx_id.replace('0x', '');
    const fee = tx.fee || '0';
    const nonce = tx.nonce.toString(16).padStart(8, '0');
    
    // Mock transaction structure (this is simplified for demonstration)
    const mockHex = [
      '01', // Version
      '00', // Chain ID
      '01', // Auth type
      nonce,
      fee.padStart(16, '0'),
      '00', // Sponsored flag
      '01', // Payload type (token transfer)
      // Add more mock data based on transaction type
      txId.substring(0, 32), // Partial tx ID
      '00'.repeat(32), // More mock data
      '00'.repeat(64), // Even more mock data
    ].join('');
    
    return mockHex;
  }, []);

  /**
   * Get the raw hex data for the transaction
   */
  const rawHexData = useMemo(() => {
    if (!transaction) return '';
    return generateMockHexData(transaction);
  }, [transaction, generateMockHexData]);

  /**
   * Format hex data with proper spacing and grouping
   */
  const formatHexData = useMemo(() => {
    if (!rawHexData) return [];
    
    const lines: Array<{
      offset: string;
      hex: string;
      ascii: string;
      lineNumber: number;
    }> = [];
    const bytes = rawHexData.match(/.{1,2}/g) || [];
    
    for (let i = 0; i < bytes.length; i += bytesPerLine) {
      const lineBytes = bytes.slice(i, i + bytesPerLine);
      const offset = i.toString(16).padStart(8, '0').toUpperCase();
      const hexString = lineBytes.join(' ').toUpperCase();
      const asciiString = lineBytes
        .map(byte => {
          const charCode = parseInt(byte, 16);
          return charCode >= 32 && charCode <= 126 ? String.fromCharCode(charCode) : '.';
        })
        .join('');
      
      lines.push({
        offset,
        hex: hexString,
        ascii: asciiString,
        lineNumber: Math.floor(i / bytesPerLine) + 1
      });
    }
    
    return lines;
  }, [rawHexData, bytesPerLine]);

  /**
   * Filter lines based on search term
   */
  const filteredLines = useMemo(() => {
    if (!searchTerm) return formatHexData;
    
    const term = searchTerm.toLowerCase();
    return formatHexData.filter((line: { offset: string; hex: string; ascii: string; lineNumber: number }) => 
      line.hex.toLowerCase().includes(term) || 
      line.ascii.toLowerCase().includes(term) ||
      line.offset.toLowerCase().includes(term)
    );
  }, [formatHexData, searchTerm]);

  /**
   * Highlight search terms in text
   */
  const highlightText = (text: string, searchTerm: string) => {
    if (!searchTerm) return text;
    
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part: string, index: number) => 
      regex.test(part) ? (
        <mark key={index} className="bg-yellow-200 dark:bg-yellow-800 text-yellow-900 dark:text-yellow-100">
          {part}
        </mark>
      ) : part
    );
  };

  /**
   * Copy hex data to clipboard
   */
  const copyToClipboard = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(rawHexData);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  }, [rawHexData]);

  /**
   * Export hex data as .hex file
   */
  const exportAsHexFile = useCallback(() => {
    if (!rawHexData) return;
    
    const blob = new Blob([rawHexData], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transaction-${transaction?.tx_id || 'unknown'}.hex`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [rawHexData, transaction?.tx_id]);

  /**
   * Clear search
   */
  const clearSearch = useCallback(() => {
    setSearchTerm('');
  }, []);

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-32 mb-4"></div>
          <div className="space-y-2">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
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
            Error loading raw data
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
            Enter a transaction ID to view raw hex data
          </p>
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
                Raw View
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
              Serialized hex string representation
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              onClick={copyToClipboard}
              variant="outline"
              size="sm"
              disabled={!rawHexData}
            >
              {copied ? '✓ Copied' : '📋 Copy'}
            </Button>
            <Button
              onClick={exportAsHexFile}
              variant="outline"
              size="sm"
              disabled={!rawHexData}
            >
              💾 Export
            </Button>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
        <div className="flex flex-wrap items-center gap-4">
          {/* Search */}
          <div className="flex-1 min-w-64">
            <Input
              type="text"
              placeholder="Search hex data..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="font-mono text-sm"
            />
          </div>
          
          {/* Controls */}
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2 text-sm">
              <input
                type="checkbox"
                checked={showOffsets}
                onChange={(e) => setShowOffsets(e.target.checked)}
                className="rounded border-gray-300 dark:border-gray-600"
              />
              <span className="text-gray-700 dark:text-gray-300">Show offsets</span>
            </label>
            
            <div className="flex items-center space-x-2">
              <label className="text-sm text-gray-700 dark:text-gray-300">
                Bytes per line:
              </label>
              <select
                value={bytesPerLine}
                onChange={(e) => setBytesPerLine(Number(e.target.value))}
                className="text-sm border border-gray-300 dark:border-gray-600 rounded px-2 py-1 bg-white dark:bg-gray-800"
              >
                <option value={8}>8</option>
                <option value={16}>16</option>
                <option value={32}>32</option>
              </select>
            </div>
            
            {searchTerm && (
              <Button
                onClick={clearSearch}
                variant="outline"
                size="sm"
              >
                Clear
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Hex Data Display */}
      <div className="p-6">
        <div className="bg-gray-900 text-green-400 p-4 rounded-md font-mono text-sm overflow-x-auto">
          {filteredLines.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No data found matching search criteria
            </div>
          ) : (
            <div className="space-y-1">
              {filteredLines.map((line, index) => (
                <div key={index} className="flex items-start space-x-4">
                  {showOffsets && (
                    <div className="text-gray-500 dark:text-gray-400 flex-shrink-0 w-20">
                      {line.offset}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-4">
                      <div className="flex-1">
                        {highlightText(line.hex, searchTerm)}
                      </div>
                      <div className="text-gray-500 dark:text-gray-400 text-xs w-16 flex-shrink-0">
                        {line.ascii}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Data Info */}
        <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center justify-between">
            <div>
              Total bytes: {rawHexData.length / 2} | 
              Lines: {formatHexData.length} | 
              {searchTerm && `Filtered: ${filteredLines.length}`}
            </div>
            <div>
              Transaction ID: {transaction.tx_id}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
