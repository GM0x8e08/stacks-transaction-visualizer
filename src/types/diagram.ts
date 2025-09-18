/**
 * Diagram Types for StacksTxViz
 * 
 * This file contains TypeScript interfaces for the visual diagram component
 * including node types, connection patterns, and interaction states.
 */

import { BaseTransaction, TransactionType } from './api';

// Node Types
export type DiagramNodeType = 
  | 'header'
  | 'payload'
  | 'block'
  | 'result'
  | 'address'
  | 'value'
  | 'status'
  | 'metadata';

// Connection Types
export type ConnectionType = 
  | 'primary-flow'
  | 'data-flow'
  | 'reference-flow'
  | 'status-flow';

// Node Data Interfaces
export interface BaseNodeData {
  id: string;
  type: DiagramNodeType;
  label: string;
  description?: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  visible: boolean;
  expanded: boolean;
  interactive: boolean;
}

export interface HeaderNodeData extends BaseNodeData {
  type: 'header';
  transactionId: string;
  senderAddress: string;
  fee: string;
  nonce: number;
  status: 'success' | 'pending' | 'failed';
  sponsored: boolean;
  feeRate: string;
}

export interface PayloadNodeData extends BaseNodeData {
  type: 'payload';
  transactionType: TransactionType;
  typeSpecificData: TokenTransferPayloadData | SmartContractPayloadData | ContractCallPayloadData;
}

export interface TokenTransferPayloadData {
  recipientAddress: string;
  amount: string;
  assetIdentifier: string;
  memo?: string;
}

export interface SmartContractPayloadData {
  contractId: string;
  sourceCode: string;
  clarityVersion: number;
  contractAbi: any;
}

export interface ContractCallPayloadData {
  contractId: string;
  functionName: string;
  functionSignature: string;
  functionArgs: any[];
}

export interface BlockNodeData extends BaseNodeData {
  type: 'block';
  blockHeight: number;
  blockHash: string;
  timestamp: string;
  canonical: boolean;
  microblockCanonical?: boolean;
  microblockSequence?: number;
  microblockHash?: string;
}

export interface ResultNodeData extends BaseNodeData {
  type: 'result';
  executionStatus: 'success' | 'failed' | 'pending';
  gasUsed?: number;
  returnValue?: any;
  errorMessage?: string;
}

export interface AddressNodeData extends BaseNodeData {
  type: 'address';
  address: string;
  addressType: 'stx' | 'contract' | 'principal';
  balance?: string;
  label: string;
}

export interface ValueNodeData extends BaseNodeData {
  type: 'value';
  value: string | number;
  unit: string;
  formattedValue: string;
  label: string;
}

export interface StatusNodeData extends BaseNodeData {
  type: 'status';
  status: 'success' | 'failed' | 'pending' | 'canonical' | 'non-canonical';
  label: string;
  description?: string;
}

export interface MetadataNodeData extends BaseNodeData {
  type: 'metadata';
  key: string;
  value: any;
  dataType: 'text' | 'number' | 'boolean' | 'object' | 'array';
  label: string;
}

// Union type for all node data
export type DiagramNodeData = 
  | HeaderNodeData
  | PayloadNodeData
  | BlockNodeData
  | ResultNodeData
  | AddressNodeData
  | ValueNodeData
  | StatusNodeData
  | MetadataNodeData;

// Connection Data Interface
export interface ConnectionData {
  id: string;
  source: string;
  target: string;
  type: ConnectionType;
  label?: string;
  animated?: boolean;
  style?: ConnectionStyle;
}

export interface ConnectionStyle {
  stroke: string;
  strokeWidth: number;
  strokeDasharray?: string;
  opacity: number;
}

// Diagram State Interface
export interface DiagramState {
  nodes: DiagramNodeData[];
  connections: ConnectionData[];
  selectedNodes: string[];
  hoveredNode: string | null;
  zoom: number;
  pan: { x: number; y: number };
  layout: 'vertical' | 'horizontal' | 'auto';
  theme: 'light' | 'dark';
}

// Node Configuration Interface
export interface NodeConfiguration {
  type: DiagramNodeType;
  size: { width: number; height: number };
  color: string;
  backgroundColor: string;
  borderColor: string;
  borderWidth: number;
  borderRadius: number;
  padding: number;
  fontSize: number;
  fontWeight: 'normal' | 'bold';
  textAlign: 'left' | 'center' | 'right';
  icon?: string;
  interactive: boolean;
  expandable: boolean;
  copyable: boolean;
}

// Layout Configuration Interface
export interface LayoutConfiguration {
  direction: 'vertical' | 'horizontal' | 'mixed';
  spacing: {
    vertical: number;
    horizontal: number;
    group: number;
  };
  alignment: 'start' | 'center' | 'end';
  distribution: 'even' | 'weighted' | 'compact';
}

// Interaction State Interface
export interface InteractionState {
  isDragging: boolean;
  isSelecting: boolean;
  isZooming: boolean;
  isPanning: boolean;
  lastClickTime: number;
  lastClickPosition: { x: number; y: number };
  selectionBox: { x: number; y: number; width: number; height: number } | null;
}

