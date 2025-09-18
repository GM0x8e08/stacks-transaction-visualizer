'use client';

import { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import TransactionInputForm from '@/components/forms/TransactionInputForm';
import { TransactionLoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import RawView from '@/components/views/RawView';
import ReadableView from '@/components/views/ReadableView';
import VisualView from '@/components/views/VisualView';
import EnhancedErrorDisplay from '@/components/error/EnhancedErrorDisplay';
import useTransactionApi from '@/hooks/useTransactionApi';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'raw' | 'readable' | 'visual'>('raw');
  const { 
    data: transactionData, 
    loading: isLoading, 
    error, 
    transactionError,
    errorContext,
    fetchTransaction, 
    clearError,
    handleRetry,
    handleSuggestionAction
  } = useTransactionApi();

  const handleTransactionSubmit = async (transactionId: string) => {
    clearError();
    await fetchTransaction(transactionId);
  };

  const renderContent = () => {
    if (isLoading) {
      return <TransactionLoadingSkeleton />;
    }

    if (error) {
      // Use enhanced error display if we have transaction error and context
      if (transactionError && errorContext) {
        return (
          <EnhancedErrorDisplay
            error={transactionError}
            context={errorContext}
            onRetry={handleRetry}
            onClear={clearError}
            onSuggestionAction={handleSuggestionAction}
          />
        );
      }

      // Fallback to simple error display
      return (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
                Error loading transaction
              </h3>
              <div className="mt-2 text-sm text-red-700 dark:text-red-300">
                {error}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (!transactionData) {
      return (
        <div className="text-center py-12">
          <div className="text-gray-400 dark:text-gray-600 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No transaction loaded
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            Enter a transaction ID above to get started
          </p>
        </div>
      );
    }

    // Render content based on active tab
    switch (activeTab) {
      case 'raw':
        return (
          <RawView 
            transaction={transactionData}
            loading={isLoading}
            error={error}
          />
        );
      case 'readable':
        return (
          <ReadableView 
            transaction={transactionData}
            loading={isLoading}
            error={error}
          />
        );
      case 'visual':
        return (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="h-96">
              <VisualView 
                transaction={transactionData}
                loading={isLoading}
                error={error}
              />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <MainLayout activeTab={activeTab} onTabChange={setActiveTab}>
      <div className="space-y-6">
        {/* Transaction Input Form */}
        <TransactionInputForm
          onSubmit={handleTransactionSubmit}
          isLoading={isLoading}
          error={error}
        />
        
        {/* Content Area */}
        {renderContent()}
      </div>
    </MainLayout>
  );
}
