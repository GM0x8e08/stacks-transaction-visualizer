/**
 * HeaderNode Component for StacksTxViz
 * 
 * Displays core transaction metadata including sender, fee, nonce, and status.
 */

'use client';

import React from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { HeaderNodeData } from '@/types/diagram';
import { getStatusColors } from '@/utils/colorScheme';
import { FieldTooltip, AddressTooltip, StatusTooltip } from '@/components/ui/Tooltip';
import { ANIMATION_PRESETS } from '@/utils/animations';

export function HeaderNode({ data, selected }: NodeProps) {
  // Debug logging (remove in production)
  if (process.env.NODE_ENV === 'development') {
    console.log('HeaderNode data:', data);
  }
  
  if (!data) {
    return (
      <div className="bg-red-100 border-2 border-red-300 rounded-lg p-4 min-w-[400px] min-h-[120px]">
        <h3 className="text-lg font-semibold text-red-900">Error: No data provided</h3>
        <p className="text-sm text-red-700">The HeaderNode component did not receive any data.</p>
      </div>
    );
  }

  // Type assertion to ensure data has the expected properties
  const nodeData = data as unknown as HeaderNodeData;
  const {
    transactionId,
    senderAddress,
    fee,
    nonce,
    status,
    sponsored,
    feeRate,
  } = nodeData;

  // Format transaction ID for display
  const shortTxId = transactionId.length > 16 
    ? `${transactionId.slice(0, 8)}...${transactionId.slice(-8)}`
    : transactionId;

  // Format sender address for display
  const shortSenderAddress = senderAddress.length > 16
    ? `${senderAddress.slice(0, 8)}...${senderAddress.slice(-8)}`
    : senderAddress;

  // Get status colors
  const statusColors = getStatusColors(status);
  const statusColorClasses = `bg-[${statusColors.light}] text-[${statusColors.text}] border-[${statusColors.border}]`;

  return (
    <div className={`
      bg-white rounded-lg shadow-lg border-2 p-4 min-w-[400px] min-h-[120px]
      ${selected ? 'border-blue-500 shadow-xl' : 'border-gray-200'}
      ${ANIMATION_PRESETS.nodeEnter}
      ${ANIMATION_PRESETS.nodeHover}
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
        <h3 className="text-lg font-semibold text-gray-900">Transaction Header</h3>
        <StatusTooltip 
          status={status}
          details={`Transaction ${status === 'success' ? 'completed successfully' : status === 'failed' ? 'failed to execute' : 'is pending execution'}`}
        >
          <div className={`px-2 py-1 rounded-full text-xs font-medium border ${statusColorClasses} cursor-help`}>
            {status.toUpperCase()}
          </div>
        </StatusTooltip>
      </div>

      {/* Transaction ID */}
      <div className="mb-3">
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Transaction ID</label>
        <div className="flex items-center gap-2 mt-1">
          <FieldTooltip
            label="Transaction ID"
            value={transactionId}
            description="Unique identifier for this transaction"
            className="flex-1"
          >
            <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded flex-1 cursor-help">
              {shortTxId}
            </code>
          </FieldTooltip>
          <button
            onClick={() => navigator.clipboard.writeText(transactionId)}
            className="px-2 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded transition-colors"
            title="Copy full transaction ID"
          >
            📋
          </button>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-2 gap-4">
        {/* Sender Address */}
        <div>
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Sender</label>
          <div className="flex items-center gap-2 mt-1">
            <AddressTooltip
              address={senderAddress}
              addressType="STX Address"
              className="flex-1"
            >
              <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded flex-1 cursor-help">
                {shortSenderAddress}
              </code>
            </AddressTooltip>
            <button
              onClick={() => navigator.clipboard.writeText(senderAddress)}
              className="px-2 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded transition-colors"
              title="Copy full address"
            >
              📋
            </button>
          </div>
        </div>

        {/* Fee */}
        <div>
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Fee</label>
          <div className="mt-1">
            <FieldTooltip
              label="Transaction Fee"
              value={`${fee} STX`}
              description={`Fee rate: ${feeRate} microSTX per byte`}
            >
              <div className="text-sm font-semibold text-gray-900 cursor-help">
                {fee} STX
              </div>
            </FieldTooltip>
            <div className="text-xs text-gray-500">
              Rate: {feeRate} microSTX/byte
            </div>
          </div>
        </div>

        {/* Nonce */}
        <div>
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Nonce</label>
          <div className="mt-1">
            <FieldTooltip
              label="Nonce"
              value={nonce.toString()}
              description="Sequential number to prevent transaction replay attacks"
            >
              <div className="text-sm font-semibold text-gray-900 cursor-help">
                {nonce}
              </div>
            </FieldTooltip>
          </div>
        </div>

        {/* Sponsored Status */}
        <div>
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Sponsored</label>
          <div className="mt-1">
            <div className={`text-sm font-medium ${sponsored ? 'text-green-600' : 'text-gray-600'}`}>
              {sponsored ? 'Yes' : 'No'}
            </div>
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
