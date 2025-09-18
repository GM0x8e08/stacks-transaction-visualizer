'use client';

// import { useState } from 'react';
import { TransactionType } from '@/types/api';
import { getSupportedTransactionTypes, getTransactionTypeConfig } from '@/utils/transactionTypes';
import TransactionTypeIndicator from './TransactionTypeIndicator';

interface TransactionTypeFilterProps {
  selectedTypes: TransactionType[];
  onTypesChange: (types: TransactionType[]) => void;
  className?: string;
}

/**
 * TransactionTypeFilter Component
 * 
 * Provides filtering functionality for transaction types with visual indicators.
 * Allows users to select/deselect specific transaction types for filtering.
 */
export default function TransactionTypeFilter({ 
  selectedTypes, 
  onTypesChange, 
  className = '' 
}: TransactionTypeFilterProps) {
  const supportedTypes = getSupportedTransactionTypes();
  
  const handleTypeToggle = (type: TransactionType) => {
    if (selectedTypes.includes(type)) {
      onTypesChange(selectedTypes.filter(t => t !== type));
    } else {
      onTypesChange([...selectedTypes, type]);
    }
  };
  
  const handleSelectAll = () => {
    onTypesChange(supportedTypes);
  };
  
  const handleSelectNone = () => {
    onTypesChange([]);
  };
  
  const isAllSelected = selectedTypes.length === supportedTypes.length;
  const isNoneSelected = selectedTypes.length === 0;
  
  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-900 dark:text-white">
          Filter by Transaction Type
        </h3>
        <div className="flex space-x-2">
          <button
            onClick={handleSelectAll}
            disabled={isAllSelected}
            className={`text-xs px-2 py-1 rounded ${
              isAllSelected 
                ? 'bg-gray-100 text-gray-400 dark:bg-gray-700 dark:text-gray-500 cursor-not-allowed' 
                : 'bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:hover:bg-blue-900/30'
            }`}
          >
            Select All
          </button>
          <button
            onClick={handleSelectNone}
            disabled={isNoneSelected}
            className={`text-xs px-2 py-1 rounded ${
              isNoneSelected 
                ? 'bg-gray-100 text-gray-400 dark:bg-gray-700 dark:text-gray-500 cursor-not-allowed' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            Clear All
          </button>
        </div>
      </div>
      
      {/* Type Selection */}
      <div className="space-y-2">
        {supportedTypes.map(type => {
          // const config = getTransactionTypeConfig(type);
          const isSelected = selectedTypes.includes(type);
          
          return (
            <label
              key={type}
              className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors duration-200 ${
                isSelected
                  ? 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800'
                  : 'bg-white border-gray-200 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-gray-700'
              }`}
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => handleTypeToggle(type)}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
              />
              <div className="flex-1 min-w-0">
                <TransactionTypeIndicator
                  type={type}
                  size="sm"
                  showLabel={true}
                  showDescription={true}
                  className="w-full"
                />
              </div>
            </label>
          );
        })}
      </div>
      
      {/* Selection Summary */}
      <div className="text-xs text-gray-500 dark:text-gray-400">
        {selectedTypes.length === 0 ? (
          'No types selected - showing all transactions'
        ) : selectedTypes.length === supportedTypes.length ? (
          'All transaction types selected'
        ) : (
          `${selectedTypes.length} of ${supportedTypes.length} types selected`
        )}
      </div>
    </div>
  );
}

/**
 * CompactTransactionTypeFilter - Compact version for smaller spaces
 */
interface CompactTransactionTypeFilterProps {
  selectedTypes: TransactionType[];
  onTypesChange: (types: TransactionType[]) => void;
  className?: string;
}

export function CompactTransactionTypeFilter({ 
  selectedTypes, 
  onTypesChange, 
  className = '' 
}: CompactTransactionTypeFilterProps) {
  const supportedTypes = getSupportedTransactionTypes();
  
  const handleTypeToggle = (type: TransactionType) => {
    if (selectedTypes.includes(type)) {
      onTypesChange(selectedTypes.filter(t => t !== type));
    } else {
      onTypesChange([...selectedTypes, type]);
    }
  };
  
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {supportedTypes.map(type => {
        const isSelected = selectedTypes.includes(type);
        
        return (
          <button
            key={type}
            onClick={() => handleTypeToggle(type)}
            className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium transition-colors duration-200 ${
              isSelected
                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-200'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            <TransactionTypeIndicator
              type={type}
              size="sm"
              showLabel={false}
              showDescription={false}
            />
            <span>{getTransactionTypeConfig(type).label}</span>
          </button>
        );
      })}
    </div>
  );
}
