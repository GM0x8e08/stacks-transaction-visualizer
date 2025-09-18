/**
 * Layout Calculator for StacksTxViz
 * 
 * Calculates node positions and layouts for React Flow diagrams.
 */

import { DiagramNodeData, ConnectionData } from '@/types/diagram';

export type LayoutDirection = 'vertical' | 'horizontal' | 'mixed';

/**
 * Calculate layout for nodes and edges
 */
export function calculateLayout(
  nodes: DiagramNodeData[],
  edges: ConnectionData[],
  direction: LayoutDirection = 'vertical'
): DiagramNodeData[] {
  const layoutedNodes = [...nodes];
  
  switch (direction) {
    case 'vertical':
      return calculateVerticalLayout(layoutedNodes, edges);
    case 'horizontal':
      return calculateHorizontalLayout(layoutedNodes, edges);
    case 'mixed':
      return calculateMixedLayout(layoutedNodes, edges);
    default:
      return calculateVerticalLayout(layoutedNodes, edges);
  }
}

/**
 * Calculate vertical layout (top to bottom)
 */
function calculateVerticalLayout(nodes: DiagramNodeData[], edges: ConnectionData[]): DiagramNodeData[] {
  const primaryNodes = ['header', 'payload', 'block', 'result'];
  
  let yOffset = 0;
  const horizontalSpacing = 400;
  const verticalSpacing = 150;
  
  // Position primary nodes vertically
  primaryNodes.forEach(nodeId => {
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      node.position = { x: 0, y: yOffset };
      yOffset += node.size.height + verticalSpacing;
    }
  });
  
  // Position secondary nodes around primary nodes
  positionSecondaryNodes(nodes, edges, horizontalSpacing);
  
  return nodes;
}

/**
 * Calculate horizontal layout (left to right)
 */
function calculateHorizontalLayout(nodes: DiagramNodeData[], edges: ConnectionData[]): DiagramNodeData[] {
  const primaryNodes = ['header', 'payload', 'block', 'result'];
  
  let xOffset = 0;
  const horizontalSpacing = 400;
  
  // Position primary nodes horizontally
  primaryNodes.forEach(nodeId => {
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      node.position = { x: xOffset, y: 0 };
      xOffset += node.size.width + horizontalSpacing;
    }
  });
  
  // Position secondary nodes around primary nodes
  positionSecondaryNodes(nodes, edges, horizontalSpacing);
  
  return nodes;
}

/**
 * Calculate mixed layout (combination of vertical and horizontal)
 */
function calculateMixedLayout(nodes: DiagramNodeData[], edges: ConnectionData[]): DiagramNodeData[] {
  const primaryNodes = ['header', 'payload', 'block', 'result'];
  
  let yOffset = 0;
  const horizontalSpacing = 400;
  const verticalSpacing = 150;
  
  // Position primary nodes vertically
  primaryNodes.forEach(nodeId => {
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      node.position = { x: 0, y: yOffset };
      yOffset += node.size.height + verticalSpacing;
    }
  });
  
  // Position secondary nodes in a grid around primary nodes
  positionSecondaryNodesInGrid(nodes, edges, horizontalSpacing);
  
  return nodes;
}

/**
 * Position secondary nodes around primary nodes
 */
function positionSecondaryNodes(
  nodes: DiagramNodeData[], 
  edges: ConnectionData[], 
  horizontalSpacing: number
): void {
  const secondaryNodes = nodes.filter(n => !['header', 'payload', 'block', 'result'].includes(n.id));
  const nodeGroups = groupNodesByType(secondaryNodes);
  
  let currentX = horizontalSpacing;
  let currentY = 0;
  
  // Position address nodes
  const addressNodes = nodeGroups.address || [];
  addressNodes.forEach((node, index) => {
    node.position = { x: currentX, y: currentY + (index * 80) };
  });
  
  currentX += 200;
  currentY = 0;
  
  // Position value nodes
  const valueNodes = nodeGroups.value || [];
  valueNodes.forEach((node, index) => {
    node.position = { x: currentX, y: currentY + (index * 60) };
  });
  
  currentX += 200;
  currentY = 0;
  
  // Position status nodes
  const statusNodes = nodeGroups.status || [];
  statusNodes.forEach((node, index) => {
    node.position = { x: currentX, y: currentY + (index * 60) };
  });
  
  currentX += 200;
  currentY = 0;
  
  // Position metadata nodes
  const metadataNodes = nodeGroups.metadata || [];
  metadataNodes.forEach((node, index) => {
    node.position = { x: currentX, y: currentY + (index * 60) };
  });
}

