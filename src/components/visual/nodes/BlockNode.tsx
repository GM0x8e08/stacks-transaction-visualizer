/**
 * BlockNode Component for StacksTxViz
 * 
 * Displays blockchain context information including block height, hash, and timestamp.
 */

'use client';

import React from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { BlockNodeData } from '@/types/diagram';

export function BlockNode({ data, selected }: NodeProps) {
  // Debug logging (remove in production)
  if (process.env.NODE_ENV === 'development') {
    console.log('BlockNode data:', data);
  }
  
  if (!data) {
    return (
      <div className="bg-red-100 border-2 border-red-300 rounded-lg p-4 min-w-[300px] min-h-[100px]">
        <h3 className="text-lg font-semibold text-red-900">Error: No data provided</h3>
        <p className="text-sm text-red-700">The BlockNode component did not receive any data.</p>
      </div>
    );
  }

  // Type assertion to ensure data has the expected properties
  const nodeData = data as unknown as BlockNodeData;
  const {
    blockHeight,
    blockHash,
    timestamp,
    canonical,
    microblockCanonical,
    microblockSequence,
    microblockHash,
  } = nodeData;

  // Format block hash for display
  const shortBlockHash = blockHash.length > 16 
    ? `${blockHash.slice(0, 8)}...${blockHash.slice(-8)}`
    : blockHash;

  // Format microblock hash for display
  const shortMicroblockHash = microblockHash && microblockHash.length > 16
    ? `${microblockHash.slice(0, 8)}...${microblockHash.slice(-8)}`
    : microblockHash;

  // Format timestamp for display
  const formatTimestamp = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      return date.toLocaleString();
    } catch {
      return timestamp;
    }
  };

  // Canonical status color
  const canonicalColor = canonical 
    ? 'bg-green-100 text-green-800 border-green-200'
    : 'bg-red-100 text-red-800 border-red-200';

  return (
    <div className={`
      bg-white rounded-lg shadow-lg border-2 p-4 min-w-[300px] min-h-[100px]
      ${selected ? 'border-blue-500 shadow-xl' : 'border-gray-200'}
      hover:shadow-xl transition-all duration-200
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
        <h3 className="text-lg font-semibold text-gray-900">Block Information</h3>
        <div className={`px-2 py-1 rounded-full text-xs font-medium border ${canonicalColor}`}>
          {canonical ? 'CANONICAL' : 'NON-CANONICAL'}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-2 gap-4">
        {/* Block Height */}
        <div>
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Height</label>
          <div className="mt-1 text-sm font-semibold text-gray-900">
            {blockHeight.toLocaleString()}
          </div>
        </div>

        {/* Block Hash */}
        <div>
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Block Hash</label>
          <div className="flex items-center gap-2 mt-1">
            <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded flex-1">
              {shortBlockHash}
            </code>
            <button
              onClick={() => navigator.clipboard.writeText(blockHash)}
              className="px-2 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded transition-colors"
              title="Copy full block hash"
            >
              📋
            </button>
          </div>
        </div>

        {/* Timestamp */}
        <div className="col-span-2">
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Timestamp</label>
          <div className="mt-1 text-sm text-gray-900">
            {formatTimestamp(timestamp)}
          </div>
        </div>
      </div>

      {/* Microblock Information */}
      {microblockSequence !== undefined && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-medium text-gray-700">Microblock</h4>
            <div className={`px-2 py-1 rounded-full text-xs font-medium border ${
              microblockCanonical 
                ? 'bg-green-100 text-green-800 border-green-200'
                : 'bg-red-100 text-red-800 border-red-200'
            }`}>
              {microblockCanonical ? 'CANONICAL' : 'NON-CANONICAL'}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Sequence</label>
              <div className="mt-1 text-sm font-semibold text-gray-900">
                {microblockSequence}
              </div>
            </div>
            
            {microblockHash && (
              <div>
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Hash</label>
                <div className="flex items-center gap-2 mt-1">
                  <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded flex-1">
                    {shortMicroblockHash}
                  </code>
                  <button
                    onClick={() => navigator.clipboard.writeText(microblockHash)}
                    className="px-2 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded transition-colors"
                    title="Copy full microblock hash"
                  >
                    📋
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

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
