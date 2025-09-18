'use client';

interface TabNavigationProps {
  activeTab: 'raw' | 'readable' | 'visual';
  onTabChange: (tab: 'raw' | 'readable' | 'visual') => void;
}

/**
 * TabNavigation - Tab navigation component for switching between views
 * 
 * This component provides three tabs for different transaction viewing modes:
 * - Raw: Display serialized hex string
 * - Readable: Display deserialized JSON with labels
 * - Visual: Display interactive diagram
 * 
 * @param activeTab - Currently selected tab
 * @param onTabChange - Callback function when tab changes
 */
export default function TabNavigation({ activeTab, onTabChange }: TabNavigationProps) {
  const tabs = [
    {
      id: 'raw' as const,
      label: 'Raw',
      description: 'Serialized hex string',
      icon: '🔢'
    },
    {
      id: 'readable' as const,
      label: 'Readable',
      description: 'Deserialized JSON',
      icon: '📄'
    },
    {
      id: 'visual' as const,
      label: 'Visual',
      description: 'Interactive diagram',
      icon: '📊'
    }
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-0" aria-label="Tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`
                flex-1 px-6 py-4 text-sm font-medium text-center border-b-2 transition-colors duration-200
                ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
                }
              `}
              aria-current={activeTab === tab.id ? 'page' : undefined}
            >
              <div className="flex flex-col items-center space-y-1">
                <span className="text-lg">{tab.icon}</span>
                <span>{tab.label}</span>
                <span className="text-xs opacity-75">{tab.description}</span>
              </div>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
