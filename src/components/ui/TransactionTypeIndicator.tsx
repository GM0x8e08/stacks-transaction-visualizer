'use client';

import { TransactionType } from '@/types/api';
import { 
  // getTransactionTypeConfig, 
  getTransactionTypeIcon, 
  getTransactionTypeColor,
  getTransactionTypeLabel,
  getTransactionTypeDescription 
} from '@/utils/transactionTypes';

interface TransactionTypeIndicatorProps {
  type: TransactionType;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  showDescription?: boolean;
  className?: string;
}

/**
 * TransactionTypeIndicator Component
 * 
 * Displays a visual indicator for transaction types with icons, colors, and labels.
 * Used throughout the application to quickly identify transaction types.
 */
export default function TransactionTypeIndicator({ 
  type, 
  size = 'md', 
  showLabel = true, 
  showDescription = false,
  className = ''
}: TransactionTypeIndicatorProps) {
  // const config = getTransactionTypeConfig(type);
  const icon = getTransactionTypeIcon(type);
  const color = getTransactionTypeColor(type);
  const label = getTransactionTypeLabel(type);
  const description = getTransactionTypeDescription(type);
  
  // Size configurations
  const sizeConfig = {
    sm: {
      icon: 'text-sm',
      label: 'text-xs',
      description: 'text-xs',
      padding: 'px-2 py-1',
      iconSize: 'w-4 h-4'
    },
    md: {
      icon: 'text-base',
      label: 'text-sm',
      description: 'text-sm',
      padding: 'px-3 py-2',
      iconSize: 'w-5 h-5'
    },
    lg: {
      icon: 'text-lg',
      label: 'text-base',
      description: 'text-base',
      padding: 'px-4 py-3',
      iconSize: 'w-6 h-6'
    }
  };
  
  const currentSize = sizeConfig[size];
  
  // Color configurations
  const colorConfig = {
    green: {
      bg: 'bg-green-100 dark:bg-green-900/20',
      text: 'text-green-800 dark:text-green-200',
      border: 'border-green-200 dark:border-green-800'
    },
    blue: {
      bg: 'bg-blue-100 dark:bg-blue-900/20',
      text: 'text-blue-800 dark:text-blue-200',
      border: 'border-blue-200 dark:border-blue-800'
    },
    purple: {
      bg: 'bg-purple-100 dark:bg-purple-900/20',
      text: 'text-purple-800 dark:text-purple-200',
      border: 'border-purple-200 dark:border-purple-800'
    }
  };
  
  const currentColor = colorConfig[color as keyof typeof colorConfig] || colorConfig.green;
  
  return (
    <div className={`inline-flex items-center space-x-2 ${currentColor.bg} ${currentColor.border} border rounded-lg ${currentSize.padding} ${className}`}>
      {/* Icon */}
      <div className={`${currentSize.iconSize} ${currentColor.text} flex-shrink-0`}>
        <span className={currentSize.icon} role="img" aria-label={`${label} transaction`}>
          {icon}
        </span>
      </div>
      
      {/* Label and Description */}
      <div className="flex-1 min-w-0">
        {showLabel && (
          <div className={`${currentSize.label} font-medium ${currentColor.text}`}>
            {label}
          </div>
        )}
        {showDescription && (
          <div className={`${currentSize.description} ${currentColor.text} opacity-75`}>
            {description}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * TransactionTypeBadge - Compact version for lists and tables
 */
interface TransactionTypeBadgeProps {
  type: TransactionType;
  className?: string;
}

export function TransactionTypeBadge({ type, className = '' }: TransactionTypeBadgeProps) {
  // const config = getTransactionTypeConfig(type);
  const icon = getTransactionTypeIcon(type);
  const color = getTransactionTypeColor(type);
  
  const colorConfig = {
    green: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200',
    blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-200',
    purple: 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-200'
  };
  
  const currentColor = colorConfig[color as keyof typeof colorConfig] || colorConfig.green;
  const transactionLabel = getTransactionTypeLabel(type);
  
  return (
    <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${currentColor} ${className}`}>
      <span role="img" aria-label={`${transactionLabel} transaction`}>
        {icon}
      </span>
      <span>{transactionLabel}</span>
    </span>
  );
}

/**
 * TransactionTypeIcon - Icon only version
 */
interface TransactionTypeIconProps {
  type: TransactionType;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function TransactionTypeIcon({ type, size = 'md', className = '' }: TransactionTypeIconProps) {
  const icon = getTransactionTypeIcon(type);
  const color = getTransactionTypeColor(type);
  
  const sizeConfig = {
    sm: 'w-4 h-4 text-sm',
    md: 'w-5 h-5 text-base',
    lg: 'w-6 h-6 text-lg'
  };
  
  const colorConfig = {
    green: 'text-green-600 dark:text-green-400',
    blue: 'text-blue-600 dark:text-blue-400',
    purple: 'text-purple-600 dark:text-purple-400'
  };
  
  const currentSize = sizeConfig[size];
  const currentColor = colorConfig[color as keyof typeof colorConfig] || colorConfig.green;
  
  return (
    <span 
      className={`${currentSize} ${currentColor} ${className}`}
      role="img" 
      aria-label={`${getTransactionTypeLabel(type)} transaction`}
    >
      {icon}
    </span>
  );
}
