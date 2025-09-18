/**
 * VisualView Component for StacksTxViz
 * 
 * This component provides an interactive visual diagram of Stacks transactions
 * using React Flow with custom node types and connection patterns.
 */

'use client';

import React, { useCallback, useMemo, useState } from 'react';
import {
  ReactFlow,
  Node,
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  EdgeChange,
  NodeChange,
  BackgroundVariant,
  Panel,
  NodeTypes,
  EdgeTypes,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { BaseTransaction } from '@/types/api';
import { DiagramState, DiagramNodeData } from '@/types/diagram';

// Import custom node components
import { HeaderNode } from '../visual/nodes/HeaderNode';
import { PayloadNode } from '../visual/nodes/PayloadNode';
import { BlockNode } from '../visual/nodes/BlockNode';
import { ResultNode } from '../visual/nodes/ResultNode';
import { AddressNode } from '../visual/nodes/AddressNode';
import { ValueNode } from '../visual/nodes/ValueNode';
import { StatusNode } from '../visual/nodes/StatusNode';
import { MetadataNode } from '../visual/nodes/MetadataNode';

// Import custom edge components
import { PrimaryFlowEdge } from '../visual/edges/PrimaryFlowEdge';
import { DataFlowEdge } from '../visual/edges/DataFlowEdge';
import { ReferenceFlowEdge } from '../visual/edges/ReferenceFlowEdge';
import { StatusFlowEdge } from '../visual/edges/StatusFlowEdge';

// Import diagram utilities
import { createDiagramFromTransaction } from '../visual/utils/diagramFactory';
import { calculateLayout } from '../visual/utils/layoutCalculator';
import { getNodeTypeColors } from '@/utils/colorScheme';

// Define node types for React Flow
const nodeTypes: NodeTypes = {
  header: HeaderNode,
  payload: PayloadNode,
  block: BlockNode,
  result: ResultNode,
  address: AddressNode,
  value: ValueNode,
  status: StatusNode,
  metadata: MetadataNode,
};

// Define edge types for React Flow
const edgeTypes: EdgeTypes = {
  'primary-flow': PrimaryFlowEdge,
  'data-flow': DataFlowEdge,
  'reference-flow': ReferenceFlowEdge,
  'status-flow': StatusFlowEdge,
};

interface VisualViewProps {
  transaction?: BaseTransaction | null;
  loading?: boolean;
  error?: string | null;
  className?: string;
}

export function VisualView({ transaction, loading = false, error = null, className = '' }: VisualViewProps) {
  const [diagramState, setDiagramState] = useState<Partial<DiagramState>>({
    selectedNodes: [],
    hoveredNode: null,
    zoom: 1,
    pan: { x: 0, y: 0 },
    layout: 'vertical',
    theme: 'light',
  });

  // Create nodes and edges from transaction data
  const { nodes, edges } = useMemo(() => {
    if (!transaction) {
      return { nodes: [], edges: [] };
    }

    const diagramData = createDiagramFromTransaction(transaction);
    const layoutedNodes = calculateLayout(diagramData.nodes, diagramData.edges, 'vertical');
    
    // Convert DiagramNodeData to React Flow Node format
    const reactFlowNodes = layoutedNodes.map((node: DiagramNodeData) => {
      return {
        id: node.id,
        type: node.type,
        position: node.position,
        data: node as any, // Pass the entire node data as the data property
      };
    });
    
    // Convert ConnectionData to React Flow Edge format
    const reactFlowEdges = diagramData.edges.map(edge => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      type: edge.type,
      label: edge.label,
    }));
    
    return {
      nodes: reactFlowNodes,
      edges: reactFlowEdges,
    };
  }, [transaction]);

  // React Flow state management
  const [reactFlowNodes, setNodes, onNodesChange] = useNodesState(nodes);
  const [reactFlowEdges, setEdges, onEdgesChange] = useEdgesState(edges);

  // Update nodes when transaction changes
  React.useEffect(() => {
    setNodes(nodes);
    setEdges(edges);
  }, [nodes, edges, setNodes, setEdges]);

  // Handle node changes
  const handleNodesChange = useCallback((changes: NodeChange[]) => {
    onNodesChange(changes as any);
  }, [onNodesChange]);

  // Handle edge changes
  const handleEdgesChange = useCallback((changes: EdgeChange[]) => {
    onEdgesChange(changes as any);
  }, [onEdgesChange]);

  // Handle new connections
  const handleConnect = useCallback((params: Connection) => {
    setEdges((eds) => addEdge(params, eds));
  }, [setEdges]);

  // Handle node click
  const handleNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setDiagramState(prev => ({
      ...prev,
      selectedNodes: (prev.selectedNodes || []).includes(node.id) 
        ? (prev.selectedNodes || []).filter(id => id !== node.id)
        : [...(prev.selectedNodes || []), node.id]
    }));
  }, []);

  // Handle node hover
  const handleNodeMouseEnter = useCallback((event: React.MouseEvent, node: Node) => {
    setDiagramState(prev => ({
      ...prev,
      hoveredNode: node.id
    }));
  }, []);

  // Handle node mouse leave
  const handleNodeMouseLeave = useCallback(() => {
    setDiagramState(prev => ({
      ...prev,
      hoveredNode: null
    }));
  }, []);

  // Handle canvas click
  const handleCanvasClick = useCallback(() => {
    setDiagramState(prev => ({
      ...prev,
      selectedNodes: []
    }));
  }, []);


  // Handle pan change
  const handlePanChange = useCallback((event: any) => {
    // React Flow onMove provides the viewport state
    if (event && event.x !== undefined && event.y !== undefined) {
      setDiagramState(prev => ({
        ...prev,
        pan: { x: event.x, y: event.y }
      }));
    }
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className={`flex items-center justify-center h-96 ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading transaction diagram...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className={`flex items-center justify-center h-96 ${className}`}>
        <div className="text-center">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Unable to Load Diagram</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // No transaction state
  if (!transaction) {
    return (
      <div className={`flex items-center justify-center h-96 ${className}`}>
        <div className="text-center">
          <div className="text-gray-400 text-6xl mb-4">📊</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Transaction Selected</h3>
          <p className="text-gray-600">Enter a transaction ID to view the visual diagram</p>
        </div>
      </div>
    );
  }

  // Empty diagram state
  if (nodes.length === 0) {
    return (
      <div className={`flex items-center justify-center h-96 ${className}`}>
        <div className="text-center">
          <div className="text-gray-400 text-6xl mb-4">🔍</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Diagram Data</h3>
          <p className="text-gray-600">Unable to create diagram for this transaction type</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full h-full ${className} animate-diagram-load`}>
      <ReactFlow
        nodes={reactFlowNodes}
        edges={reactFlowEdges}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={handleConnect}
        onNodeClick={handleNodeClick}
        onNodeMouseEnter={handleNodeMouseEnter}
        onNodeMouseLeave={handleNodeMouseLeave}
        onPaneClick={handleCanvasClick}
        onMove={handlePanChange}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        attributionPosition="bottom-left"
        className="bg-gray-50"
      >
        {/* Background */}
        <Background 
          variant={BackgroundVariant.Dots} 
          gap={20} 
          size={1} 
          color="#e5e7eb"
        />
        
        {/* Controls */}
        <Controls 
          position="top-right"
          showZoom={true}
          showFitView={true}
          showInteractive={true}
        />
        
        {/* Mini Map */}
        <MiniMap 
          position="bottom-left"
          nodeColor={(node) => {
            const nodeType = node.type || 'header';
            const transactionType = node.data?.transactionType as string | undefined;
            const status = node.data?.executionStatus as string | undefined;
            
            const colors = getNodeTypeColors(nodeType, transactionType as any, status);
            return 'primary' in colors ? colors.primary : colors.medium;
          }}
          nodeStrokeWidth={2}
          nodeBorderRadius={8}
          maskColor="rgba(0, 0, 0, 0.1)"
        />
        
        {/* Info Panel */}
        <Panel position="top-left">
          <div className="bg-white rounded-lg shadow-lg p-4 border">
            <h3 className="font-semibold text-gray-900 mb-2">Transaction Diagram</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <p><span className="font-medium">Type:</span> {transaction.tx_type}</p>
              <p><span className="font-medium">Status:</span> {transaction.tx_status}</p>
              <p><span className="font-medium">Nodes:</span> {nodes.length}</p>
              <p><span className="font-medium">Connections:</span> {edges.length}</p>
            </div>
          </div>
        </Panel>
        
        {/* Selection Info Panel */}
        {(diagramState.selectedNodes?.length || 0) > 0 && (
          <Panel position="top-right">
            <div className="bg-blue-50 rounded-lg shadow-lg p-4 border border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-2">Selected Nodes</h3>
              <div className="text-sm text-blue-700">
                <p>{diagramState.selectedNodes?.length || 0} node(s) selected</p>
                <p className="text-xs mt-1">Click nodes to select, click canvas to deselect</p>
              </div>
            </div>
          </Panel>
        )}
      </ReactFlow>
    </div>
  );
}

export default VisualView;
