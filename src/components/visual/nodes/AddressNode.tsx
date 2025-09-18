/**
 * AddressNode Component for StacksTxViz
 * 
 * Displays individual addresses with type and balance information.
 */

'use client';

import React from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { AddressNodeData } from '@/types/diagram';

export function AddressNode({ data, selected }: NodeProps) {
  // Debug logging (remove in production)
  if (process.env.NODE_ENV === 'development') {
    console.log('AddressNode data:', data);
  }
  
  if (!data) {
    return (
      <div className="bg-red-100 border-2 border-red-300 rounded-lg p-4 min-w-[150px] min-h-[60px]">
        <h3 className="text-lg font-semibold text-red-900">Error: No data provided</h3>
        <p className="text-sm text-red-700">The AddressNode component did not receive any data.</p>
      </div>
    );
  }

  // Type assertion to ensure data has the expected properties
  const nodeData = data as unknown as AddressNodeData;
  const { address, addressType, balance, label } = nodeData;

  // Format address for display
  const shortAddress = address.length > 16 
    ? `${address.slice(0, 8)}...${address.slice(-8)}`
    : address;

  // Address type color mapping
  const typeColors: Record<string, string> = {
    stx: 'bg-green-100 text-green-800 border-green-200',
    contract: 'bg-blue-100 text-blue-800 border-blue-200',
    principal: 'bg-purple-100 text-purple-800 border-purple-200',
  };

  const typeColor = typeColors[addressType] || 'bg-gray-100 text-gray-800 border-gray-200';

  // Format balance for display
  const formatBalance = (balance: string | undefined) => {
    if (!balance) return 'N/A';
    
    const numBalance = parseFloat(balance);
    if (isNaN(numBalance)) return balance;
    
    if (numBalance >= 1000000) {
      return `${(numBalance / 1000000).toFixed(2)}M STX`;
    } else if (numBalance >= 1000) {
      return `${(numBalance / 1000).toFixed(2)}K STX`;
    } else {
      return `${numBalance.toFixed(2)} STX`;
    }
  };

  return (
    <div className={`
      bg-white rounded-lg shadow-md border-2 p-3 min-w-[150px] min-h-[60px]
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
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-semibold text-gray-900">{label}</h4>
        <div className={`px-1 py-0.5 rounded-full text-xs font-medium border ${typeColor}`}>
          {addressType.toUpperCase()}
        </div>
      </div>

      {/* Address */}
      <div className="mb-2">
        <div className="flex items-center gap-1">
          <code className="text-xs font-mono bg-gray-100 px-2 py-1 rounded flex-1">
            {shortAddress}
          </code>
          <button
            onClick={() => navigator.clipboard.writeText(address)}
            className="px-1 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded transition-colors"
            title="Copy full address"
          >
            📋
          </button>
        </div>
      </div>

      {/* Balance */}
      {balance && (
        <div>
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Balance</label>
          <div className="mt-1 text-xs font-semibold text-gray-900">
            {formatBalance(balance)}
          </div>
        </div>
      )}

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
