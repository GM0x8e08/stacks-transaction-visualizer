/**
 * StatusNode Component for StacksTxViz
 * 
 * Displays status information with appropriate visual indicators.
 */

'use client';

import React from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { StatusNodeData } from '@/types/diagram';

export function StatusNode({ data, selected }: NodeProps) {
  // Debug logging (remove in production)
  if (process.env.NODE_ENV === 'development') {
    console.log('StatusNode data:', data);
  }
  
  if (!data) {
    return (
      <div className="bg-red-100 border-2 border-red-300 rounded-lg p-4 min-w-[200px] min-h-[80px]">
        <h3 className="text-lg font-semibold text-red-900">Error: No data provided</h3>
        <p className="text-sm text-red-700">The StatusNode component did not receive any data.</p>
      </div>
    );
  }

  // Type assertion to ensure data has the expected properties
  const nodeData = data as unknown as StatusNodeData;
  const { status, label, description } = nodeData;

  // Status color mapping
  const statusColors: Record<string, string> = {
    success: 'bg-green-100 text-green-800 border-green-200',
    failed: 'bg-red-100 text-red-800 border-red-200',
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    canonical: 'bg-green-100 text-green-800 border-green-200',
    'non-canonical': 'bg-red-100 text-red-800 border-red-200',
  };

  const statusColor = statusColors[status] || 'bg-gray-100 text-gray-800 border-gray-200';

  // Status icon mapping
  const statusIcons: Record<string, string> = {
    success: '✅',
    failed: '❌',
    pending: '⏳',
    canonical: '✓',
    'non-canonical': '✗',
  };

  const statusIcon = statusIcons[status] || '❓';

  return (
    <div className={`
      bg-white rounded-lg shadow-md border-2 p-3 min-w-[120px] min-h-[40px]
      ${selected ? 'border-blue-500 shadow-lg' : 'border-gray-200'}
      hover:shadow-lg transition-all duration-200
    `}>
      {/* Input Handle */}
      <Handle
        type="target"
        position={Position.Top}
        className="w-2 h-2 bg-gray-400"
        style={{ top: -4 }}
      />

      {/* Node Header */}
      <div className="mb-2">
        <h4 className="text-sm font-semibold text-gray-900">{label}</h4>
      </div>

      {/* Status */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-1">
          <span className="text-lg">{statusIcon}</span>
          <div className={`px-2 py-1 rounded-full text-xs font-medium border ${statusColor}`}>
            {status.toUpperCase()}
          </div>
        </div>
        
        {description && (
          <div className="text-xs text-gray-600">
            {description}
          </div>
        )}
      </div>

      {/* Output Handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="w-2 h-2 bg-gray-400"
        style={{ bottom: -4 }}
      />
    </div>
  );
}
