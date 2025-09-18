'use client';

import { ReactNode } from 'react';
import Header from './Header';
import TabNavigation from './TabNavigation';

interface MainLayoutProps {
  children: ReactNode;
  activeTab: 'raw' | 'readable' | 'visual';
  onTabChange: (tab: 'raw' | 'readable' | 'visual') => void;
}

/**
 * MainLayout - The primary layout component for StacksTxViz
 * 
 * This component provides the overall structure of the application including:
 * - Header with title and navigation
 * - Tab navigation for switching between views
 * - Main content area for displaying transaction data
 * 
 * @param children - The main content to be displayed
 * @param activeTab - Currently selected tab
 * @param onTabChange - Callback function when tab changes
 */
export default function MainLayout({ children, activeTab, onTabChange }: MainLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header Section */}
      <Header />
      
      {/* Main Content Area */}
      <main className="container mx-auto px-4 py-8">
        {/* Tab Navigation */}
        <TabNavigation activeTab={activeTab} onTabChange={onTabChange} />
        
        {/* Content Area */}
        <div className="mt-6">
          {children}
        </div>
      </main>
    </div>
  );
}