// Event Handlers Interface
export interface DiagramEventHandlers {
  onNodeClick: (nodeId: string, event: MouseEvent) => void;
  onNodeDoubleClick: (nodeId: string, event: MouseEvent) => void;
  onNodeHover: (nodeId: string | null, event: MouseEvent) => void;
  onNodeSelect: (nodeIds: string[]) => void;
  onConnectionClick: (connectionId: string, event: MouseEvent) => void;
  onCanvasClick: (event: MouseEvent) => void;
  onCanvasDoubleClick: (event: MouseEvent) => void;
  onZoom: (zoom: number) => void;
  onPan: (pan: { x: number; y: number }) => void;
}

// Node Factory Interface
export interface NodeFactory {
  createHeaderNode(transaction: BaseTransaction): HeaderNodeData;
  createPayloadNode(transaction: BaseTransaction): PayloadNodeData;
  createBlockNode(transaction: BaseTransaction): BlockNodeData;
  createResultNode(transaction: BaseTransaction): ResultNodeData;
  createAddressNodes(transaction: BaseTransaction): AddressNodeData[];
  createValueNodes(transaction: BaseTransaction): ValueNodeData[];
  createStatusNodes(transaction: BaseTransaction): StatusNodeData[];
  createMetadataNodes(transaction: BaseTransaction): MetadataNodeData[];
}

// Connection Factory Interface
export interface ConnectionFactory {
  createPrimaryFlow(nodes: DiagramNodeData[]): ConnectionData[];
  createDataFlow(nodes: DiagramNodeData[]): ConnectionData[];
  createReferenceFlow(nodes: DiagramNodeData[]): ConnectionData[];
  createStatusFlow(nodes: DiagramNodeData[]): ConnectionData[];
}

// Layout Algorithm Interface
export interface LayoutAlgorithm {
  calculateLayout(nodes: DiagramNodeData[], connections: ConnectionData[]): DiagramNodeData[];
  calculateNodePositions(nodes: DiagramNodeData[]): { x: number; y: number }[];
  calculateConnectionPaths(connections: ConnectionData[]): ConnectionData[];
}

// Export Configuration Interface
export interface ExportConfiguration {
  format: 'png' | 'svg' | 'pdf' | 'json';
  quality: number;
  scale: number;
  backgroundColor: string;
  includeMetadata: boolean;
  filename: string;
}

// Accessibility Configuration Interface
export interface AccessibilityConfiguration {
  enableKeyboardNavigation: boolean;
  enableScreenReader: boolean;
  enableHighContrast: boolean;
  enableReducedMotion: boolean;
  ariaLabels: Record<string, string>;
  keyboardShortcuts: Record<string, string>;
}

// Performance Configuration Interface
export interface PerformanceConfiguration {
  enableVirtualization: boolean;
  maxVisibleNodes: number;
  enableLazyLoading: boolean;
  enableMemoization: boolean;
  enableDebouncing: boolean;
  debounceDelay: number;
}

// Theme Configuration Interface
export interface ThemeConfiguration {
  name: string;
  colors: {
    primary: string;
    secondary: string;
    success: string;
    error: string;
    warning: string;
    info: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    border: string;
    shadow: string;
  };
  typography: {
    fontFamily: string;
    fontSize: {
      small: number;
      medium: number;
      large: number;
      xlarge: number;
    };
    fontWeight: {
      normal: number;
      medium: number;
      bold: number;
    };
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  borderRadius: {
    small: number;
    medium: number;
    large: number;
  };
  shadows: {
    small: string;
    medium: string;
    large: string;
  };
}

// Utility Types
export type NodeId = string;
export type ConnectionId = string;
export type EventType = 'click' | 'doubleClick' | 'hover' | 'select' | 'drag' | 'drop';

// Node State Types
export type NodeState = 'normal' | 'hovered' | 'selected' | 'focused' | 'disabled';
export type ConnectionState = 'normal' | 'hovered' | 'selected' | 'highlighted';

// Animation Types
export type AnimationType = 'fade' | 'slide' | 'scale' | 'rotate' | 'none';
export type AnimationDirection = 'in' | 'out' | 'left' | 'right' | 'up' | 'down';

// Error Types
export interface DiagramError {
  code: string;
  message: string;
  nodeId?: string;
  connectionId?: string;
  timestamp: number;
}

// Validation Types
export interface ValidationResult {
  isValid: boolean;
  errors: DiagramError[];
  warnings: string[];
}

// Configuration Types
export interface DiagramConfiguration {
  nodes: Record<DiagramNodeType, NodeConfiguration>;
  layout: LayoutConfiguration;
  interaction: InteractionState;
  events: DiagramEventHandlers;
  accessibility: AccessibilityConfiguration;
  performance: PerformanceConfiguration;
  theme: ThemeConfiguration;
  export: ExportConfiguration;
}
