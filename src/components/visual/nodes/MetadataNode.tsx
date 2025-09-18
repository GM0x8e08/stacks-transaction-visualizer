/**
 * MetadataNode Component for StacksTxViz
 * 
 * Displays additional metadata information with proper formatting.
 */

'use client';

import React, { useState } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { MetadataNodeData } from '@/types/diagram';

export function MetadataNode({ data, selected }: NodeProps) {
  // Debug logging (remove in production)
  if (process.env.NODE_ENV === 'development') {
    console.log('MetadataNode data:', data);
  }
  
  const [expanded, setExpanded] = useState(false);

  if (!data) {
    return (
      <div className="bg-red-100 border-2 border-red-300 rounded-lg p-4 min-w-[200px] min-h-[80px]">
        <h3 className="text-lg font-semibold text-red-900">Error: No data provided</h3>
        <p className="text-sm text-red-700">The MetadataNode component did not receive any data.</p>
      </div>
    );
  }

  // Type assertion to ensure data has the expected properties
  const nodeData = data as unknown as MetadataNodeData;
  const { key, value, dataType, label } = nodeData;

  // Format value based on data type
  const formatValue = (val: any, type: string) => {
    if (val === null || val === undefined) return 'N/A';
    
    switch (type) {
      case 'object':
        return JSON.stringify(val, null, 2);
      case 'array':
        return Array.isArray(val) ? `[${val.length} items]` : 'N/A';
      case 'boolean':
        return val ? 'Yes' : 'No';
      case 'number':
        return typeof val === 'number' ? val.toLocaleString() : String(val);
      default:
        return String(val);
    }
  };

  const formattedValue = formatValue(value, dataType);
  const isComplexValue = dataType === 'object' || dataType === 'array';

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
        <div className="text-xs text-gray-500">
          {key} ({dataType})
        </div>
      </div>

      {/* Value */}
      <div className="text-center">
        {isComplexValue ? (
          <div>
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-sm text-blue-600 hover:text-blue-800 underline"
            >
              {expanded ? 'Hide' : 'Show'} {dataType}
            </button>
            {expanded && (
              <pre className="mt-2 text-xs bg-gray-100 p-2 rounded overflow-x-auto max-h-32">
                {formattedValue}
              </pre>
            )}
          </div>
        ) : (
          <div className="text-sm font-medium text-gray-900">
            {formattedValue}
          </div>
        )}
      </div>

      {/* Copy Button */}
      <div className="mt-2 text-center">
        <button
          onClick={() => navigator.clipboard.writeText(String(value))}
          className="px-2 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded transition-colors"
          title="Copy value"
        >
          📋 Copy
        </button>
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
