/**
 * ValueNode Component for StacksTxViz
 * 
 * Displays numeric values and amounts with proper formatting.
 */

'use client';

import React from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { ValueNodeData } from '@/types/diagram';

export function ValueNode({ data, selected }: NodeProps) {
  // Debug logging (remove in production)
  if (process.env.NODE_ENV === 'development') {
    console.log('ValueNode data:', data);
  }
  
  if (!data) {
    return (
      <div className="bg-red-100 border-2 border-red-300 rounded-lg p-4 min-w-[200px] min-h-[80px]">
        <h3 className="text-lg font-semibold text-red-900">Error: No data provided</h3>
        <p className="text-sm text-red-700">The ValueNode component did not receive any data.</p>
      </div>
    );
  }

  // Type assertion to ensure data has the expected properties
  const nodeData = data as unknown as ValueNodeData;
  const { value, unit, formattedValue, label } = nodeData;

  // Format value for display
  const formatValue = (val: string | number, unit: string) => {
    const numValue = typeof val === 'string' ? parseFloat(val) : val;
    
    if (isNaN(numValue)) return `${val} ${unit}`;
    
    // Format based on unit
    if (unit === 'STX' || unit === 'microSTX') {
      if (numValue >= 1000000) {
        return `${(numValue / 1000000).toFixed(2)}M ${unit}`;
      } else if (numValue >= 1000) {
        return `${(numValue / 1000).toFixed(2)}K ${unit}`;
      } else {
        return `${numValue.toFixed(2)} ${unit}`;
      }
    }
    
    if (unit === 'bytes' || unit === 'microSTX') {
      return `${numValue.toLocaleString()} ${unit}`;
    }
    
    return `${numValue} ${unit}`;
  };

  const displayValue = formattedValue || formatValue(value, unit);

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

      {/* Value */}
      <div className="text-center">
        <div className="text-lg font-bold text-gray-900">
          {displayValue}
        </div>
        <div className="text-xs text-gray-500 mt-1">
          {unit}
        </div>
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
