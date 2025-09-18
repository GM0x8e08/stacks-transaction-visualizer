'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

interface TransactionInputFormProps {
  onSubmit: (transactionId: string) => void;
  isLoading?: boolean;
  error?: string | null;
}

/**
 * TransactionInputForm - Form component for entering transaction IDs
 * 
 * This component provides:
 * - Input field for transaction ID with validation
 * - Submit button with loading state
 * - Error display for invalid inputs
 * - Clear functionality
 * 
 * @param onSubmit - Callback function when form is submitted
 * @param isLoading - Whether the form is in loading state
 * @param error - Error message to display
 */
export default function TransactionInputForm({ 
  onSubmit, 
  isLoading = false, 
  error = null 
}: TransactionInputFormProps) {
  const [transactionId, setTransactionId] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);

  // Validate transaction ID format
  const validateTransactionId = (id: string): boolean => {
    // Stacks transaction IDs are typically 64 characters long hex strings
    const hexPattern = /^[0-9a-fA-F]{64}$/;
    return hexPattern.test(id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setInputError(null);

    if (!transactionId.trim()) {
      setInputError('Please enter a transaction ID');
      return;
    }

    if (!validateTransactionId(transactionId)) {
      setInputError('Invalid transaction ID format. Must be 64 characters long hex string.');
      return;
    }

    onSubmit(transactionId.trim());
  };

  const handleClear = () => {
    setTransactionId('');
    setInputError(null);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Enter Transaction ID
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Enter a Stacks transaction ID to view its details in different formats
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Input
            type="text"
            value={transactionId}
            onChange={(e) => setTransactionId(e.target.value)}
            placeholder="0x1234567890abcdef..."
            error={inputError || error}
            disabled={isLoading}
            className="font-mono text-sm"
            aria-label="Transaction ID"
          />
          {(inputError || error) && (
            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
              {inputError || error}
            </p>
          )}
        </div>

        <div className="flex space-x-3">
          <Button
            type="submit"
            variant="primary"
            disabled={isLoading || !transactionId.trim()}
            className="flex-1"
          >
            {isLoading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Loading...</span>
              </div>
            ) : (
              'Load Transaction'
            )}
          </Button>
          
          <Button
            type="button"
            variant="secondary"
            onClick={handleClear}
            disabled={isLoading}
          >
            Clear
          </Button>
        </div>
      </form>

      {/* Example transaction IDs */}
      <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-md">
        <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
          Example transaction IDs (click to use):
        </p>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setTransactionId('0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef')}
            className="block text-xs text-blue-600 dark:text-blue-400 hover:underline font-mono"
            disabled={isLoading}
          >
            0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
          </button>
        </div>
      </div>
    </div>
  );
}
