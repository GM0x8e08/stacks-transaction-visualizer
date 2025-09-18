/**
 * Diagram Factory for StacksTxViz
 * 
 * Converts transaction data into diagram nodes and edges for React Flow.
 */

import { BaseTransaction } from '@/types/api';
import { 
  DiagramNodeData, 
  ConnectionData, 
  HeaderNodeData, 
  PayloadNodeData, 
  BlockNodeData, 
  ResultNodeData,
  AddressNodeData,
  ValueNodeData,
  StatusNodeData,
  MetadataNodeData,
  TokenTransferPayloadData,
  SmartContractPayloadData,
  ContractCallPayloadData
} from '@/types/diagram';

/**
 * Create diagram nodes and edges from transaction data
 */
export function createDiagramFromTransaction(transaction: BaseTransaction): {
  nodes: DiagramNodeData[];
  edges: ConnectionData[];
} {
  const nodes: DiagramNodeData[] = [];
  const edges: ConnectionData[] = [];

  // Create primary nodes
  const headerNode = createHeaderNode(transaction);
  const payloadNode = createPayloadNode(transaction);
  const blockNode = createBlockNode(transaction);
  const resultNode = createResultNode(transaction);

  nodes.push(headerNode, payloadNode, blockNode, resultNode);

  // Create secondary nodes based on transaction type
  const secondaryNodes = createSecondaryNodes(transaction);
  nodes.push(...secondaryNodes);

  // Create primary flow edges
  edges.push(
    {
      id: 'header-to-payload',
      source: headerNode.id,
      target: payloadNode.id,
      type: 'primary-flow',
      label: 'Transaction Data',
    },
    {
      id: 'payload-to-block',
      source: payloadNode.id,
      target: blockNode.id,
      type: 'primary-flow',
      label: 'Block Context',
    },
    {
      id: 'block-to-result',
      source: blockNode.id,
      target: resultNode.id,
      type: 'primary-flow',
      label: 'Execution Result',
    }
  );

  // Create data flow edges
  const dataFlowEdges = createDataFlowEdges(transaction, nodes);
  edges.push(...dataFlowEdges);

  // Create reference flow edges
  const referenceFlowEdges = createReferenceFlowEdges(transaction, nodes);
  edges.push(...referenceFlowEdges);

  // Create status flow edges
  const statusFlowEdges = createStatusFlowEdges(transaction, nodes);
  edges.push(...statusFlowEdges);

  return { nodes, edges };
}

/**
 * Create header node from transaction data
 */
function createHeaderNode(transaction: BaseTransaction): HeaderNodeData {
  return {
    id: 'header',
    type: 'header',
    label: 'Transaction Header',
    position: { x: 0, y: 0 },
    size: { width: 400, height: 120 },
    visible: true,
    expanded: true,
    interactive: true,
    transactionId: transaction.tx_id,
    senderAddress: transaction.sender_address,
    fee: transaction.fee,
    nonce: transaction.nonce,
    status: transaction.tx_status,
    sponsored: transaction.sponsored,
    feeRate: transaction.fee_rate,
  };
}

/**
 * Create payload node from transaction data
 */
function createPayloadNode(transaction: BaseTransaction): PayloadNodeData {
  let typeSpecificData: TokenTransferPayloadData | SmartContractPayloadData | ContractCallPayloadData;

  switch (transaction.tx_type) {
    case 'token_transfer':
      typeSpecificData = {
        recipientAddress: transaction.token_transfer?.recipient_address || '',
        amount: transaction.token_transfer?.amount || '',
        assetIdentifier: transaction.token_transfer?.asset_identifier || '',
        memo: transaction.token_transfer?.memo,
      };
      break;
    case 'smart_contract':
      typeSpecificData = {
        contractId: transaction.smart_contract?.contract_id || '',
        sourceCode: transaction.smart_contract?.source_code || '',
        clarityVersion: transaction.smart_contract?.clarity_version || 0,
        contractAbi: transaction.smart_contract?.contract_abi || {},
      };
      break;
    case 'contract_call':
      typeSpecificData = {
        contractId: transaction.contract_call?.contract_id || '',
        functionName: transaction.contract_call?.function_name || '',
        functionSignature: transaction.contract_call?.function_signature || '',
        functionArgs: transaction.contract_call?.function_args || [],
      };
      break;
    default:
      typeSpecificData = {
        recipientAddress: '',
        amount: '',
        assetIdentifier: '',
        memo: '',
      };
  }

  return {
    id: 'payload',
    type: 'payload',
    label: 'Transaction Payload',
    position: { x: 0, y: 0 },
    size: { width: 350, height: 200 },
    visible: true,
    expanded: true,
    interactive: true,
    transactionType: transaction.tx_type,
    typeSpecificData,
  };
}

/**
 * Create block node from transaction data
 */
