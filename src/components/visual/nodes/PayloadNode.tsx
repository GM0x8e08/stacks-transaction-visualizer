/**
 * PayloadNode Component for StacksTxViz
 * 
 * Displays type-specific transaction data based on transaction type.
 */

'use client';

import React, { useState } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { PayloadNodeData, TokenTransferPayloadData, SmartContractPayloadData, ContractCallPayloadData } from '@/types/diagram';
import { getTransactionTypeColors } from '@/utils/colorScheme';
import { FieldTooltip, AddressTooltip, TransactionTypeTooltip } from '@/components/ui/Tooltip';
import { getTransactionTypeDescription } from '@/utils/transactionTypes';
import { ANIMATION_PRESETS } from '@/utils/animations';

export function PayloadNode({ data, selected }: NodeProps) {
  // Debug logging (remove in production)
  if (process.env.NODE_ENV === 'development') {
    console.log('PayloadNode data:', data);
  }
  
  const [expanded, setExpanded] = useState(false);

  if (!data) {
    return (
      <div className="bg-red-100 border-2 border-red-300 rounded-lg p-4 min-w-[300px] min-h-[100px]">
        <h3 className="text-lg font-semibold text-red-900">Error: No data provided</h3>
        <p className="text-sm text-red-700">The PayloadNode component did not receive any data.</p>
      </div>
    );
  }

  // Type assertion to ensure data has the expected properties
  const nodeData = data as unknown as PayloadNodeData;
  const { transactionType, typeSpecificData } = nodeData;

  // Get transaction type colors
  const typeColors = getTransactionTypeColors(transactionType);
  const typeColorClasses = `bg-[${typeColors.light}] border-[${typeColors.border}] text-[${typeColors.text}]`;

  // Render token transfer payload
  const renderTokenTransferPayload = (payload: TokenTransferPayloadData) => (
    <div className="space-y-3">
      {/* Recipient Address */}
      <div>
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Recipient</label>
        <div className="flex items-center gap-2 mt-1">
          <AddressTooltip
            address={payload.recipientAddress}
            addressType="STX Address"
            className="flex-1"
          >
            <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded flex-1 cursor-help">
              {payload.recipientAddress.length > 16 
                ? `${payload.recipientAddress.slice(0, 8)}...${payload.recipientAddress.slice(-8)}`
                : payload.recipientAddress
              }
            </code>
          </AddressTooltip>
          <button
            onClick={() => navigator.clipboard.writeText(payload.recipientAddress)}
            className="px-2 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded transition-colors"
            title="Copy full address"
          >
            📋
          </button>
        </div>
      </div>

      {/* Amount and Asset */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Amount</label>
          <div className="mt-1">
            <FieldTooltip
              label="Transfer Amount"
              value={`${payload.amount} microSTX`}
              description="Amount being transferred in microSTX (1 STX = 1,000,000 microSTX)"
            >
              <div className="text-sm font-semibold text-gray-900 cursor-help">
                {payload.amount} microSTX
              </div>
            </FieldTooltip>
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Asset</label>
          <div className="mt-1">
            <FieldTooltip
              label="Asset Identifier"
              value={payload.assetIdentifier}
              description="Token or asset being transferred"
            >
              <div className="text-sm font-semibold text-gray-900 cursor-help">
                {payload.assetIdentifier}
              </div>
            </FieldTooltip>
          </div>
        </div>
      </div>

      {/* Memo */}
      {payload.memo && (
        <div>
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Memo</label>
          <div className="mt-1">
            <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded block">
              {payload.memo}
            </code>
          </div>
        </div>
      )}
    </div>
  );

  // Render smart contract payload
  const renderSmartContractPayload = (payload: SmartContractPayloadData) => (
    <div className="space-y-3">
      {/* Contract ID */}
      <div>
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Contract ID</label>
        <div className="flex items-center gap-2 mt-1">
          <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded flex-1">
            {payload.contractId.length > 20 
              ? `${payload.contractId.slice(0, 10)}...${payload.contractId.slice(-10)}`
              : payload.contractId
          }
          </code>
          <button
            onClick={() => navigator.clipboard.writeText(payload.contractId)}
            className="px-2 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded transition-colors"
            title="Copy full contract ID"
          >
            📋
          </button>
        </div>
      </div>

      {/* Clarity Version */}
      <div>
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Clarity Version</label>
        <div className="mt-1 text-sm font-semibold text-gray-900">
          {payload.clarityVersion}
        </div>
      </div>

      {/* Source Code */}
      <div>
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Source Code</label>
        <div className="mt-1">
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-sm text-blue-600 hover:text-blue-800 underline"
          >
            {expanded ? 'Hide' : 'Show'} source code
          </button>
          {expanded && (
            <pre className="mt-2 text-xs bg-gray-100 p-2 rounded overflow-x-auto max-h-32">
              {payload.sourceCode}
            </pre>
          )}
        </div>
      </div>
    </div>
  );

  // Render contract call payload
  const renderContractCallPayload = (payload: ContractCallPayloadData) => (
    <div className="space-y-3">
      {/* Contract ID */}
      <div>
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Contract ID</label>
        <div className="flex items-center gap-2 mt-1">
          <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded flex-1">
            {payload.contractId.length > 20 
              ? `${payload.contractId.slice(0, 10)}...${payload.contractId.slice(-10)}`
              : payload.contractId
          }
          </code>
          <button
            onClick={() => navigator.clipboard.writeText(payload.contractId)}
            className="px-2 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded transition-colors"
            title="Copy full contract ID"
          >
            📋
          </button>
        </div>
      </div>

      {/* Function Name */}
      <div>
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Function</label>
        <div className="mt-1 text-sm font-semibold text-gray-900">
          {payload.functionName}
        </div>
      </div>

      {/* Function Signature */}
      <div>
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Signature</label>
        <div className="mt-1">
          <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded block">
            {payload.functionSignature}
          </code>
        </div>
      </div>

      {/* Arguments */}
      <div>
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Arguments</label>
        <div className="mt-1">
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-sm text-blue-600 hover:text-blue-800 underline"
          >
            {expanded ? 'Hide' : 'Show'} arguments ({payload.functionArgs.length})
          </button>
          {expanded && (
            <pre className="mt-2 text-xs bg-gray-100 p-2 rounded overflow-x-auto max-h-32">
              {JSON.stringify(payload.functionArgs, null, 2)}
            </pre>
          )}
        </div>
      </div>
    </div>
  );

  // Get type-specific content
  const renderPayloadContent = () => {
    switch (transactionType) {
      case 'token_transfer':
        return renderTokenTransferPayload(typeSpecificData as TokenTransferPayloadData);
      case 'smart_contract':
        return renderSmartContractPayload(typeSpecificData as SmartContractPayloadData);
      case 'contract_call':
        return renderContractCallPayload(typeSpecificData as ContractCallPayloadData);
      default:
        return <div className="text-gray-500">Unknown transaction type</div>;
    }
  };

  return (
    <div className={`
      bg-white rounded-lg shadow-lg border-2 p-4 min-w-[350px] min-h-[200px]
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
        <h3 className="text-lg font-semibold text-gray-900">Transaction Payload</h3>
        <TransactionTypeTooltip
          type={transactionType}
          description={getTransactionTypeDescription(transactionType)}
        >
          <div className={`px-2 py-1 rounded-full text-xs font-medium border ${typeColorClasses} cursor-help`}>
            {transactionType.replace('_', ' ').toUpperCase()}
          </div>
        </TransactionTypeTooltip>
      </div>

      {/* Payload Content */}
      {renderPayloadContent()}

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
