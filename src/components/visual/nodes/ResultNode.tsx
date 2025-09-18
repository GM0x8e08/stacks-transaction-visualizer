/**
 * ResultNode Component for StacksTxViz
 * 
 * Displays execution results including status, gas usage, and return values.
 */

'use client';

import React, { useState } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { ResultNodeData } from '@/types/diagram';
import { getStatusColors } from '@/utils/colorScheme';
import { FieldTooltip, StatusTooltip } from '@/components/ui/Tooltip';
import { ANIMATION_PRESETS } from '@/utils/animations';

export function ResultNode({ data, selected }: NodeProps) {
  // Debug logging (remove in production)
  if (process.env.NODE_ENV === 'development') {
    console.log('ResultNode data:', data);
  }
  
  const [expanded, setExpanded] = useState(false);

  if (!data) {
    return (
      <div className="bg-red-100 border-2 border-red-300 rounded-lg p-4 min-w-[300px] min-h-[100px]">
        <h3 className="text-lg font-semibold text-red-900">Error: No data provided</h3>
        <p className="text-sm text-red-700">The ResultNode component did not receive any data.</p>
      </div>
    );
  }

  // Type assertion to ensure data has the expected properties
  const nodeData = data as unknown as ResultNodeData;
  const {
    executionStatus,
    gasUsed,
    returnValue,
    errorMessage,
  } = nodeData;

  // Get status colors
  const statusColors = getStatusColors(executionStatus);
  const statusColorClasses = `bg-[${statusColors.light}] text-[${statusColors.text}] border-[${statusColors.border}]`;

  // Format return value for display
  // const formatReturnValue = (value: any) => {
  //   if (value === null || value === undefined) return 'N/A';
  //   
  //   if (typeof value === 'string') {
  //     return value.length > 50 ? `${value.slice(0, 50)}...` : value;
  //   }
  //   
  //   if (typeof value === 'object') {
  //     return JSON.stringify(value);
  //   }
  //   
  //   return String(value);
  // };

  // Format error message for display
  const formatErrorMessage = (message: string) => {
    return message.length > 100 ? `${message.slice(0, 100)}...` : message;
  };

  return (
    <div className={`
      bg-white rounded-lg shadow-lg border-2 p-4 min-w-[300px] min-h-[100px]
      ${selected ? 'border-blue-500 shadow-xl' : 'border-gray-200'}
      hover:shadow-xl transition-all duration-200
      ${ANIMATION_PRESETS.nodeEnter}
      hover:${ANIMATION_PRESETS.nodeHover}
      ${selected ? ANIMATION_PRESETS.nodeSelect : ''}
    `}>
      {/* Input Handle */}
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 bg-gray-400"
        style={{ top: -6 }}
      />

      {/* Node Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-gray-900">Execution Result</h3>
        <StatusTooltip
          status={executionStatus}
          details={executionStatus === 'success' ? 'Transaction executed successfully' : 'Transaction execution failed'}
        >
          <div className={`px-2 py-1 rounded-full text-xs font-medium border ${statusColorClasses}`}>
            {executionStatus.toUpperCase()}
          </div>
        </StatusTooltip>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-2 gap-4">
        {/* Gas Used */}
        <div>
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Gas Used</label>
          <FieldTooltip
            label="Gas Used"
            value={gasUsed ? gasUsed.toLocaleString() : 'N/A'}
            description="Amount of computational resources consumed during execution"
          >
            <div className="mt-1 text-sm font-semibold text-gray-900">
              {gasUsed ? gasUsed.toLocaleString() : 'N/A'}
            </div>
          </FieldTooltip>
        </div>

        {/* Return Value */}
        <div>
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Return Value</label>
          <div className="mt-1">
            {returnValue ? (
              <button
                onClick={() => setExpanded(!expanded)}
                className="text-sm text-blue-600 hover:text-blue-800 underline"
              >
                {expanded ? 'Hide' : 'Show'} value
              </button>
            ) : (
              <span className="text-sm text-gray-500">N/A</span>
            )}
          </div>
        </div>
      </div>

      {/* Expanded Return Value */}
      {expanded && returnValue && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Full Return Value</label>
          <div className="mt-1">
            <pre className="text-xs bg-gray-100 p-2 rounded overflow-x-auto max-h-32">
              {JSON.stringify(returnValue, null, 2)}
            </pre>
          </div>
        </div>
      )}

      {/* Error Message */}
      {errorMessage && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Error Message</label>
          <div className="mt-1">
            <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
              {formatErrorMessage(errorMessage)}
            </div>
            {errorMessage.length > 100 && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="text-xs text-red-600 hover:text-red-800 underline mt-1"
              >
                {expanded ? 'Show less' : 'Show full error'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Expanded Error Message */}
      {expanded && errorMessage && errorMessage.length > 100 && (
        <div className="mt-2">
          <pre className="text-xs bg-red-50 p-2 rounded overflow-x-auto max-h-32 text-red-800">
            {errorMessage}
          </pre>
        </div>
      )}

      {/* Status Summary */}
      <div className="mt-3 pt-3 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Execution Summary</span>
          <div className="flex items-center gap-2">
            {executionStatus === 'success' && (
              <span className="text-green-600 text-sm">✅ Completed Successfully</span>
            )}
            {executionStatus === 'failed' && (
              <span className="text-red-600 text-sm">❌ Execution Failed</span>
            )}
            {executionStatus === 'pending' && (
              <span className="text-yellow-600 text-sm">⏳ Pending Execution</span>
            )}
          </div>
        </div>
      </div>

      {/* Output Handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="w-3 h-3 bg-gray-400"
        style={{ bottom: -6 }}
      />
    </div>
  );
}