function createBlockNode(transaction: BaseTransaction): BlockNodeData {
  return {
    id: 'block',
    type: 'block',
    label: 'Block Information',
    position: { x: 0, y: 0 },
    size: { width: 300, height: 100 },
    visible: true,
    expanded: true,
    interactive: true,
    blockHeight: transaction.block_height,
    blockHash: transaction.block_hash,
    timestamp: transaction.block_time_iso,
    canonical: transaction.canonical,
    microblockCanonical: transaction.microblock_canonical,
    microblockSequence: transaction.microblock_sequence,
    microblockHash: transaction.microblock_hash,
  };
}

/**
 * Create result node from transaction data
 */
function createResultNode(transaction: BaseTransaction): ResultNodeData {
  return {
    id: 'result',
    type: 'result',
    label: 'Execution Result',
    position: { x: 0, y: 0 },
    size: { width: 300, height: 100 },
    visible: true,
    expanded: true,
    interactive: true,
    executionStatus: transaction.tx_status,
    gasUsed: undefined, // Not available in current API response
    returnValue: undefined, // Not available in current API response
    errorMessage: undefined, // Not available in current API response
  };
}

/**
 * Create secondary nodes based on transaction type
 */
function createSecondaryNodes(transaction: BaseTransaction): DiagramNodeData[] {
  const nodes: DiagramNodeData[] = [];

  // Create address nodes
  const addressNodes = createAddressNodes(transaction);
  nodes.push(...addressNodes);

  // Create value nodes
  const valueNodes = createValueNodes(transaction);
  nodes.push(...valueNodes);

  // Create status nodes
  const statusNodes = createStatusNodes(transaction);
  nodes.push(...statusNodes);

  // Create metadata nodes
  const metadataNodes = createMetadataNodes(transaction);
  nodes.push(...metadataNodes);

  return nodes;
}

/**
 * Create address nodes
 */
function createAddressNodes(transaction: BaseTransaction): AddressNodeData[] {
  const nodes: AddressNodeData[] = [];

  // Sender address
  nodes.push({
    id: 'sender-address',
    type: 'address',
    label: 'Sender',
    position: { x: 0, y: 0 },
    size: { width: 150, height: 60 },
    visible: true,
    expanded: true,
    interactive: true,
    address: transaction.sender_address,
    addressType: 'stx',
    balance: undefined, // Not available in current API response
  });

  // Transaction type specific addresses
  switch (transaction.tx_type) {
    case 'token_transfer':
      if (transaction.token_transfer?.recipient_address) {
        nodes.push({
          id: 'recipient-address',
          type: 'address',
          label: 'Recipient',
          position: { x: 0, y: 0 },
          size: { width: 150, height: 60 },
          visible: true,
          expanded: true,
          interactive: true,
          address: transaction.token_transfer.recipient_address,
          addressType: 'stx',
          balance: undefined,
        });
      }
      break;
    case 'smart_contract':
      if (transaction.smart_contract?.contract_id) {
        nodes.push({
          id: 'contract-address',
          type: 'address',
          label: 'Contract',
          position: { x: 0, y: 0 },
          size: { width: 150, height: 60 },
          visible: true,
          expanded: true,
          interactive: true,
          address: transaction.smart_contract.contract_id,
          addressType: 'contract',
          balance: undefined,
        });
      }
      break;
    case 'contract_call':
      if (transaction.contract_call?.contract_id) {
        nodes.push({
          id: 'contract-address',
          type: 'address',
          label: 'Contract',
          position: { x: 0, y: 0 },
          size: { width: 150, height: 60 },
          visible: true,
          expanded: true,
          interactive: true,
          address: transaction.contract_call.contract_id,
          addressType: 'contract',
          balance: undefined,
        });
      }
      break;
  }

  return nodes;
}

/**
 * Create value nodes
 */
function createValueNodes(transaction: BaseTransaction): ValueNodeData[] {
  const nodes: ValueNodeData[] = [];

  // Fee value
  nodes.push({
    id: 'fee-value',
    type: 'value',
    label: 'Fee',
    position: { x: 0, y: 0 },
    size: { width: 120, height: 40 },
    visible: true,
    expanded: true,
    interactive: true,
    value: transaction.fee,
    unit: 'STX',
    formattedValue: `${transaction.fee} STX`,
  });

  // Nonce value
  nodes.push({
    id: 'nonce-value',
    type: 'value',
    label: 'Nonce',
    position: { x: 0, y: 0 },
    size: { width: 120, height: 40 },
    visible: true,
    expanded: true,
    interactive: true,
    value: transaction.nonce,
    unit: '',
    formattedValue: String(transaction.nonce),
  });

  // Transaction type specific values
  switch (transaction.tx_type) {
    case 'token_transfer':
      if (transaction.token_transfer?.amount) {
        nodes.push({
          id: 'amount-value',
          type: 'value',
          label: 'Amount',
          position: { x: 0, y: 0 },
          size: { width: 120, height: 40 },
          visible: true,
          expanded: true,
          interactive: true,
          value: transaction.token_transfer.amount,
          unit: 'microSTX',
          formattedValue: `${transaction.token_transfer.amount} microSTX`,
        });
      }
      break;
  }

  return nodes;
}

/**
 * Create status nodes
 */