/**
 * Position secondary nodes in a grid layout
 */
function positionSecondaryNodesInGrid(
  nodes: DiagramNodeData[], 
  edges: ConnectionData[], 
  horizontalSpacing: number
): void {
  const secondaryNodes = nodes.filter(n => !['header', 'payload', 'block', 'result'].includes(n.id));
  const nodeGroups = groupNodesByType(secondaryNodes);
  
  const gridColumns = 4;
  const gridSpacing = 200;
  
  let currentX = horizontalSpacing;
  let currentY = 0;
  let column = 0;
  
  // Position all secondary nodes in a grid
  Object.values(nodeGroups).flat().forEach((node) => {
    node.position = { x: currentX, y: currentY };
    
    column++;
    if (column >= gridColumns) {
      column = 0;
      currentX = horizontalSpacing;
      currentY += 100;
    } else {
      currentX += gridSpacing;
    }
  });
}

/**
 * Group nodes by type
 */
function groupNodesByType(nodes: DiagramNodeData[]): Record<string, DiagramNodeData[]> {
  const groups: Record<string, DiagramNodeData[]> = {};
  
  nodes.forEach(node => {
    if (!groups[node.type]) {
      groups[node.type] = [];
    }
    groups[node.type].push(node);
  });
  
  return groups;
}

/**
 * Calculate node positions based on connections
 */
export function calculateNodePositions(nodes: DiagramNodeData[]): { x: number; y: number }[] {
  return nodes.map(node => node.position);
}

/**
 * Calculate connection paths
 */
export function calculateConnectionPaths(connections: ConnectionData[]): ConnectionData[] {
  return connections.map(connection => ({
    ...connection,
    // Add any path calculation logic here if needed
  }));
}

/**
 * Auto-layout algorithm for complex diagrams
 */
export function autoLayout(nodes: DiagramNodeData[], _edges: ConnectionData[]): DiagramNodeData[] {
  // Simple force-directed layout algorithm
  const iterations = 100;
  const k = 100; // Spring constant
  const c = 0.1; // Damping factor
  
  for (let i = 0; i < iterations; i++) {
    // Calculate forces between nodes
    nodes.forEach(node => {
      let fx = 0;
      let fy = 0;
      
      nodes.forEach(otherNode => {
        if (node.id === otherNode.id) return;
        
        const dx = node.position.x - otherNode.position.x;
        const dy = node.position.y - otherNode.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
          const force = k * k / distance;
          fx += (dx / distance) * force;
          fy += (dy / distance) * force;
        }
      });
      
      // Apply forces
      node.position.x += fx * c;
      node.position.y += fy * c;
    });
  }
  
  return nodes;
}

/**
 * Calculate optimal spacing between nodes
 */
export function calculateOptimalSpacing(nodes: DiagramNodeData[]): {
  horizontal: number;
  vertical: number;
} {
  const avgWidth = nodes.reduce((sum, node) => sum + node.size.width, 0) / nodes.length;
  const avgHeight = nodes.reduce((sum, node) => sum + node.size.height, 0) / nodes.length;
  
  return {
    horizontal: avgWidth * 1.5,
    vertical: avgHeight * 1.5,
  };
}

/**
 * Center diagram in viewport
 */
export function centerDiagram(nodes: DiagramNodeData[], viewportWidth: number, viewportHeight: number): DiagramNodeData[] {
  if (nodes.length === 0) return nodes;
  
  // Calculate bounding box
  const minX = Math.min(...nodes.map(n => n.position.x));
  const maxX = Math.max(...nodes.map(n => n.position.x + n.size.width));
  const minY = Math.min(...nodes.map(n => n.position.y));
  const maxY = Math.max(...nodes.map(n => n.position.y + n.size.height));
  
  const diagramWidth = maxX - minX;
  const diagramHeight = maxY - minY;
  
  // Calculate center offset
  const centerX = (viewportWidth - diagramWidth) / 2 - minX;
  const centerY = (viewportHeight - diagramHeight) / 2 - minY;
  
  // Apply center offset to all nodes
  return nodes.map(node => ({
    ...node,
    position: {
      x: node.position.x + centerX,
      y: node.position.y + centerY,
    },
  }));
}
