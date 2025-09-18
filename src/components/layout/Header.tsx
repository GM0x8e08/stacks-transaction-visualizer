'use client';

/**
 * Header - The main header component for StacksTxViz
 * 
 * This component displays the application title and provides
 * a clean, professional header for the transaction visualizer.
 */
export default function Header() {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Title */}
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">ST</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                StacksTxViz
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Stacks Transaction Visualizer
              </p>
            </div>
          </div>
          
          {/* Status Indicator */}
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-sm text-gray-600 dark:text-gray-300">
              Ready
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