function createStatusNodes(transaction: BaseTransaction): StatusNodeData[] {
  const nodes: StatusNodeData[] = [];

  // Transaction status
  nodes.push({
    id: 'tx-status',
    type: 'status',
    label: 'Transaction Status',
    position: { x: 0, y: 0 },
    size: { width: 120, height: 40 },
    visible: true,
    expanded: true,
    interactive: true,
    status: transaction.tx_status,
    description: 'Current transaction status',
  });

  // Canonical status
  nodes.push({
    id: 'canonical-status',
    type: 'status',
    label: 'Canonical',
    position: { x: 0, y: 0 },
    size: { width: 120, height: 40 },
    visible: true,
    expanded: true,
    interactive: true,
    status: transaction.canonical ? 'canonical' : 'non-canonical',
    description: 'Block canonical status',
  });

  return nodes;
}

/**
 * Create metadata nodes
 */
function createMetadataNodes(transaction: BaseTransaction): MetadataNodeData[] {
  const nodes: MetadataNodeData[] = [];

  // Transaction index
  nodes.push({
    id: 'tx-index',
    type: 'metadata',
    label: 'Transaction Index',
    position: { x: 0, y: 0 },
    size: { width: 120, height: 40 },
    visible: true,
    expanded: true,
    interactive: true,
    key: 'tx_index',
    value: transaction.tx_index,
    dataType: 'number',
  });

  // Sponsored status
  nodes.push({
    id: 'sponsored-metadata',
    type: 'metadata',
    label: 'Sponsored',
    position: { x: 0, y: 0 },
    size: { width: 120, height: 40 },
    visible: true,
    expanded: true,
    interactive: true,
    key: 'sponsored',
    value: transaction.sponsored,
    dataType: 'boolean',
  });

  return nodes;
}

/**
 * Create data flow edges
 */
function createDataFlowEdges(transaction: BaseTransaction, nodes: DiagramNodeData[]): ConnectionData[] {
  const edges: ConnectionData[] = [];

  // Connect header to address nodes
  const senderAddressNode = nodes.find(n => n.id === 'sender-address');
  if (senderAddressNode) {
    edges.push({
      id: 'header-to-sender',
      source: 'header',
      target: 'sender-address',
      type: 'data-flow',
      label: 'Sender',
    });
  }

  // Connect header to value nodes
  const feeValueNode = nodes.find(n => n.id === 'fee-value');
  if (feeValueNode) {
    edges.push({
      id: 'header-to-fee',
      source: 'header',
      target: 'fee-value',
      type: 'data-flow',
      label: 'Fee',
    });
  }

  const nonceValueNode = nodes.find(n => n.id === 'nonce-value');
  if (nonceValueNode) {
    edges.push({
      id: 'header-to-nonce',
      source: 'header',
      target: 'nonce-value',
      type: 'data-flow',
      label: 'Nonce',
    });
  }

  // Connect payload to address nodes
  const recipientAddressNode = nodes.find(n => n.id === 'recipient-address');
  if (recipientAddressNode) {
    edges.push({
      id: 'payload-to-recipient',
      source: 'payload',
      target: 'recipient-address',
      type: 'data-flow',
      label: 'Recipient',
    });
  }

  const contractAddressNode = nodes.find(n => n.id === 'contract-address');
  if (contractAddressNode) {
    edges.push({
      id: 'payload-to-contract',
      source: 'payload',
      target: 'contract-address',
      type: 'data-flow',
      label: 'Contract',
    });
  }

  // Connect payload to value nodes
  const amountValueNode = nodes.find(n => n.id === 'amount-value');
  if (amountValueNode) {
    edges.push({
      id: 'payload-to-amount',
      source: 'payload',
      target: 'amount-value',
      type: 'data-flow',
      label: 'Amount',
    });
  }

  return edges;
}

/**
 * Create reference flow edges
 */
function createReferenceFlowEdges(transaction: BaseTransaction, nodes: DiagramNodeData[]): ConnectionData[] {
  const edges: ConnectionData[] = [];

  // Connect block to metadata nodes
  const txIndexNode = nodes.find(n => n.id === 'tx-index');
  if (txIndexNode) {
    edges.push({
      id: 'block-to-tx-index',
      source: 'block',
      target: 'tx-index',
      type: 'reference-flow',
      label: 'Index',
    });
  }

  return edges;
}

/**
 * Create status flow edges
 */
function createStatusFlowEdges(transaction: BaseTransaction, nodes: DiagramNodeData[]): ConnectionData[] {
  const edges: ConnectionData[] = [];

  // Connect result to status nodes
  const txStatusNode = nodes.find(n => n.id === 'tx-status');
  if (txStatusNode) {
    edges.push({
      id: 'result-to-tx-status',
      source: 'result',
      target: 'tx-status',
      type: 'status-flow',
      label: 'Status',
    });
  }

  const canonicalStatusNode = nodes.find(n => n.id === 'canonical-status');
  if (canonicalStatusNode) {
    edges.push({
      id: 'block-to-canonical-status',
      source: 'block',
      target: 'canonical-status',
      type: 'status-flow',
      label: 'Canonical',
    });
  }

  return edges;
}
